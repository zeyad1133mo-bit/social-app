import { model, Schema, Types } from 'mongoose';
import { IBlockList } from '../interface/block-list.interface';

const schema = new Schema<IBlockList>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        blockedUser: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    },
    { timestamps: true }
);

schema.index({ userId: 1, blockedUser: 1 }, { unique: true });

export const BlockList = model<IBlockList>('BlockList', schema);
