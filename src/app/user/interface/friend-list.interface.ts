import { Types } from 'mongoose';

export interface IFriendList {
    userId: Types.ObjectId;
    friendId: Types.ObjectId;
    createdAt: Date;
}
