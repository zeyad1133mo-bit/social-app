import { z } from 'zod';
import { Gender } from '../enum/enum';

export const registerSchema = z.object({
    userName: z.string().trim().min(2).max(20),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(6),
    gender: z.nativeEnum(Gender).optional(),
    phoneNumber: z.string().optional(),
});

export const verifySchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    code: z.string().min(1),
});

export const sendOtpSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
});

export const verify2StepSchema = verifySchema;

export const resetPasswordSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    newPassword: z.string().min(6),
    code: z.string().min(1),
});

export const googleLoginSchema = z.object({
    idToken: z.string().min(1),
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1),
});
