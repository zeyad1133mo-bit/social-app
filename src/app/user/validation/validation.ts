import { z } from 'zod';
import { Gender } from '../../authentication/enum/enum';

export const updateProfileSchema = z.strictObject({
    userName: z.string().trim().min(2).max(20).optional(),
    gender: z.nativeEnum(Gender).optional(),
    isPrivate: z.boolean().optional(),
});

export const presignedUrlSchema = z.strictObject({
    contentType: z.string().min(1),
    fileName: z.string().min(1),
});

export const searchQuerySchema = z.object({
    q: z.string().optional(),
    search: z.string().optional(),
});
