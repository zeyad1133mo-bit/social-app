import { createCommentSchema, updateCommentSchema } from '../../app/comment/validation/validation';

describe('Comment Validation Schemas', () => {
    describe('createCommentSchema', () => {
        it('should validate valid comment', () => {
            const result = createCommentSchema.safeParse({
                content: 'Great post!',
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty content', () => {
            const result = createCommentSchema.safeParse({
                content: '',
            });
            expect(result.success).toBe(false);
        });

        it('should reject missing content', () => {
            const result = createCommentSchema.safeParse({});
            expect(result.success).toBe(false);
        });

        it('should reject content over 200 chars', () => {
            const longContent = 'a'.repeat(201);
            const result = createCommentSchema.safeParse({
                content: longContent,
            });
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields', () => {
            const result = createCommentSchema.safeParse({
                content: 'Hello',
                unknownField: 'fail',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('updateCommentSchema', () => {
        it('should validate valid update', () => {
            const result = updateCommentSchema.safeParse({
                content: 'Updated comment',
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty content', () => {
            const result = updateCommentSchema.safeParse({
                content: '',
            });
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields', () => {
            const result = updateCommentSchema.safeParse({
                content: 'Hello',
                unknownField: 'fail',
            });
            expect(result.success).toBe(false);
        });
    });
});
