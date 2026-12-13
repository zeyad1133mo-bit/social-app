import { injectable } from 'tsyringe';
import {User} from '../../user/models/user.model';
import {IUser} from '../../user/interface/user.nterface';
import {AbstractRepository} from '../../../lib/db/abstract.repository';

@injectable()
export class AuthRepository extends AbstractRepository<IUser> {
    constructor() {
        super(User);
    }

    async findByEmail(email: string){
        // password is select:false on the model, login needs it explicitly
        return User.findOne({ email }).select('+password');
    }

    async checkUserExistByEmail(email: string){
        return this.getOne({ email });
    }

    async updateUserByEmail(email: string, data: Partial<IUser>){
        return this.update({ email }, data, {});
    }

    async createUser(data: IUser){
        return this.create(data);
    }

    async addFcmToken(userId: string, token: string){
        return User.findByIdAndUpdate(
            userId,
            { $addToSet: { fcmToken: token } },
            { new: true },
        );
    }

    async removeFcmToken(userId: string, token: string){
        return User.findByIdAndUpdate(
            userId,
            { $pull: { fcmToken: token } },
            { new: true },
        );
    }
}
