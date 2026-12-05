import { Router } from 'express';
import container from '../../../lib/di/container';
import { PostController } from '../controllers/post.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateBody, validateQuery } from '../../../lib/validation/middleware';
import { paginationSchema } from '../../../lib/validation/pagination.schema';
import { postContentSchema } from '../validation/post.schema';

export const postRouter = Router();

const postController = container.resolve<PostController>(TOKENS.PostController);

postRouter.get('/', authGuard, validateQuery(paginationSchema), postController.getPosts);
postRouter.post('/', authGuard, validateBody(postContentSchema), postController.createPost);
postRouter.get('/user/:id', authGuard, postController.getPostsByUser);
postRouter.get('/:id', authGuard, postController.getPostById);
postRouter.patch('/:id', authGuard, validateBody(postContentSchema), postController.updatePost);
postRouter.delete('/:id', authGuard, postController.deletePost);
