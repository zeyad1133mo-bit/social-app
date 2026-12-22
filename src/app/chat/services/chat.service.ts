import { inject, injectable } from 'tsyringe';
import { Types } from 'mongoose';
import { AppError } from '../../../lib/error/app-error';
import { MessageRepository } from '../repositories/message.repository';
import { TOKENS } from '../../../lib/di/tokens';

@injectable()
export class ChatService {
    constructor(
        @inject(TOKENS.MessageRepository) private readonly messageRepository: MessageRepository,
    ) {}

    sendMessage = async (senderId: string, receiverId: string, content: string) => {
        if (!content?.trim()) throw new AppError('Message content is required', 400);

        const message = await this.messageRepository.saveMessage(senderId, receiverId, content);
        return message;
    };

    getHistory = async (userId1: string, userId2: string, page: number, limit: number) => {
        return this.messageRepository.getHistory(userId1, userId2, page, limit);
    };

    markAsRead = async (messageId: string, userId: string) => {
        return this.messageRepository.markAsRead(messageId, userId);
    };

    markAllAsRead = async (receiverId: string) => {
        return this.messageRepository.markAllAsRead(receiverId);
    };

    getUnreadCount = async (receiverId: string) => {
        return this.messageRepository.getUnreadCount(receiverId);
    };
}
