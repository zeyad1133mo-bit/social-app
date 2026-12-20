import { injectable } from 'tsyringe';
import { BlockList } from '../models/block-list.model';
import { AbstractRepository } from '../../../lib/db/abstract.repository';
import { IBlockList } from '../interface/block-list.interface';

@injectable()
export class BlockListRepository extends AbstractRepository<IBlockList> {
    constructor() {
        super(BlockList);
    }

    async findBlock(userId: string, blockedUser: string) {
        return BlockList.findOne({ userId, blockedUser });
    }

    async findBlockedUsers(userId: string) {
        return BlockList.find({ userId }).select('blockedUser');
    }

    async removeBlock(userId: string, blockedUser: string) {
        return BlockList.deleteOne({ userId, blockedUser });
    }
}
