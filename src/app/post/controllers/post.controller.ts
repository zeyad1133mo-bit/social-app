import { inject, injectable } from 'tsyringe';
import { NextFunction, Request, Response } from 'express';
import { PostService } from '../services/post.service';
import { TOKENS } from '../../../lib/di/tokens';

@injectable()
export class PostController {
    constructor(
        @inject(TOKENS.PostService) private readonly postService: PostService,
    ) {}

    createPost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const post = await this.postService.createPost(req.user.sub, req.body.content, req.body.allowedComments);
            res.status(201).json({ success: true, data: post });
        } catch (error) {
            next(error);
        }
    };

    getPosts = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
            const feed = await this.postService.getPosts(req.user.sub, page, limit);
            res.json({ success: true, data: feed });
        } catch (error) {
            next(error);
        }
    };

    getPostsByUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const posts = await this.postService.getPostsByUser(req.params.id as string);
            res.json({ success: true, data: posts });
        } catch (error) {
            next(error);
        }
    };

    getPostById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const post = await this.postService.getPostById(req.params.id as string);
            res.json({ success: true, data: post });
        } catch (error) {
            next(error);
        }
    };

    updatePost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const post = await this.postService.updatePost(
                req.params.id as string,
                req.user.sub,
                req.body
            );
            res.json({ success: true, data: post });
        } catch (error) {
            next(error);
        }
    };

    deletePost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const post = await this.postService.deletePost(req.params.id as string, req.user.sub);
            res.json({ success: true, data: post });
        } catch (error) {
            next(error);
        }
    };
}
