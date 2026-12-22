import { inject, injectable } from 'tsyringe';
import { NextFunction, Request, Response } from 'express';
import { ReactionService } from '../services/reaction.service';
import { TOKENS } from '../../../lib/di/tokens';

@injectable()
export class ReactionController {
    constructor(
        @inject(TOKENS.ReactionService) private readonly reactionService: ReactionService,
    ) {}

    toggleReaction = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { refId, onModel, type } = req.body;
            const result = await this.reactionService.toggleReaction(req.user.sub, refId, onModel, type);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };

    getReactions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { refId, onModel } = req.query;
            const reactions = await this.reactionService.getReactions(refId as string, onModel as 'Post' | 'Comment');
            res.json({ success: true, data: reactions });
        } catch (error) {
            next(error);
        }
    };

    getReactionCounts = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { refId, onModel } = req.query;
            const counts = await this.reactionService.getReactionCounts(refId as string, onModel as 'Post' | 'Comment');
            res.json({ success: true, data: counts });
        } catch (error) {
            next(error);
        }
    };
}
