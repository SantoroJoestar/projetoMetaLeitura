import { AppError } from './AppError.js';

export function errorHandler(err, _req, res, next) {
  void next;

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  console.error('[UnhandledError]', err);

  return res.status(500).json({
    message: 'Erro interno inesperado.',
  });
}


