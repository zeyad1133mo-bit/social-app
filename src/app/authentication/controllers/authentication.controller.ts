import { inject, injectable } from 'tsyringe';
import { NextFunction, Request, Response } from "express";
import { AuthService } from "../services/authentication.service";
import { TOKENS } from "../../../lib/di/tokens";
import { setCookies } from "../utils";
@injectable()
export class AuthController {
    constructor(
        @inject(TOKENS.AuthService) private readonly authService: AuthService,
    ) { }

    register = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.authService.register(req.body);
            res.status(201).json({ message: 'User created, verify your email', success: true, data: user });
        } catch (error) { next(error); }
    }


    verifyAccount = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.authService.verifyAccount(req.body);
            res.json({ message: 'Account verified', success: true, data: user });
        } catch (error) { next(error); }
    };

    sendOtp = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.authService.sendOtp(req.body);
            res.json({ message: 'OTP sent', success: true });
        } catch (error) { next(error); }
    };

    login = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password, fcmToken } = req.body;
            const result = await this.authService.login({ email, password, fcmToken });

            if ('twoStepRequired' in result) {
                res.json({ message: '2-step verification code sent', success: true, data: result });
                return;
            }

            const { accessToken, refreshToken } = result;
            setCookies(res, accessToken, refreshToken);

            res.json({ message: 'Logged in', success: true, data: { accessToken, refreshToken } });
        } catch (error) {
            next(error);
        }
    };

    verify2Step = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const tokens = await this.authService.verifyCodeTwoStepVerification(req.body);
            res.json({ message: 'Logged in', success: true, data: tokens });
        } catch (error) { next(error); }
    };

    resetPassword = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.authService.resetPassword(req.body);
            res.json({ message: 'Password updated', success: true });
        } catch (error) { next(error); }
    };

    sendResetLink = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.authService.sendResetLink(req.body);
            res.json({ message: result.message, success: true });
        } catch (error) { next(error); }
    };

    resetPasswordWithLink = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.authService.resetPasswordWithLink(req.body);
            res.json({ message: 'Password updated successfully', success: true });
        } catch (error) { next(error); }
    };

    googleLogin = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { accessToken, refreshToken } = await this.authService.loginWithCGoogle(req.body.idToken, req.body.fcmToken);
            setCookies(res, accessToken, refreshToken);
            res.json({ message: 'success', success: true, data: { accessToken } });
        } catch (error) { next(error); }
    };



    refreshToken = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const tokens = await this.authService.refreshTokenFn(req.body.refreshToken);
            res.json({ message: 'token refreshed', success: true, data: tokens });
        } catch (error) { next(error); }
    };



    logout = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.authService.logout(req.user.sub, req.body?.fcmToken);
            res.json({ message: 'Logged out', success: true });
        } catch (error) { next(error); }
    };
}
