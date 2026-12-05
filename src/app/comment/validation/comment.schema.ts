import { z } from 'zod';

export const commentContentSchema = z.object({
    content: z.string().trim().min(1).max(500),
});
