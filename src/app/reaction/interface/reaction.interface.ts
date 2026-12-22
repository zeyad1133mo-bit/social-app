import { Types } from 'mongoose';

export type ReactionType = 'Like' | 'Love' | 'Care' | 'Angry';
export type ReactionTargetType = 'Post' | 'Comment';

export interface IReaction {
    userId: Types.ObjectId;
    refId: Types.ObjectId;
    onModel: ReactionTargetType;
    type: ReactionType;
    created_at: Date;
}
