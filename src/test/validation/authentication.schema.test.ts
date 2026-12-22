import { registerSchema, loginSchema, verifySchema, sendOtpSchema, resetPasswordSchema } from '../../app/authentication/validation/authentication.schema';

describe('Authentication Validation Schemas', () => {
    describe('registerSchema', () => {
        it('should validate a valid registration', () => {
            const result = registerSchema.safeParse({
                userName: 'john_doe',
                email: 'john@example.com',
                password: 'password123',
                gender: 'MALE',
                phoneNumber: '1234567890',
            });
            expect(result.success).toBe(true);
        });

        it('should reject missing userName', () => {
            const result = registerSchema.safeParse({
                email: 'john@example.com',
                password: 'password123',
            });
            expect(result.success).toBe(false);
        });

        it('should reject invalid email', () => {
            const result = registerSchema.safeParse({
                userName: 'john_doe',
                email: 'invalid-email',
                password: 'password123',
            });
            expect(result.success).toBe(false);
        });

        it('should reject short password', () => {
            const result = registerSchema.safeParse({
                userName: 'john_doe',
                email: 'john@example.com',
                password: '123',
            });
            expect(result.success).toBe(false);
        });

        it('should reject unknown fields (strict mode)', () => {
            const result = registerSchema.safeParse({
                userName: 'john_doe',
                email: 'john@example.com',
                password: 'password123',
                gender: 'MALE',
                unknownField: 'should fail',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('loginSchema', () => {
        it('should validate valid login', () => {
            const result = loginSchema.safeParse({
                email: 'john@example.com',
                password: 'password123',
            });
            expect(result.success).toBe(true);
        });

        it('should reject missing email', () => {
            const result = loginSchema.safeParse({
                password: 'password123',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('verifySchema', () => {
        it('should validate valid verify', () => {
            const result = verifySchema.safeParse({
                email: 'john@example.com',
                code: '123456',
            });
            expect(result.success).toBe(true);
        });

        it('should reject missing code', () => {
            const result = verifySchema.safeParse({
                email: 'john@example.com',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('sendOtpSchema', () => {
        it('should validate valid email', () => {
            const result = sendOtpSchema.safeParse({
                email: 'john@example.com',
            });
            expect(result.success).toBe(true);
        });

        it('should reject invalid email', () => {
            const result = sendOtpSchema.safeParse({
                email: 'not-an-email',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('resetPasswordSchema', () => {
        it('should validate valid reset', () => {
            const result = resetPasswordSchema.safeParse({
                email: 'john@example.com',
                newPassword: 'newPassword123',
                code: '123456',
            });
            expect(result.success).toBe(true);
        });

        it('should reject short newPassword', () => {
            const result = resetPasswordSchema.safeParse({
                email: 'john@example.com',
                newPassword: '123',
                code: '123456',
            });
            expect(result.success).toBe(false);
        });
    });
});
