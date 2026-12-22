import { Server as IOServer, Socket } from 'socket.io';
import jwt, { JwtPayload } from 'jsonwebtoken';
import container from '../../lib/di/container';
import { TOKENS } from '../../lib/di/tokens';
import { ChatService } from '../../app/chat/services/chat.service';
import { env } from '../../lib/config/env';

const chatService = container.resolve<ChatService>(TOKENS.ChatService);

interface AuthenticatedSocket extends Socket {
    data: {
        userId?: string;
        userName?: string;
    };
}

export const initSocket = (httpServer: any) => {
    const io = new IOServer(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
            credentials: true,
        },
    });

    // Socket authentication middleware
    io.use((socket: AuthenticatedSocket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error: No token provided'));
        }
        try {
            const payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload & { sub: string; userName?: string };
            socket.data.userId = payload.sub;
            socket.data.userName = payload.userName ?? '';
            next();
        } catch (error) {
            return next(new Error('Authentication error: Invalid token'));
        }
    });

    io.on('connection', (socket: AuthenticatedSocket) => {
        const userId = socket.data.userId;
        const userName = socket.data.userName;

        if (!userId) {
            socket.disconnect();
            return;
        }

        // Join user to their personal room
        socket.join(`user:${userId}`);

        // Emit online status
        io.emit('user_online', { userId, userName });

        // Handle direct message
        socket.on('send_message', async (data: { receiverId: string; content: string }) => {
            try {
                if (!data.receiverId || !data.content?.trim()) {
                    socket.emit('error', { message: 'receiverId and content are required' });
                    return;
                }

                const message = await chatService.sendMessage(userId, data.receiverId, data.content);

                // Send only to the receiver's room (never io.emit for private messages)
                io.to(`user:${data.receiverId}`).emit('new_message', {
                    ...message,
                    sender_id: userId,
                });

                // Confirm to sender
                socket.emit('message_sent', { success: true, messageId: message._id });
            } catch (error: any) {
                socket.emit('error', { message: error.message || 'Failed to send message' });
            }
        });

        // Handle typing events
        socket.on('typing', (data: { receiverId: string; isTyping: boolean }) => {
            if (!data.receiverId) return;

            socket.to(`user:${data.receiverId}`).emit('user_typing', {
                userId,
                userName,
                isTyping: data.isTyping,
            });
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            io.emit('user_offline', { userId, userName });
        });
    });

    return io;
};
