import { injectable } from 'tsyringe';
import { Comment } from '../models/comment.model';
import { IComment } from '../interface/comment.interface';
import { AbstractRepository } from '../../../lib/db/abstract.repository';

@injectable()
export class CommentRepository extends AbstractRepository<IComment> {
    constructor() {
        super(Comment);
    }

    async findById(commentId: string, withAuthor = false) {
        const query = Comment.findById(commentId);
        if (withAuthor) {
            return query.populate('userId', 'userName profilePicturePath');
        }
        return query;
    }

    async findByPostId(postId: string, page: number, limit: number) {
        const skip = (page - 1) * limit;
        const filter = { postId, parentId: null };
        const [comments, total] = await Promise.all([
            Comment.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('userId', 'userName profilePicturePath'),
            Comment.countDocuments(filter),
        ]);
        return { comments, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findReplies(parentId: string, page: number, limit: number) {
        const skip = (page - 1) * limit;
        const filter = { parentId };
        const [replies, total] = await Promise.all([
            Comment.find(filter)
                .sort({ createdAt: 1 })
                .skip(skip)
                .limit(limit)
                .populate('userId', 'userName profilePicturePath'),
            Comment.countDocuments(filter),
        ]);
        return { replies, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findDescendants(parentId: string) {
        return Comment.find({ parentId });
    }

    async getAllDescendantIds(parentId: string): Promise<string[]> {
        const allIds: string[] = [];
        let currentLevel = [parentId];
        while (currentLevel.length > 0) {
            const children = await Comment.find({ parentId: { $in: currentLevel } }).select('_id');
            currentLevel = children.map((c) => c._id.toString());
            allIds.push(...currentLevel);
        }
        return allIds;
    }

    async deleteManyByIds(ids: string[]) {
        const result = await Comment.deleteMany({ _id: { $in: ids } });
        return result.deletedCount ?? 0;
    }

    async updateById(commentId: string, content: string) {
        return Comment.findByIdAndUpdate(
            commentId,
            { content },
            { new: true, runValidators: true }
        );
    }

    async deleteById(commentId: string) {
        return Comment.findByIdAndDelete(commentId);
    }

    async incrementCounter(commentId: string, field: string, amount: number) {
        return Comment.findByIdAndUpdate(commentId, { $inc: { [field]: amount } });
    }

    async decrementCounter(commentId: string, field: string, amount: number) {
        return Comment.findByIdAndUpdate(commentId, { $inc: { [field]: -amount } });
    }
}
