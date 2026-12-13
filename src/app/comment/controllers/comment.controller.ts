import { inject, injectable } from 'tsyringe';
import { NextFunction, Request, Response } from 'express';
import { CommentService } from '../services/comment.service';
import { TOKENS } from '../../../lib/di/tokens';

@injectable()
export class CommentController {
    constructor(
        @inject(TOKENS.CommentService) private readonly commentService: CommentService,
    ) {}

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comment = await this.commentService.createComment(
                req.body.postId as string,
                req.user.sub,
                req.body.content,
                req.body.parentId
            );
            res.status(201).json({ success: true, data: comment });
        } catch (error) {
            next(error);
        }
    };

    getByPost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
            const result = await this.commentService.getPostComments(req.params.postId as string, page, limit);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };

    getReplies = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
            const result = await this.commentService.getReplies(req.params.id as string, page, limit);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };

    getOne = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comment = await this.commentService.getCommentById(req.params.id as string);
            res.json({ success: true, data: comment });
        } catch (error) {
            next(error);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comment = await this.commentService.updateComment(
                req.params.id as string,
                req.user.sub,
                req.body.content
            );
            res.json({ success: true, data: comment });
        } catch (error) {
            next(error);
        }
    };

    remove = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.commentService.deleteComment(req.params.id as string, req.user.sub);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    };
}
