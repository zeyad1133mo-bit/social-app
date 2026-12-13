import { z } from 'zod';
import { isValidObjectId } from 'mongoose';
import { AppError } from '../error/app-error';

export const objectIdSchema = z.string().refine((value) => isValidObjectId(value), { message: 'Invalid id' });

export function validate<T>(schema: z.ZodType<T>, data: unknown): T {
    const result = schema.safeParse(data);
    if (!result.success) {
        const message = result.error.issues
            .map((issue) => (issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message))
            .join(' - ');
        throw new AppError(message || 'Invalid data', 400);
    }
    return result.data;
}
