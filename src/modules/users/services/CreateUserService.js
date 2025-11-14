import { hash } from 'bcryptjs';
import { AppError } from '../../../core/errors/AppError.js';
import { authConfig } from '../../../config/auth.js';
import { User, UserRole } from '../domain/User.js';

export class CreateUserService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({ name, email, password, avatarUrl, preferredGenres, readingPreferences, role }) {
    const existing = await this.usersRepository.findByEmail(email);

    if (existing) {
      throw new AppError('E-mail já cadastrado.', { statusCode: 409 });
    }

    if (!password) {
      throw new AppError('Senha é obrigatória.', { statusCode: 400 });
    }

    const passwordHash = await hash(password, authConfig.password.saltRounds);

    const user = new User({
      name,
      email,
      passwordHash,
      avatarUrl,
      preferredGenres,
      readingPreferences,
      role: role ?? UserRole.USER,
    });

    const created = await this.usersRepository.create(user);

    const userWithoutPassword = { ...created };
    delete userWithoutPassword.passwordHash;

    return userWithoutPassword;
  }
}

