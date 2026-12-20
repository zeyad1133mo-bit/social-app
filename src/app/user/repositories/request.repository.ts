import { injectable } from 'tsyringe';
import { Request } from '../models/request.model';
import { AbstractRepository } from '../../../lib/db/abstract.repository';
import { IRequest } from '../interface/request.interface';

@injectable()
export class RequestRepository extends AbstractRepository<IRequest> {
    constructor() {
        super(Request);
    }

    async findPendingBySenderAndReceiver(senderId: string, receiverId: string) {
        return Request.findOne({ senderId, receiverId, status: 'pending' });
    }

    async findPendingByReceiver(receiverId: string) {
        return Request.find({ receiverId, status: 'pending' }).populate(
            'senderId',
            'userName profilePicturePath'
        );
    }

    async findById(requestId: string) {
        return Request.findById(requestId);
    }

    async findByIdAndUpdateStatus(requestId: string, status: 'accepted' | 'declined') {
        return Request.findByIdAndUpdate(requestId, { status }, { new: true });
    }

    async deleteManyBySenderReceiver(userId1: string, userId2: string) {
        await Request.deleteMany({
            $or: [
                { senderId: userId1, receiverId: userId2 },
                { senderId: userId2, receiverId: userId1 },
            ],
        });
    }
}
