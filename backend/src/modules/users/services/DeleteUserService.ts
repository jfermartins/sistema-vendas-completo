import AppError from '@shared/errors/AppError';
import { getCustomRepository } from 'typeorm';
import UsersRepository from '../typeorm/repositories/UsersRepository';
import RedisCache from '@shared/cache/RedisCache';

interface IRequest {
  id: string;
  currentUserId?: string;
}

class DeleteUserService {
  public async execute({ id, currentUserId }: IRequest): Promise<void> {
    const usersRepository = getCustomRepository(UsersRepository);

    if (currentUserId && currentUserId === id) {
      throw new AppError('You cannot delete your own account.', 400);
    }

    const user = await usersRepository.findById(id);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    await usersRepository.remove(user);

    // Se o seu projeto usar cache Redis na listagem de utilizadores, invalide aqui
    const redisCache = new RedisCache();
    await redisCache.invalidate('api-vendas-USER_LIST');
  }
}

export default DeleteUserService;