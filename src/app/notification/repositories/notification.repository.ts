import { injectable } from 'tsyringe';
import { Notification, INotification } from '../models/notification.model';
import { AbstractRepository } from '../../../lib/db/abstract.repository';

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }

    async findByRecipient(recipientId: string, page: number, limit: number) {
        const skip = (page - 1) * limit;
        const filter = { recipient_id: recipientId };
        const [notifications, total, unread] = await Promise.all([
            Notification.find(filter)
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(limit)
                .populate('sender_id', 'userName profilePicturePath'),
            Notification.countDocuments(filter),
            Notification.countDocuments({ ...filter, is_seen: false }),
        ]);
        return { notifications, total, unread, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async markAsRead(id: string, recipientId: string) {
        return Notification.findOneAndUpdate(
            { _id: id, recipient_id: recipientId },
            { is_read: true, is_seen: true },
            { new: true }
        );
    }

    async markAsSeen(id: string, recipientId: string) {
        return Notification.findOneAndUpdate(
            { _id: id, recipient_id: recipientId },
            { is_seen: true, is_read: true },
            { new: true }
        );
    }

    async markAllAsRead(recipientId: string) {
        return Notification.updateMany({ recipient_id: recipientId, is_read: false }, { is_read: true, is_seen: true });
    }

    async markAllAsSeen(recipientId: string) {
        return Notification.updateMany({ recipient_id: recipientId, is_seen: false }, { is_seen: true, is_read: true });
    }

    async countUnread(recipientId: string) {
        return Notification.countDocuments({ recipient_id: recipientId, is_seen: false });
    }

    async deleteByTargets(targetIds: string[]) {
        return Notification.deleteMany({ target_id: { $in: targetIds } });
    }

    async deleteByIdAndRecipient(id: string, recipientId: string) {
        return Notification.findOneAndDelete({ _id: id, recipient_id: recipientId });
    }
}
