import jwt from 'jsonwebtoken';
import { authConfig } from '../../config/auth.js';
import { AppError } from '../errors/AppError.js';

export function ensureAuthenticated(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError('Token de autenticação ausente.', { statusCode: 401 });
  }

  const [, token] = authHeader.split(' ');

  if (!token) {
    throw new AppError('Token de autenticação ausente.', { statusCode: 401 });
  }

  try {
    const decoded = jwt.verify(token, authConfig.jwt.secret);

    req.user = {
      id: decoded.sub,
      role: decoded.role ?? 'user',
    };

    return next();
  } catch (error) {
    console.error('[AuthError]', error);
    throw new AppError('Token inválido ou expirado.', { statusCode: 401 });
  }
}


