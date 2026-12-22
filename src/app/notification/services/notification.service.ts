import { inject, injectable } from 'tsyringe';
import { randomUUID } from 'node:crypto';
import { Types } from 'mongoose';
import { AppError } from '../../../lib/error/app-error';
import { NotificationRepository } from '../repositories/notification.repository';
import { NotificationType, NotificationTargetType } from '../models/notification.model';
import { TOKENS } from '../../../lib/di/tokens';
import { UserRepository } from '../../user/repositories/user.repository';
import { INotificationProvider } from '../../../pkg/notification/notification.interface';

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
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.FirebaseProvider) private readonly firebaseProvider: INotificationProvider,
    ) {}

    private notificationMessage(type: NotificationType) {
        switch (type) {
            case NotificationType.FOLLOW:
                return { title: 'New follower', body: 'Someone started following you' };
            case NotificationType.COMMENT:
                return { title: 'New comment', body: 'Someone commented on your post' };
            case NotificationType.REPLY:
                return { title: 'New reply', body: 'Someone replied to your comment' };
        }
        return { title: 'Notification', body: 'You have a new notification' };
    }

    // used by other modules (follow, comment, ...)
    createNotification = async (data: CreateNotificationInput) => {
        // don't notify yourself
        if (data.recipientId === data.senderId) return null;
        const notification = await this.notificationRepository.create({
            notification_id: randomUUID(),
            recipient_id: new Types.ObjectId(data.recipientId),
            sender_id: new Types.ObjectId(data.senderId),
            type: data.type,
            target_id: new Types.ObjectId(data.targetId),
            target_type: data.targetType,
            is_read: false,
            is_seen: false,
            created_at: new Date(),
        });

        const recipient = await this.userRepository.findById(data.recipientId);
        const tokens = recipient?.fcmToken ?? [];
        const { title, body } = this.notificationMessage(data.type);
        try {
            await Promise.all(tokens.map((token) => this.firebaseProvider.send(token, title, body)));
        } catch (error) {
            console.error('Failed to send push notification', error);
        }

        return notification;
    };

    getMyNotifications = async (userId: string, page: number, limit: number) =>
        this.notificationRepository.findByRecipient(userId, page, limit);

    markAsRead = async (notificationId: string, userId: string) => {
        const notification = await this.notificationRepository.markAsRead(notificationId, userId);
        if (!notification) throw new AppError('Notification not found', 404);
        return notification;
    };

    markAsSeen = async (notificationId: string, userId: string) => {
        const notification = await this.notificationRepository.markAsSeen(notificationId, userId);
        if (!notification) throw new AppError('Notification not found', 404);
        return notification;
    };

    markAllAsRead = async (userId: string) => this.notificationRepository.markAllAsRead(userId);

    markAllAsSeen = async (userId: string) => this.notificationRepository.markAllAsSeen(userId);

    getUnreadCount = async (userId: string) => this.notificationRepository.countUnread(userId);

    deleteByTargets = async (targetIds: string[]) => this.notificationRepository.deleteByTargets(targetIds);

    deleteNotification = async (notificationId: string, userId: string) => {
        const result = await this.notificationRepository.deleteByIdAndRecipient(notificationId, userId);
        if (!result) throw new AppError('Notification not found', 404);
        return result;
    };
}
