import { z } from 'zod';
import { Gender } from '../enum/enum';

export const registerSchema = z.strictObject({
    userName: z.string().trim().min(2).max(20),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(6),
    gender: z.nativeEnum(Gender).optional(),
    phoneNumber: z.string().optional(),
});

export const verifySchema = z.strictObject({
    email: z.string().trim().toLowerCase().email(),
    code: z.string().min(1),
});

export const sendOtpSchema = z.strictObject({
    email: z.string().trim().toLowerCase().email(),
});

export const loginSchema = z.strictObject({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
    fcmToken: z.string().min(1).optional(),
});

export const verify2StepSchema = verifySchema.extend({
    fcmToken: z.string().min(1).optional(),
});

export const resetPasswordSchema = z.strictObject({
    email: z.string().trim().toLowerCase().email(),
    newPassword: z.string().min(6),
    code: z.string().min(1),
});

export const sendResetLinkSchema = z.strictObject({
    email: z.string().trim().toLowerCase().email(),
});

export const resetPasswordLinkSchema = z.strictObject({
    token: z.string().min(1),
    newPassword: z.string().min(6),
});

export const googleLoginSchema = z.strictObject({
    idToken: z.string().min(1),
    fcmToken: z.string().min(1).optional(),
});

export const refreshTokenSchema = z.strictObject({
    refreshToken: z.string().min(1),
});
