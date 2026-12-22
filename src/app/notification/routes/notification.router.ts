import { Router } from 'express';
import container from '../../../lib/di/container';
import { NotificationController } from '../controllers/notification.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateQuery } from '../../../lib/validation/middleware';
import { paginationSchema } from '../validation/validation';
import { withCache } from '../../../lib/cache/withCache';

export const notificationRouter = Router();

const notificationController = container.resolve<NotificationController>(TOKENS.NotificationController);

notificationRouter.get('/', authGuard, validateQuery(paginationSchema), withCache(30), notificationController.getMyNotifications);
notificationRouter.get('/unread-count', authGuard, withCache(30), notificationController.getUnreadCount);
notificationRouter.patch('/read-all', authGuard, notificationController.markAllAsRead);
notificationRouter.patch('/:id/read', authGuard, notificationController.markAsRead);
notificationRouter.patch('/:id/seen', authGuard, notificationController.markAsSeen);
notificationRouter.patch('/seen-all', authGuard, notificationController.markAllAsSeen);
notificationRouter.delete('/:id', authGuard, notificationController.deleteNotification);
