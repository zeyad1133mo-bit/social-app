import { model, Schema, Types } from 'mongoose';
import { IFriendList } from '../interface/friend-list.interface';

const schema = new Schema<IFriendList>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        friendId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    },
    { timestamps: true }
);

schema.index({ userId: 1, friendId: 1 }, { unique: true });

export const FriendList = model<IFriendList>('FriendList', schema);
