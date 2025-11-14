import { hash } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../core/errors/AppError.js';
import { User, UserRole } from '../../users/domain/User.js';
import { authConfig } from '../../../config/auth.js';

export class RegisterUserService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({ name, email, password, preferredGenres = [], readingPreferences = {} }) {
    const existing = await this.usersRepository.findByEmail(email);

    if (existing) {
      throw new AppError('E-mail já cadastrado.', { statusCode: 409 });
    }

    if (!password || password.length < 6) {
      throw new AppError('Senha deve possuir pelo menos 6 caracteres.', { statusCode: 400 });
    }

    const passwordHash = await hash(password, authConfig.password.saltRounds);

    const user = new User({
      name,
      email,
      passwordHash,
      preferredGenres,
      readingPreferences,
      role: UserRole.USER,
    });

    const createdUser = await this.usersRepository.create(user);

    const token = jwt.sign({ role: user.role }, authConfig.jwt.secret, {
      subject: createdUser.id,
      expiresIn: authConfig.jwt.expiresIn,
    });

    const userWithoutPassword = { ...createdUser };
    delete userWithoutPassword.passwordHash;

    return {
      user: userWithoutPassword,
      token,
    };
  }
}


