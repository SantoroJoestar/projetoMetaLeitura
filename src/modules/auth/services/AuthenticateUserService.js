import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../core/errors/AppError.js';
import { authConfig } from '../../../config/auth.js';

export class AuthenticateUserService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({ email, password }) {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      throw new AppError('Credenciais inválidas.', { statusCode: 401 });
    }

    const passwordMatches = await compare(password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError('Credenciais inválidas.', { statusCode: 401 });
    }

    const tokenPayload = {
      role: user.role,
    };

    const token = jwt.sign(tokenPayload, authConfig.jwt.secret, {
      subject: user.id,
      expiresIn: authConfig.jwt.expiresIn,
    });

    const userWithoutPassword = { ...user };
    delete userWithoutPassword.passwordHash;

    return {
      user: userWithoutPassword,
      token,
    };
  }
}


