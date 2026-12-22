import { createPostSchema, updatePostSchema } from '../../app/post/validation/validation';

describe('Post Validation Schemas', () => {
    describe('createPostSchema', () => {
        it('should validate valid post content', () => {
            const result = createPostSchema.safeParse({
                content: 'Hello world',
            });
            expect(result.success).toBe(true);
        });

        it('should validate with allowedComments', () => {
            const result = createPostSchema.safeParse({
                content: 'Hello world',
                allowedComments: false,
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty content', () => {
            const result = createPostSchema.safeParse({
                content: '',
            });
            expect(result.success).toBe(false);
        });

        it('should reject missing content', () => {
            const result = createPostSchema.safeParse({});
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields', () => {
            const result = createPostSchema.safeParse({
                content: 'Hello',
                unknownField: 'fail',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('updatePostSchema', () => {
        it('should validate content only', () => {
            const result = updatePostSchema.safeParse({
                content: 'Updated content',
            });
            expect(result.success).toBe(true);
        });

        it('should validate allowedComments only', () => {
            const result = updatePostSchema.safeParse({
                allowedComments: false,
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty object', () => {
            const result = updatePostSchema.safeParse({});
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields', () => {
            const result = updatePostSchema.safeParse({
                content: 'Hello',
                unknownField: 'fail',
            });
            expect(result.success).toBe(false);
        });
    });
});
