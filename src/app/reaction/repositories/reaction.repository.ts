import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import { Reaction } from '../models/reaction.model';
import { IReaction } from '../interface/reaction.interface';
import { AbstractRepository } from '../../../lib/db/abstract.repository';

@injectable()
export class ReactionRepository extends AbstractRepository<IReaction> {
    constructor() {
        super(Reaction);
    }

    async findByUserAndRef(userId: string, refId: string, onModel: 'Post' | 'Comment') {
        return Reaction.findOne({ userId, refId, onModel });
    }

    async findByRef(refId: string, onModel: 'Post' | 'Comment') {
        return Reaction.find({ refId, onModel }).populate('userId', 'userName profilePicturePath');
    }

    async getReactionCounts(refId: string, onModel: 'Post' | 'Comment') {
        const result = await Reaction.aggregate([
            { $match: { refId: new Types.ObjectId(refId), onModel } },
            { $group: { _id: '$type', count: { $sum: 1 } } },
        ]);
        const counts: Record<string, number> = {};
        for (const item of result) {
            counts[item._id] = item.count;
        }
        return counts;
    }

    async createReaction(userId: string, refId: string, onModel: 'Post' | 'Comment', type: 'Like' | 'Love' | 'Care' | 'Angry') {
        return Reaction.create({
            userId: new Types.ObjectId(userId),
            refId: new Types.ObjectId(refId),
            onModel,
            type,
            created_at: new Date(),
        });
    }

    async deleteReaction(userId: string, refId: string, onModel: 'Post' | 'Comment') {
        return Reaction.findOneAndDelete({ userId, refId, onModel });
    }

    async updateReactionType(userId: string, refId: string, onModel: 'Post' | 'Comment', type: string) {
        return Reaction.findOneAndUpdate(
            { userId: new Types.ObjectId(userId), refId: new Types.ObjectId(refId), onModel },
            { type, created_at: new Date() },
            { new: true }
        );
    }

    async hasReacted(userId: string, refId: string, onModel: 'Post' | 'Comment') {
        const reaction = await Reaction.findOne({ userId, refId, onModel });
        return !!reaction;
    }
}
