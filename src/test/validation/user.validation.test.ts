import { updateProfileSchema, presignedUrlSchema, searchQuerySchema } from '../../app/user/validation/validation';

describe('User Validation Schemas', () => {
    describe('updateProfileSchema', () => {
        it('should validate valid update', () => {
            const result = updateProfileSchema.safeParse({
                userName: 'john_doe',
                gender: 'MALE',
                isPrivate: false,
            });
            expect(result.success).toBe(true);
        });

        it('should validate empty object', () => {
            const result = updateProfileSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('should reject short userName', () => {
            const result = updateProfileSchema.safeParse({
                userName: 'ab',
            });
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields', () => {
            const result = updateProfileSchema.safeParse({
                userName: 'john',
                unknownField: 'fail',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('presignedUrlSchema', () => {
        it('should validate valid presigned URL request', () => {
            const result = presignedUrlSchema.safeParse({
                contentType: 'image/jpeg',
                fileName: 'profile.jpg',
            });
            expect(result.success).toBe(true);
        });

        it('should reject missing contentType', () => {
            const result = presignedUrlSchema.safeParse({
                fileName: 'profile.jpg',
            });
            expect(result.success).toBe(false);
        });

        it('should reject missing fileName', () => {
            const result = presignedUrlSchema.safeParse({
                contentType: 'image/jpeg',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('searchQuerySchema', () => {
        it('should validate valid search query', () => {
            const result = searchQuerySchema.safeParse({
                q: 'john',
            });
            expect(result.success).toBe(true);
        });

        it('should validate empty object', () => {
            const result = searchQuerySchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('should validate search field', () => {
            const result = searchQuerySchema.safeParse({
                search: 'john',
            });
            expect(result.success).toBe(true);
        });
    });
});
