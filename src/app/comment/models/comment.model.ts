import { model, Schema, Types } from 'mongoose';
import { IComment } from '../interface/comment.interface';

const schema = new Schema<IComment>({
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null, index: true },
    reactionsCount: { type: Number, default: 0 },
}, { timestamps: true });

schema.index({ postId: 1, parentId: 1, createdAt: -1 });
schema.index({ parentId: 1, createdAt: 1 });
schema.index({ userId: 1 });

export const Comment = model<IComment>('Comment', schema);
