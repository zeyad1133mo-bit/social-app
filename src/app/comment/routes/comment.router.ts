import { Router } from 'express';
import container from '../../../lib/di/container';
import { CommentController } from '../controllers/comment.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateBody } from '../../../lib/validation/middleware';
import { createCommentSchema, updateCommentSchema } from '../dto/comment.dto';
import { withCache } from '../../../lib/cache/withCache';

export const commentRouter = Router();

const commentController = container.resolve<CommentController>(TOKENS.CommentController);

commentRouter.post('/', authGuard, validateBody(createCommentSchema), commentController.create);
commentRouter.get('/post/:postId', authGuard, withCache(60), commentController.getByPost);
commentRouter.get('/:id/replies', authGuard, withCache(60), commentController.getReplies);
commentRouter.get('/:id', authGuard, withCache(300), commentController.getOne);
commentRouter.patch('/:id', authGuard, validateBody(updateCommentSchema), commentController.update);
commentRouter.delete('/:id', authGuard, commentController.remove);
