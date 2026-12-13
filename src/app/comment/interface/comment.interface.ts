import { Types } from 'mongoose';

export interface IComment {
    postId: Types.ObjectId;
    userId: Types.ObjectId;
    content: string;
    parentId: Types.ObjectId | null;
    reactionsCount: number;
}
