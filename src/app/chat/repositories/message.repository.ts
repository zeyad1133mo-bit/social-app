import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import { Message } from '../models/message.model';
import { AbstractRepository } from '../../../lib/db/abstract.repository';
import { IMessage } from '../models/message.model';

@injectable()
export class MessageRepository extends AbstractRepository<IMessage> {
    constructor() {
        super(Message);
    }

    async saveMessage(senderId: string, receiverId: string, content: string) {
        return Message.create({
            sender_id: new Types.ObjectId(senderId),
            receiver_id: new Types.ObjectId(receiverId),
            content: content.trim(),
            is_read: false,
        });
    }

    async getHistory(userId1: string, userId2: string, page: number, limit: number) {
        const skip = (page - 1) * limit;
        const filter = {
            $or: [
                { sender_id: userId1, receiver_id: userId2 },
                { sender_id: userId2, receiver_id: userId1 },
            ],
        };
        const [messages, total] = await Promise.all([
            Message.find(filter)
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(limit)
                .populate('sender_id', 'userName profilePicturePath')
                .populate('receiver_id', 'userName profilePicturePath'),
            Message.countDocuments(filter),
        ]);
        return { messages, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async markAsRead(messageId: string, userId: string) {
        return Message.findOneAndUpdate(
            { _id: messageId, receiver_id: userId },
            { is_read: true },
            { new: true }
        );
    }

    async markAllAsRead(receiverId: string) {
        return Message.updateMany({ receiver_id: receiverId, is_read: false }, { is_read: true });
    }

    async getUnreadCount(receiverId: string) {
        return Message.countDocuments({ receiver_id: receiverId, is_read: false });
    }
}
