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

    async findByIdAndUpdateStatus(requestId: string, status: 'accepted' | 'declined') {
        return Request.findByIdAndUpdate(requestId, { status }, { new: true });
    }
}
