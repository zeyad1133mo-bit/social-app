import { injectable } from 'tsyringe';
import { FriendList } from '../models/friend-list.model';
import { AbstractRepository } from '../../../lib/db/abstract.repository';
import { IFriendList } from '../interface/friend-list.interface';

@injectable()
export class FriendListRepository extends AbstractRepository<IFriendList> {
    constructor() {
        super(FriendList);
    }

    async findFriendship(userId: string, friendId: string) {
        return FriendList.findOne({ userId, friendId });
    }

    async findFriends(userId: string) {
        return FriendList.find({ userId }).select('friendId');
    }

    async removeFriendship(userId: string, friendId: string) {
        await FriendList.deleteOne({ userId, friendId });
        await FriendList.deleteOne({ userId: friendId, friendId: userId });
    }
}
