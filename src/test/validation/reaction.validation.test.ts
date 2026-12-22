import { toggleReactionSchema } from '../../app/reaction/validation/validation';

describe('Reaction Validation Schema', () => {
    describe('toggleReactionSchema', () => {
        const validReaction = {
            refId: '507f1f77bcf86cd799439011',
            onModel: 'Post',
            type: 'Like',
        };

        it('should validate valid reaction (Like)', () => {
            const result = toggleReactionSchema.safeParse(validReaction);
            expect(result.success).toBe(true);
        });

        it('should validate Love reaction', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                type: 'Love',
            });
            expect(result.success).toBe(true);
        });

        it('should validate Care reaction', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                type: 'Care',
            });
            expect(result.success).toBe(true);
        });

        it('should validate Angry reaction', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                type: 'Angry',
            });
            expect(result.success).toBe(true);
        });

        it('should validate Comment target', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                onModel: 'Comment',
            });
            expect(result.success).toBe(true);
        });

        it('should reject missing refId', () => {
            const result = toggleReactionSchema.safeParse({
                onModel: 'Post',
                type: 'Like',
            });
            expect(result.success).toBe(false);
        });

        it('should reject invalid onModel', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                onModel: 'Invalid',
            });
            expect(result.success).toBe(false);
        });

        it('should reject invalid type', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                type: 'Invalid',
            });
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields', () => {
            const result = toggleReactionSchema.safeParse({
                ...validReaction,
                unknownField: 'fail',
            });
            expect(result.success).toBe(false);
        });
    });
});
