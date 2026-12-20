import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { UserRepository } from "../repositories/user.repository";
import { RequestRepository } from "../repositories/request.repository";
import { FriendListRepository } from "../repositories/friend-list.repository";
import { BlockListRepository } from "../repositories/block-list.repository";
import { UpdateProfileDto } from "../dto/dto";
import { userNotExist, cannotFollowYourself, alreadyFollowing, notFollowing, requestNotFound, notAuthorized, invalidRequestStatus, alreadyBlocked, cannotBlockYourself } from "../error";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface";
import { AppError } from "../../../lib/error/app-error";
import { TOKENS } from "../../../lib/di/tokens";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { NotificationService } from "../../notification/services/notification.service";
import { NotificationType } from "../../notification/models/notification.model";
import { withVersionedCache, invalidateCache } from "../../../lib/cache/versioned-cache";
import { toSeconds } from "../../../pkg/utils/time";

@injectable()
export class UserService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.CloudinaryProvider) private readonly cloudProvider: ICloudProvider,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService,
        @inject(TOKENS.RequestRepository) private readonly requestRepository: RequestRepository,
        @inject(TOKENS.FriendListRepository) private readonly friendListRepository: FriendListRepository,
        @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockListRepository,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider: ICacheProvider,
    ) {}
    // get profile
    getProfile = async (profileId: string, viewrId: string) =>
        withVersionedCache('profile', `${profileId}:${viewrId}`, 30, async () => {
            // 1. check user existence
            const user = await this.userRepository.findById(profileId);
            // 1.1 if not exist >> throw error
            if (!user) throw userNotExist;

            const isSelf = profileId === viewrId;
            const isFollower = (user.followers ?? []).some((id) => id.toString() === viewrId);
            if (user.isPrivate && !isSelf && !isFollower) {
                return { _id: user._id, userName: user.userName, isPrivate: true };
            }
            return {
                _id: user._id,
                userName: user.userName,
                email: user.email,
                gender: user.gender,
                isVerified: user.isVerified,
                isPrivate: user.isPrivate,
                profilePicturePath: user.profilePicturePath,
                followers: user.followers ?? [],
                following: user.following ?? [],
            };
        });

    // update profile
    updateProfile = async (userId: string, data: UpdateProfileDto) => {
        // 1. update user data
        const user = await this.userRepository.updateById(userId, data);
        // 1.1 if not exist >> throw error
        if (!user) throw userNotExist;
        await invalidateCache('profile');
        return user;
    };

    // delete account
    deleteAccount = async (userId: string) => {
        // 1. delete user from DB
        const user = await this.userRepository.deleteById(userId);
        // 1.1 if not exist >> throw error
        if (!user) throw userNotExist;
        await invalidateCache('profile');
        return user;
    };

    // follow user
    followUser = async (followerId: string, followingId: string) => {
        // 1. check if user tries to follow himself
        if (followerId === followingId) throw cannotFollowYourself;

        // 2. check target user existence
        const targetUser = await this.userRepository.findById(followingId);
        if (!targetUser) throw userNotExist;

        // 3. check current user existence
        const me = await this.userRepository.findById(followerId);
        if (!me) throw userNotExist;

        // 4. check if already following
        const isFollowing = me.following?.some((id) => id.toString() === followingId);
        if (isFollowing) throw alreadyFollowing;

        // 5. follow user
        await this.userRepository.follow(followerId, followingId);
        await invalidateCache('feed');
        await invalidateCache('profile');

        // 6. notify the followed user
        await this.notificationService
            .createNotification({
                recipientId: followingId,
                senderId: followerId,
                type: NotificationType.FOLLOW,
                targetId: followerId,
                targetType: 'User',
            })
            .catch((error) => console.error('Failed to create follow notification', error));

        return { followed: true };
    };

    // unfollow user
    unfollowUser = async (followerId: string, followingId: string) => {
        // 1. check if user tries to unfollow himself
        if (followerId === followingId) throw cannotFollowYourself;

        // 2. check target user existence
        const targetUser = await this.userRepository.findById(followingId);
        if (!targetUser) throw userNotExist;

        // 3. check current user existence
        const me = await this.userRepository.findById(followerId);
        if (!me) throw userNotExist;

        // 4. check if not following
        const isFollowing = me.following?.some((id) => id.toString() === followingId);
        if (!isFollowing) throw notFollowing;

        // 5. unfollow user
        await this.userRepository.unfollow(followerId, followingId);
        await invalidateCache('feed');
        await invalidateCache('profile');
        return { unfollowed: true };

    };

    // create friend request
    createFriendRequest = async (senderId: string, receiverId: string) => {
        // 1. check if user tries to send request to himself
        if (senderId === receiverId) throw cannotFollowYourself;

        // 2. check receiver existence
        const receiverUser = await this.userRepository.findById(receiverId);
        if (!receiverUser) throw userNotExist;

        // 3. check sender existence
        const senderUser = await this.userRepository.findById(senderId);
        if (!senderUser) throw userNotExist;

        // 4. check if sender blocked receiver (cache set)
        const senderBlockedReceiver = await this.cacheProvider.sIsMember(`block:${senderId}`, receiverId);
        if (senderBlockedReceiver) throw new AppError('You have blocked this user', 403);

        // 5. check if receiver blocked sender (cache set)
        const receiverBlockedSender = await this.cacheProvider.sIsMember(`block:${receiverId}`, senderId);
        if (receiverBlockedSender) throw new AppError('This user has blocked you', 403);

        // 6. check if already friends (cache set)
        const alreadyFriends = await this.cacheProvider.sIsMember(`friends:${senderId}`, receiverId);
        if (alreadyFriends) throw new AppError('You are already friends', 400);

        // 7. check if already pending (cache)
        const existingRequest = await this.cacheProvider.get(`friend-req:${senderId}:${receiverId}`);
        if (existingRequest) throw alreadyFollowing;

        // 8. create friend request in DB
        await this.requestRepository.create({
            senderId: new Types.ObjectId(senderId),
            receiverId: new Types.ObjectId(receiverId),
            status: 'pending',
            createdAt: new Date(),
        });

        // 9. cache the pending request (30 days TTL)
        await this.cacheProvider.set(`friend-req:${senderId}:${receiverId}`, 'pending', toSeconds(30, 'days'));

        // 10. notify the receiver
        await this.notificationService
            .createNotification({
                recipientId: receiverId,
                senderId,
                type: NotificationType.FOLLOW,
                targetId: senderId,
                targetType: 'User',
            })
            .catch((error) => console.error('Failed to create friend request notification', error));

        return { requestSent: true };
    };

    // accept friend request
    acceptFriendRequest = async (requestId: string, userId: string) => {
        // 1. get the request
        const request = await this.requestRepository.findById(requestId);
        if (!request) throw requestNotFound;

        // 2. check user is the receiver
        if (request.receiverId.toString() !== userId) throw notAuthorized;

        // 3. check status is pending
        if (request.status !== 'pending') throw invalidRequestStatus;

        // 4. update status to accepted
        await this.requestRepository.findByIdAndUpdateStatus(requestId, 'accepted');

        // 5. add to friend list (bidirectional)
        await this.friendListRepository.create({
            userId: new Types.ObjectId(request.senderId.toString()),
            friendId: new Types.ObjectId(userId),
            createdAt: new Date(),
        });
        await this.friendListRepository.create({
            userId: new Types.ObjectId(userId),
            friendId: new Types.ObjectId(request.senderId.toString()),
            createdAt: new Date(),
        });

        // 6. update cache
        await this.cacheProvider.sAdd(`friends:${request.senderId.toString()}`, userId);
        await this.cacheProvider.sAdd(`friends:${userId}`, request.senderId.toString());
        await this.cacheProvider.del(`friend-req:${request.senderId.toString()}:${userId}`);

        // 7. notify the sender
        await this.notificationService
            .createNotification({
                recipientId: request.senderId.toString(),
                senderId: userId,
                type: NotificationType.FOLLOW,
                targetId: requestId,
                targetType: 'User',
            })
            .catch((error) => console.error('Failed to create accept notification', error));

        return { accepted: true };
    };

    // decline friend request
    declineFriendRequest = async (requestId: string, userId: string) => {
        // 1. get the request
        const request = await this.requestRepository.findById(requestId);
        if (!request) throw requestNotFound;

        // 2. check user is the receiver
        if (request.receiverId.toString() !== userId) throw notAuthorized;

        // 3. check status is pending
        if (request.status !== 'pending') throw invalidRequestStatus;

        // 4. update status to declined
        await this.requestRepository.findByIdAndUpdateStatus(requestId, 'declined');

        // 5. clear cache
        await this.cacheProvider.del(`friend-req:${request.senderId.toString()}:${userId}`);

        return { declined: true };
    };

    // block user
    blockUser = async (blockerId: string, blockedId: string) => {
        // 1. check if user tries to block himself
        if (blockerId === blockedId) throw cannotBlockYourself;

        // 2. check blocked user existence
        const blockedUser = await this.userRepository.findById(blockedId);
        if (!blockedUser) throw userNotExist;

        // 3. check blocker existence
        const blockerUser = await this.userRepository.findById(blockerId);
        if (!blockerUser) throw userNotExist;

        // 4. check if already blocked (cache)
        const alreadyBlockedCheck = await this.cacheProvider.sIsMember(`block:${blockerId}`, blockedId);
        if (alreadyBlockedCheck) throw alreadyBlocked;

        // 5. create block entry in DB
        await this.blockListRepository.create({
            userId: new Types.ObjectId(blockerId),
            blockedUser: new Types.ObjectId(blockedId),
            createdAt: new Date(),
        });

        // 6. cache the block
        await this.cacheProvider.sAdd(`block:${blockerId}`, blockedId);

        // 7. remove from friend list (both directions) + cache
        await this.friendListRepository.removeFriendship(blockerId, blockedId);
        await this.cacheProvider.sRem(`friends:${blockerId}`, blockedId);
        await this.cacheProvider.sRem(`friends:${blockedId}`, blockerId);

        // 8. remove pending friend requests (both directions) + cache
        await this.requestRepository.deleteManyBySenderReceiver(blockerId, blockedId);
        await this.cacheProvider.del(`friend-req:${blockerId}:${blockedId}`);
        await this.cacheProvider.del(`friend-req:${blockedId}:${blockerId}`);

        return { blocked: true };
    };

    // get followers
    getFollowers = async (userId: string) => {
        // 1. get user with followers
        const user = await this.userRepository.getFollowers(userId);
        // 1.1 if not exist >> throw error
        if (!user) throw userNotExist;
        return user.followers ?? [];
    };

    // get following
    getFollowing = async (userId: string) => {
        // 1. get user with following
        const user = await this.userRepository.getFollowing(userId);
        // 1.1 if not exist >> throw error
        if (!user) throw userNotExist;
        return user.following ?? [];
    };

    // get suggestions
    getSuggestions = async (userId: string) => {
        // 1. check user existence
        const user = await this.userRepository.findById(userId);
        // 1.1 if not exist >> throw error
        if (!user) throw userNotExist;
        // 2. get suggested users (not me & not already following)
        return this.userRepository.getSuggestions(userId);
    };

    // search users
    searchUsers = async (query: string) => {
        // 1. check query existence
        if (!query || !query.trim()) return [];
        // 2. search users by userName or email
        return this.userRepository.searchUsers(query.trim());
    };
    uploadProfilePicture = async (file: Express.Multer.File, userId: string) => {
        const Key = await this.cloudProvider.uploadfile(file, `users/${userId}`);
        await this.userRepository.update({ _id: userId }, { profilePicturePath: Key }, {});
        await invalidateCache('profile');
    };
     generatePresingerUrl = async (file: Partial<Express.Multer.File>, userId: string) =>{
        return await this.cloudProvider.generatePresingerUrl(file, `users/${userId}`);
     }
    deleteProfilePicture = async (userId: string) => {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user?.profilePicturePath) {
            throw new AppError(' Profile pic not found ', 404)
        }
        await this.cloudProvider.deleteFile(user?.profilePicturePath as string);
        await this.userRepository.update({ _id: userId }, { $unset: { profilePicturePath:''} }, {})
        await invalidateCache('profile');
    }


}


