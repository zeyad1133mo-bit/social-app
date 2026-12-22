import { model, Schema, Types } from 'mongoose';
import { IReaction } from '../interface/reaction.interface';

const schema = new Schema<IReaction>({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    refId: { type: Schema.Types.ObjectId, required: true, index: true },
    onModel: { type: String, enum: ['Post', 'Comment'], required: true },
    type: { type: String, enum: ['Like', 'Love', 'Care', 'Angry'], required: true },
    created_at: { type: Date, default: Date.now },
}, { versionKey: false });

schema.index({ userId: 1, refId: 1, onModel: 1 }, { unique: true });
schema.index({ refId: 1, onModel: 1, type: 1 });

export const Reaction = model<IReaction>('Reaction', schema);
