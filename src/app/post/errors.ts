import { AppError } from "../../lib/error/app-error";

export const postNotFound = new AppError('Post not found', 404);
export const notPostOwner = new AppError('Not allowed to update this post', 403);
