import { model, Schema, Types } from 'mongoose';
import { IRequest } from '../interface/request.interface';

const schema = new Schema<IRequest>(
    {
        senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        receiverId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending', index: true },
    },
    { timestamps: true }
);

schema.index({ senderId: 1, receiverId: 1 }, { unique: true });

export const Request = model<IRequest>('Request', schema);
