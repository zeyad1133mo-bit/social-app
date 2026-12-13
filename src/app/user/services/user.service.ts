import { inject, injectable } from "tsyringe";
import { UserRepository } from "../repositories/user.repository";
import { UpdateProfileDto } from "../dto/dto";
import { userNotExist, cannotFollowYourself, alreadyFollowing, notFollowing } from "../error";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface";
import { AppError } from "../../../lib/error/app-error";
import { TOKENS } from "../../../lib/di/tokens";
import { NotificationService } from "../../notification/services/notification.service";
import { NotificationType } from "../../notification/models/notification.model";
import { withVersionedCache, invalidateCache } from "../../../lib/cache/versioned-cache";

@injectable()
export class UserService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.CloudinaryProvider) private readonly cloudProvider: ICloudProvider,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService,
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


