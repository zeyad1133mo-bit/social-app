import { inject, injectable } from 'tsyringe';
import { randomUUID } from 'node:crypto';
import { Types } from 'mongoose';
import { AppError } from '../../../lib/error/app-error';
import { NotificationRepository } from '../repositories/notification.repository';
import { NotificationType, NotificationTargetType } from '../models/notification.model';
import { TOKENS } from '../../../lib/di/tokens';

interface CreateNotificationInput {
    recipientId: string;
    senderId: string;
    type: NotificationType;
    targetId: string;
    targetType: NotificationTargetType;
}

@injectable()
export class NotificationService {
    constructor(
        @inject(TOKENS.NotificationRepository) private readonly notificationRepository: NotificationRepository,
    ) {}

    // used by other modules (follow, comment, ...)
    createNotification = async (data: CreateNotificationInput) => {
        // don't notify yourself
        if (data.recipientId === data.senderId) return null;
        return this.notificationRepository.create({
            notification_id: randomUUID(),
            recipient_id: new Types.ObjectId(data.recipientId),
            sender_id: new Types.ObjectId(data.senderId),
            type: data.type,
            target_id: new Types.ObjectId(data.targetId),
            target_type: data.targetType,
            is_read: false,
            created_at: new Date(),
        });
    };

    getMyNotifications = async (userId: string, page: number, limit: number) =>
        this.notificationRepository.findByRecipient(userId, page, limit);

    markAsRead = async (notificationId: string, userId: string) => {
        const notification = await this.notificationRepository.markAsRead(notificationId, userId);
        if (!notification) throw new AppError('Notification not found', 404);
        return notification;
    };

    markAllAsRead = async (userId: string) => this.notificationRepository.markAllAsRead(userId);

    getUnreadCount = async (userId: string) => this.notificationRepository.countUnread(userId);
}
