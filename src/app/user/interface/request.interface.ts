import { Types } from 'mongoose';

export interface IRequest {
    senderId: Types.ObjectId;
    receiverId: Types.ObjectId;
    createdAt: Date;
    status: 'pending' | 'accepted' | 'declined';
}
