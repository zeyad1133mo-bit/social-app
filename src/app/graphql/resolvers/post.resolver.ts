// role >> resolve >> 3 positional args
// parent
// args >> combine {body,params,query}
// context >> metadata - headers
import container from '../../../lib/di/container';
import { TOKENS } from '../../../lib/di/tokens';
import { PostService } from '../../post/services/post.service';
import { graphQlAuthGuard } from '../../../lib/auth/authGuard';

const postService = container.resolve<PostService>(TOKENS.PostService);

export async function addPostResolver(_parent: any, args: any, context: any) {
    try {
        const payload = graphQlAuthGuard(context);
        const post = await postService.createPost(payload.sub as string, args.content, args.allowsComments);
        return { message: 'post created successfully.', success: true, data: post };
    } catch (error) {
        throw error;
    }
}
