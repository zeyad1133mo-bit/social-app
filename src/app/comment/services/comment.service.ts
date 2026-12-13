import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";
import { AppError } from "../../../lib/error/app-error";
import { PostRepository } from "../../post/repositories/post.repository";
import { CommentRepository } from "../repositories/comment.repository";
import { NotificationService } from "../../notification/services/notification.service";
import { NotificationType } from "../../notification/models/notification.model";
import { TOKENS } from "../../../lib/di/tokens";
import {
    commentNotFound,
    notCommentOwner,
    notAllowedToDeleteComment,
    commentsDisabled,
    invalidParentComment,
} from "../errors";
import { postNotFound } from "../../post/errors";
import { invalidateCache } from "../../../lib/cache/versioned-cache";

@injectable()
export class CommentService {
    constructor(
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService,
    ) {}

    createComment = async (postId: string, userId: string, content: string, parentId?: string) => {
        if (!content?.trim()) throw new AppError('Comment content is required', 400);

        const post = await this.postRepository.findById(postId);
        if (!post) throw postNotFound;

        if (!post.allowedComments) throw commentsDisabled;

        let parent = null;
        if (parentId) {
            parent = await this.commentRepository.findById(parentId);
            if (!parent || parent.postId.toString() !== postId) throw invalidParentComment;
        }

        const comment = await this.commentRepository.create({
            postId: new Types.ObjectId(postId),
            userId: new Types.ObjectId(userId),
            content: content.trim(),
            parentId: parent ? parent._id : null,
            reactionsCount: 0,
        });

        await this.postRepository.incrementCommentsCount(postId);
        await invalidateCache('feed');

        const recipientId = parent ? parent.userId.toString() : post.userId.toString();
        await this.notificationService
            .createNotification({
                recipientId,
                senderId: userId,
                type: parent ? NotificationType.REPLY : NotificationType.COMMENT,
                targetId: comment._id.toString(),
                targetType: 'Comment',
            })
            .catch((error) => console.error('Failed to create comment notification', error));

        return comment;
    };

    getPostComments = async (postId: string, page: number, limit: number) => {
        const post = await this.postRepository.findById(postId);
        if (!post) throw postNotFound;

        const result = await this.commentRepository.findByPostId(postId, page, limit);
        const commentsWithReplies = await Promise.all(
            result.comments.map(async (comment) => {
                const repliesResult = await this.commentRepository.findReplies(comment._id.toString(), 1, 10);
                return {
                    ...comment.toObject(),
                    replies: repliesResult.replies,
                };
            })
        );

        return {
            comments: commentsWithReplies,
            total: result.total,
            page: result.page,
            limit: result.limit,
            totalPages: result.totalPages,
        };
    };

    getReplies = async (commentId: string, page: number, limit: number) => {
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw commentNotFound;
        return this.commentRepository.findReplies(commentId, page, limit);
    };

    getCommentById = async (commentId: string) => {
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw commentNotFound;
        return comment;
    };

    updateComment = async (commentId: string, userId: string, content: string) => {
        if (!content?.trim()) throw new AppError('Comment content is required', 400);
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw commentNotFound;
        if (comment.userId.toString() !== userId) throw notCommentOwner;
        return this.commentRepository.updateById(commentId, content.trim());
    };

    deleteComment = async (commentId: string, userId: string) => {
        const comment = await this.commentRepository.findById(commentId);
        if (!comment) throw commentNotFound;

        const post = await this.postRepository.findById(comment.postId.toString());
        const isCommentOwner = comment.userId.toString() === userId;
        const isPostOwner = post?.userId.toString() === userId;
        if (!isCommentOwner && !isPostOwner) throw notAllowedToDeleteComment;

        const allDescendantIds = await this.commentRepository.getAllDescendantIds(commentId);
        const allIds = [commentId, ...allDescendantIds];
        const deletedCount = await this.commentRepository.deleteManyByIds(allIds);

        await this.postRepository.decrementCommentsCount(comment.postId.toString(), deletedCount);
        await invalidateCache('feed');

        await this.notificationService.deleteByTargets(allIds).catch(() => {});

        return { deletedCount };
    };
}
