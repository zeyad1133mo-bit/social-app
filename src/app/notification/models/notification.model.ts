import { model, Schema, Types } from 'mongoose';

export enum NotificationType {
    FOLLOW = 'FOLLOW',
    COMMENT = 'COMMENT',
    REPLY = 'REPLY',
}

export type NotificationTargetType = 'Post' | 'Comment' | 'User';

export interface INotification {
    notification_id: string;
    recipient_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    type: NotificationType;
    target_id: Types.ObjectId;
    target_type: NotificationTargetType;
    is_read: boolean;
    is_seen: boolean;
    created_at: Date;
}

const schema = new Schema<INotification>(
    {
        notification_id: { type: String, required: true, unique: true, index: true },
        recipient_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        type: { type: String, enum: Object.values(NotificationType), required: true },
        target_id: { type: Schema.Types.ObjectId, required: true },
        target_type: { type: String, enum: ['Post', 'Comment', 'User'], required: true },
        is_read: { type: Boolean, default: false },
        is_seen: { type: Boolean, default: false },
        created_at: { type: Date, default: Date.now },
    },
    { versionKey: false }
);

schema.index({ recipient_id: 1, created_at: -1 });
schema.index({ recipient_id: 1, is_read: 1 });
schema.index({ recipient_id: 1, is_seen: 1 });

export const Notification = model<INotification>('Notification', schema);
