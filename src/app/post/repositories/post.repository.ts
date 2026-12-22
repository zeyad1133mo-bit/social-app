import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import { Post } from '../models/post.model';
import { IPost } from '../models/post.model';
import { AbstractRepository } from '../../../lib/db/abstract.repository';


@injectable()
export class PostRepository extends AbstractRepository<IPost> {

    constructor() {
        super(Post);
    }

    async findByUserId(userId: string) {
        return Post.find({ userId: userId }).sort({ createdAt: -1 });
    }

    async findById(postId: string) {
        return Post.findById(postId);
    }

    async updateById(postId: string, data: { content?: string; allowedComments?: boolean }) {
        return Post.findByIdAndUpdate(postId, {
            $set: data
        }, { new: true, runValidators: true })
    }
    
    async getAllPosts() {
        return Post.find().sort({ createdAt: -1 });
    }

    async findFeed(userIds: Types.ObjectId[], page: number, limit: number) {
        const skip = (page - 1) * limit;
        const filter = { userId: { $in: userIds } };
        const [posts, total] = await Promise.all([
            Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Post.countDocuments(filter),
        ]);
        return { posts, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async deleteById(postId: string) {
        return Post.findByIdAndDelete(postId);
    }

    async incrementCommentsCount(postId: string) {
        return this.incrementCounter(postId, 'commentsCount', 1);
    }

    async decrementCommentsCount(postId: string, amount = 1) {
        return this.incrementCounter(postId, 'commentsCount', -amount);
    }

    async decrementCounter(postId: string, field: string, amount: number) {
        return Post.findByIdAndUpdate(postId, { $inc: { [field]: -amount } });
    }

    async incrementCounter(postId: string, field: string, amount: number) {
        return Post.findByIdAndUpdate(postId, { $inc: { [field]: amount } });
    }


}
