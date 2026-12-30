import AppError from '@shared/errors/AppError';
import { getCustomRepository } from 'typeorm';
import { hash } from 'bcryptjs';
import UsersRepository from '../typeorm/repositories/UsersRepository';
import User from '../typeorm/entities/User';
import RedisCache from '@shared/cache/RedisCache';

interface IRequest {
  id: string;
  name: string;
  email: string;
  password?: string;
}

class UpdateUserService {
  public async execute({
    id,
    name,
    email,
    password,
  }: IRequest): Promise<User> {
    const usersRepository = getCustomRepository(UsersRepository);

    const user = await usersRepository.findById(id);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const userWithSameEmail = await usersRepository.findByEmail(email);

    if (userWithSameEmail && userWithSameEmail.id !== id) {
      throw new AppError('There is already one user with this email.', 400);
    }

    user.name = name;
    user.email = email;

    if (password) {
      user.password = await hash(password, 8);
    }

    await usersRepository.save(user);

    const redisCache = new RedisCache();
    await redisCache.invalidate('api-vendas-USER_LIST');

    return user;
  }
}

export default UpdateUserService;