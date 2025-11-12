import { AppError } from '../../../core/errors/AppError.js';
import { Badge } from '../domain/Badge.js';

export class CreateBadgeService {
  constructor(badgesRepository) {
    this.badgesRepository = badgesRepository;
  }

  async execute({ code, name, description, points, category, icon, criteria }) {
    const existing = await this.badgesRepository.findByCode(code);

    if (existing) {
      throw new AppError('Badge já cadastrada.', { statusCode: 409 });
    }

    const badge = new Badge({
      code,
      name,
      description,
      points,
      category,
      icon,
      criteria,
    });

    return this.badgesRepository.create(badge);
  }
}


