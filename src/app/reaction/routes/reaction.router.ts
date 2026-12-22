import { Router } from 'express';
import container from '../../../lib/di/container';
import { ReactionController } from '../controllers/reaction.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateBody } from '../../../lib/validation/middleware';
import { toggleReactionSchema } from '../validation/validation';

export const reactionRouter = Router();

const reactionController = container.resolve<ReactionController>(TOKENS.ReactionController);

reactionRouter.post('/', authGuard, validateBody(toggleReactionSchema), reactionController.toggleReaction);
reactionRouter.get('/:refId', authGuard, reactionController.getReactions);
reactionRouter.get('/:refId/counts', authGuard, reactionController.getReactionCounts);
