import container from '../../../lib/di/container';
import { UserRepository } from '../../user/repositories/user.repository';
import { TOKENS } from '../../../lib/di/tokens';
import { userNotExist } from '../../user/error';

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
export const userResolver = async function (parent: any, args: { id: string }) {
    const userId = args.id;
    const user = await userRepository.findById(userId);
    if (!user) throw userNotExist;
    return user;
}
