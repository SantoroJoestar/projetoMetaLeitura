import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const BadgeCategory = Object.freeze({
  CONSISTENCY: 'consistência',
  VOLUME: 'volume',
  DIVERSITY: 'diversidade',
  COMMUNITY: 'comunidade',
});

export class Badge extends BaseEntity {
  constructor({
    id,
    code,
    name,
    description,
    points = 50,
    category = BadgeCategory.CONSISTENCY,
    icon = null,
    criteria = {},
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    this.#validate({ code, name, description, points, category });

    this.code = code;
    this.name = name;
    this.description = description;
    this.points = points;
    this.category = category;
    this.icon = icon;
    this.criteria = criteria;
  }

  #validate({ code, name, description, points, category }) {
    if (!code || !code.trim()) {
      throw new DomainError('Badge deve possuir um código identificador.');
    }

    if (!name || !name.trim()) {
      throw new DomainError('Badge deve possuir um nome.');
    }

    if (!description || !description.trim()) {
      throw new DomainError('Badge deve possuir uma descrição.');
    }

    if (!Number.isFinite(points) || points < 0) {
      throw new DomainError('Badge deve possuir pontuação não negativa.');
    }

    if (!Object.values(BadgeCategory).includes(category)) {
      throw new DomainError('Categoria da badge é inválida.');
    }
  }
}


