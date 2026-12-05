import { Router } from 'express';
import container from '../../../lib/di/container';
import { CommentController } from '../controllers/comment.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateBody } from '../../../lib/validation/middleware';
import { commentContentSchema } from '../validation/comment.schema';

export const commentRouter = Router();

const commentController = container.resolve<CommentController>(TOKENS.CommentController);

commentRouter.post('/:postId/comments', authGuard, validateBody(commentContentSchema), commentController.createComment);
commentRouter.get('/:postId/comments', authGuard, commentController.getComments);
commentRouter.get('/:id', authGuard, commentController.getCommentById);
commentRouter.patch('/:id', authGuard, validateBody(commentContentSchema), commentController.updateComment);
commentRouter.delete('/:id', authGuard, commentController.deleteComment);
