import { Router } from 'express';
import container from '../../../lib/di/container';
import { NotificationController } from '../controllers/notification.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateQuery } from '../../../lib/validation/middleware';
import { paginationSchema } from '../../../lib/validation/pagination.schema';

export const notificationRouter = Router();

const notificationController = container.resolve<NotificationController>(TOKENS.NotificationController);

notificationRouter.get('/', authGuard, validateQuery(paginationSchema), notificationController.getMyNotifications);
notificationRouter.get('/unread-count', authGuard, notificationController.getUnreadCount);
notificationRouter.patch('/read-all', authGuard, notificationController.markAllAsRead);
notificationRouter.patch('/:id/read', authGuard, notificationController.markAsRead);
