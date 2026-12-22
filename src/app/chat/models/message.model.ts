import { model, Schema, Types } from 'mongoose';

export interface IMessage {
    sender_id: Types.ObjectId;
    receiver_id: Types.ObjectId;
    content: string;
    is_read: boolean;
    created_at: Date;
}

const schema = new Schema<IMessage>({
    sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    receiver_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, trim: true },
    is_read: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
}, { versionKey: false });

schema.index({ sender_id: 1, receiver_id: 1, created_at: -1 });
schema.index({ receiver_id: 1, is_read: 1 });

export const Message = model<IMessage>('Message', schema);
