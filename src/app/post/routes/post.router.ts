import { Router } from 'express';
import container from '../../../lib/di/container';
import { PostController } from '../controllers/post.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { validateBody, validateQuery } from '../../../lib/validation/middleware';
import { paginationSchema, createPostSchema, updatePostSchema } from '../validation/validation';
import { withCache } from '../../../lib/cache/withCache';

export const postRouter = Router();

const postController = container.resolve<PostController>(TOKENS.PostController);

postRouter.get('/', authGuard, validateQuery(paginationSchema), postController.getPosts);
postRouter.post('/', authGuard, validateBody(createPostSchema), postController.createPost);
postRouter.get('/user/:id', authGuard, withCache(60), postController.getPostsByUser);
postRouter.get('/:id', authGuard, withCache(300), postController.getPostById);
postRouter.patch('/:id', authGuard, validateBody(updatePostSchema), postController.updatePost);
postRouter.delete('/:id', authGuard, postController.deletePost);
