import { AppError } from './AppError.js';

export class DomainError extends AppError {
  constructor(message, details) {
    super(message, { statusCode: 422, details });
    this.name = 'DomainError';
  }
}


