import { z } from 'zod';
import { objectIdSchema } from '../../../lib/validation/validate';

export interface CreateCommentDto {
    postId: string;
    content: string;
    parentId?: string;
}

export interface UpdateCommentDto {
    content: string;
}

export interface PaginationDto {
    page: number;
    limit: number;
}

export const createCommentSchema = z.strictObject({
    postId: objectIdSchema,
    content: z.string().trim().min(1).max(200),
    parentId: objectIdSchema.optional(),
});

export const updateCommentSchema = z.strictObject({
    content: z.string().trim().min(1).max(200),
});
