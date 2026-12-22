import { Router } from 'express';
import container from '../../../lib/di/container';
import { UserController } from '../controllers/user.controller';
import { TOKENS } from '../../../lib/di/tokens';
import { authGuard } from '../../../lib/auth/authGuard';
import { multerUploadSingle } from '../../../lib/media/multer';
import { validateBody, validateQuery } from '../../../lib/validation/middleware';
import { updateProfileSchema, presignedUrlSchema, searchQuerySchema } from '../validation/validation';
import { withCache } from '../../../lib/cache/withCache';

export const userRouter = Router();

const userController = container.resolve<UserController>(TOKENS.UserController);

userRouter.get('/me', authGuard, userController.getProfile);
userRouter.patch('/me', authGuard, validateBody(updateProfileSchema), userController.updateProfile);
userRouter.delete('/me', authGuard, userController.deleteAccount);
userRouter.get('/suggestions', authGuard, withCache(300), userController.getSuggestions);
userRouter.get('/search', authGuard, validateQuery(searchQuerySchema), withCache(60), userController.searchUsers);
userRouter.post('/:id/follow', authGuard, userController.followUser);
userRouter.post('/:id/unfollow', authGuard, userController.unfollowUser);
userRouter.get('/:id/followers', authGuard, withCache(300), userController.getFollowers);
userRouter.get('/:id/following', authGuard, withCache(300), userController.getFollowing);

userRouter.post('/me/profile-picture', authGuard, multerUploadSingle('file'), userController.uploadProfilePicture);
userRouter.post('/profile-picture/presigned-url', authGuard, validateBody(presignedUrlSchema), userController.generatePresingerUrl);
userRouter.delete('/delete-profile-picture', authGuard, userController.deleteProfilePicture);

userRouter.get('/:id', authGuard, userController.getUserProfile);

userRouter.patch('/friend-request/:requestId/accept', authGuard, userController.acceptFriendRequest);
userRouter.patch('/friend-request/:requestId/decline', authGuard, userController.declineFriendRequest);





