import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { AppError } from "../../../lib/error/app-error";
import { PostRepository } from "../repositories/post.repository";
import { UserRepository } from "../../user/repositories/user.repository";
import { withVersionedCache, invalidateCache } from "../../../lib/cache/versioned-cache";
import { TOKENS } from "../../../lib/di/tokens";

@injectable()
export class PostService {
    constructor(
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
    ) {}

    createPost = async (userId: string, content: string, allowedComments?: boolean) => {
        if (!content?.trim()) throw new AppError('Post content is required', 400);
        const post = await this.postRepository.create({
            content: content.trim(),
            userId: new Types.ObjectId(userId),
            commentsCount: 0,
            reactionsCount: 0,
            allowedComments: allowedComments ?? true,
        });
        await invalidateCache('feed');
        return post;
    };

    // feed: my posts + posts of users I follow, newest first, paginated
    getPosts = async (userId: string, page = 1, limit = 10) =>
        withVersionedCache('feed', `${userId}:${page}:${limit}`, 60, async () => {
            const me = await this.userRepository.findById(userId);
            if (!me) throw new AppError('User not found', 404);
            const following = (me.following ?? []).map((id) => id.toString());
            const userIds = [...new Set([userId, ...following])].map((id) => new Types.ObjectId(id));
            return this.postRepository.findFeed(userIds, page, limit);
        });

    getPostsByUser = async (userId: string) => {
        const user = await this.userRepository.findById(userId);
        if (!user) throw new AppError('User not found', 404);
        return this.postRepository.findByUserId(userId);
    };

    getPostById = async (postId: string) => {
        const post = await this.postRepository.findById(postId);
        if (!post) throw new AppError('Post not found', 404);
        return post;
    };

    updatePost = async (postId: string, userId: string, data: { content?: string; allowedComments?: boolean }) => {
        if (data.content !== undefined && !data.content.trim()) throw new AppError('Post content is required', 400);
        const post = await this.postRepository.findById(postId);
        if (!post) throw new AppError('Post not found', 404);
        if (post.userId.toString() !== userId) throw new AppError('Not allowed to update this post', 403);
        const updated = await this.postRepository.updateById(postId, {
            ...(data.content !== undefined ? { content: data.content.trim() } : {}),
            ...(data.allowedComments !== undefined ? { allowedComments: data.allowedComments } : {}),
        });
        await invalidateCache('feed');
        return updated;
    };

    deletePost = async (postId: string, userId: string) => {
        const post = await this.postRepository.findById(postId);
        if (!post) throw new AppError('Post not found', 404);
        if (post.userId.toString() !== userId) throw new AppError('Not allowed to delete this post', 403);
        const deleted = await this.postRepository.deleteById(postId);
        await invalidateCache('feed');
        return deleted;
    };
}
