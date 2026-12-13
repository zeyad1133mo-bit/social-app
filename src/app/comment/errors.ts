import { AppError } from "../../lib/error/app-error";

export const commentNotFound = new AppError('Comment not found', 404);
export const notCommentOwner = new AppError('Not allowed to update this comment', 403);
export const notAllowedToDeleteComment = new AppError('Not allowed to delete this comment', 403);
export const commentsDisabled = new AppError('Comments are not allowed on this post', 403);
export const invalidParentComment = new AppError('Invalid parent comment', 400);
