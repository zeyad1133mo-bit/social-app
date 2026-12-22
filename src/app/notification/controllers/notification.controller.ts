import { inject, injectable } from 'tsyringe';
import { NextFunction, Request, Response } from 'express';
import { NotificationService } from '../services/notification.service';
import { TOKENS } from '../../../lib/di/tokens';

@injectable()
export class NotificationController {
    constructor(
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService,
    ) {}

    getMyNotifications = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
            const result = await this.notificationService.getMyNotifications(req.user.sub, page, limit);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };

    getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const count = await this.notificationService.getUnreadCount(req.user.sub);
            res.json({ success: true, data: { count } });
        } catch (error) {
            next(error);
        }
    };

    markAsRead = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const notification = await this.notificationService.markAsRead(req.params.id as string, req.user.sub);
            res.json({ success: true, data: notification });
        } catch (error) {
            next(error);
        }
    };

    markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.notificationService.markAllAsRead(req.user.sub);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };

    markAsSeen = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const notification = await this.notificationService.markAsSeen(req.params.id as string, req.user.sub);
            res.json({ success: true, data: notification });
        } catch (error) {
            next(error);
        }
    };

    markAllAsSeen = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.notificationService.markAllAsSeen(req.user.sub);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };

    deleteNotification = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.notificationService.deleteNotification(req.params.id as string, req.user.sub);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };
}
