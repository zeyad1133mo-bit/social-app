import { inject, injectable } from 'tsyringe';
import { NextFunction, Request, Response } from 'express';
import { CommentService } from '../services/comment.service';
import { TOKENS } from '../../../lib/di/tokens';

@injectable()
export class CommentController {
    constructor(
        @inject(TOKENS.CommentService) private readonly commentService: CommentService,
    ) {}

    createComment = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comment = await this.commentService.createComment(
                req.params.postId as string,
                req.user.sub,
                req.body.content
            );
            res.status(201).json({ success: true, data: comment });
        } catch (error) {
            next(error);
        }
    };

    getComments = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comments = await this.commentService.getComments(req.params.postId as string);
            res.json({ success: true, data: comments });
        } catch (error) {
            next(error);
        }
    };

    getCommentById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comment = await this.commentService.getCommentById(req.params.id as string);
            res.json({ success: true, data: comment });
        } catch (error) {
            next(error);
        }
    };

    updateComment = async (req: Request, res: Response, next: NextFunction) => {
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

    deleteComment = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const comment = await this.commentService.deleteComment(req.params.id as string, req.user.sub);
            res.json({ success: true, data: comment });
        } catch (error) {
            next(error);
        }
    };
}
