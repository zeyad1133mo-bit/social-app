import { inject, injectable } from 'tsyringe';
import { Types } from 'mongoose';
import { AppError } from '../../../lib/error/app-error';
import { ReactionRepository } from '../repositories/reaction.repository';
import { PostRepository } from '../../post/repositories/post.repository';
import { CommentRepository } from '../../comment/repositories/comment.repository';
import { TOKENS } from '../../../lib/di/tokens';
import { reactionNotFound, invalidReactionType, invalidReactionTarget } from '../errors';
import { invalidateCache } from '../../../lib/cache/versioned-cache';

export type ReactionType = 'Like' | 'Love' | 'Care' | 'Angry';
export type ReactionTargetType = 'Post' | 'Comment';

@injectable()
export class ReactionService {
    constructor(
        @inject(TOKENS.ReactionRepository) private readonly reactionRepository: ReactionRepository,
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
    ) {}

    toggleReaction = async (userId: string, refId: string, onModel: ReactionTargetType, type: ReactionType) => {
        if (!['Post', 'Comment'].includes(onModel)) throw invalidReactionTarget;
        if (!['Like', 'Love', 'Care', 'Angry'].includes(type)) throw invalidReactionType;

        const existing = await this.reactionRepository.findByUserAndRef(userId, refId, onModel);

        if (existing) {
            // If same type, remove (toggle off)
            if (existing.type === type) {
                await this.reactionRepository.deleteReaction(userId, refId, onModel);
                await this.decrementCounter(refId, onModel, type);
                await invalidateCache('feed');
                return { reacted: false, type };
            }
            // If different type, update type
            await this.reactionRepository.updateReactionType(userId, refId, onModel, type);
            await invalidateCache('feed');
            return { reacted: true, type };
        }

        // Create new reaction
        await this.reactionRepository.createReaction(userId, refId, onModel, type);
        await this.incrementCounter(refId, onModel, type);
        await invalidateCache('feed');
        return { reacted: true, type };
    };

    private async incrementCounter(refId: string, onModel: ReactionTargetType, type: ReactionType) {
        if (onModel === 'Post') {
            await this.postRepository.incrementCounter(refId, 'reactionsCount', 1);
        } else {
            await this.commentRepository.incrementCounter(refId, 'reactionsCount', 1);
        }
    }

    private async decrementCounter(refId: string, onModel: ReactionTargetType, type: ReactionType) {
        if (onModel === 'Post') {
            await this.postRepository.decrementCounter(refId, 'reactionsCount', 1);
        } else {
            await this.commentRepository.decrementCounter(refId, 'reactionsCount', 1);
        }
    }

    getReactions = async (refId: string, onModel: ReactionTargetType) => {
        return this.reactionRepository.findByRef(refId, onModel);
    };

    getReactionCounts = async (refId: string, onModel: ReactionTargetType) => {
        return this.reactionRepository.getReactionCounts(refId, onModel);
    };
}
