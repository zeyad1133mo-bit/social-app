import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { AppError } from "../../../lib/error/app-error";
import { PostRepository } from "../../post/repositories/post.repository";
import { CommentRepository } from "../repositories/comment.repository";
import { NotificationService } from "../../notification/services/notification.service";
import { NotificationType } from "../../notification/models/notification.model";
import { TOKENS } from "../../../lib/di/tokens";
import { withVersionedCache, invalidateCache } from "../../../lib/cache/versioned-cache";

@injectable()
export class CommentService {
    constructor(
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService,
    ) {}

    createComment = async (postId: string, userId: string, content: string) => {
        if (!content?.trim()) throw new AppError('Comment content is required', 400);
        const post = await this.postRepository.findById(postId);
        if (!post) throw new AppError('Post not found', 404);
        if (!post.allowedComments) throw new AppError('Comments are not allowed on this post', 403);

        const comment = await this.commentRepository.create({
            postId: new Types.ObjectId(postId),
            userId: new Types.ObjectId(userId),
            content: content.trim(),
        });
        await this.postRepository.incrementCommentsCount(postId);
        await invalidateCache('feed');

        // notify the post owner (skipped automatically if I comment on my own post)
        await this.notificationService
            .createNotification({
                recipientId: post.userId.toString(),
                senderId: userId,
                type: NotificationType.COMMENT,
                targetId: postId,
                targetType: 'Post',
            })
            .catch((error) => console.error('Failed to create comment notification', error));

        return comment;
    };

    getComments = async (postId: string) => {
        const post = await this.postRepository.findById(postId);
        if (!post) throw new AppError('Post not found', 404);
        return this.commentRepository.findByPostId(postId);
    };

    getCommentById = async (commentId: string) => {
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw new AppError('Comment not found', 404);
        return comment;
    };

    updateComment = async (commentId: string, userId: string, content: string) => {
        if (!content?.trim()) throw new AppError('Comment content is required', 400);
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw new AppError('Comment not found', 404);
        if (comment.userId.toString() !== userId) throw new AppError('Not allowed to update this comment', 403);
        return this.commentRepository.updateById(commentId, content.trim());
    };

    deleteComment = async (commentId: string, userId: string) => {
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw new AppError('Comment not found', 404);

        const post = await this.postRepository.findById(comment.postId.toString());
        const isCommentOwner = comment.userId.toString() === userId;
        const isPostOwner = post?.userId.toString() === userId;
        if (!isCommentOwner && !isPostOwner) throw new AppError('Not allowed to delete this comment', 403);

        const deleted = await this.commentRepository.deleteById(commentId);
        await this.postRepository.decrementCommentsCount(comment.postId.toString());
        await invalidateCache('feed');
        return deleted;
    };
}
