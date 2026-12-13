import {Router} from "express";
import container from "../../../lib/di/container";
import { AuthController } from "../controllers/authentication.controller";
import { TOKENS } from "../../../lib/di/tokens";
import { authGuard } from "../../../lib/auth/authGuard";
import { validateBody } from "../../../lib/validation/middleware";
import {
    registerSchema,
    verifySchema,
    sendOtpSchema,
    loginSchema,
    verify2StepSchema,
    resetPasswordSchema,
    sendResetLinkSchema,
    resetPasswordLinkSchema,
    googleLoginSchema,
    refreshTokenSchema,
} from "../validation/authentication.schema";

export const authRouter = Router();

const authController = container.resolve<AuthController>(TOKENS.AuthController);

authRouter.post('/register', validateBody(registerSchema), authController.register);
authRouter.post('/verify', validateBody(verifySchema), authController.verifyAccount);
authRouter.post('/send-otp', validateBody(sendOtpSchema), authController.sendOtp);
authRouter.post('/login', validateBody(loginSchema), authController.login);
authRouter.post('/login/verify-2step', validateBody(verify2StepSchema), authController.verify2Step);
authRouter.post('/reset-password', validateBody(resetPasswordSchema), authController.resetPassword);
authRouter.post('/send-reset-link', validateBody(sendResetLinkSchema), authController.sendResetLink);
authRouter.post('/reset-password-link', validateBody(resetPasswordLinkSchema), authController.resetPasswordWithLink);
authRouter.post('/google', validateBody(googleLoginSchema), authController.googleLogin);
authRouter.post('/refresh-token', validateBody(refreshTokenSchema), authController.refreshToken);
authRouter.post('/logout', authGuard, authController.logout);