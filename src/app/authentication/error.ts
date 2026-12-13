import { AppError } from "../../lib/error/app-error";

export const otpExpired =
    new AppError('OTP Expired.', 410);
export const invalidCode =
    new AppError('Invalid Code.', 400);
export const invalidPassword =
    new AppError('Invalid Password.', 401);
export const resetLinkExpired =
    new AppError('Reset link expired.', 410);
export const invalidResetToken =
    new AppError('Invalid reset token.', 400);
