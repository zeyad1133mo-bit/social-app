import { z } from 'zod';

const content = z.string().trim().min(1).max(200);

export const createCommentSchema = z.strictObject({
    content,
});

export const updateCommentSchema = z.strictObject({
    content,
});
