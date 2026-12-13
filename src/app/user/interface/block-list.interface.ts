import { Types } from 'mongoose';

export interface IBlockList {
    userId: Types.ObjectId;
    blockedUser: Types.ObjectId;
    createdAt: Date;
}
