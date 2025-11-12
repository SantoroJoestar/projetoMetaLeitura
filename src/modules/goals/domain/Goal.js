import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const GoalType = Object.freeze({
  DAILY_MINUTES: 'daily_minutes',
  WEEKLY_PAGES: 'weekly_pages',
  YEARLY_BOOKS: 'yearly_books',
});

export const GoalStatus = Object.freeze({
  ACTIVE: 'active',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
});

export class Goal extends BaseEntity {
  constructor({
    id,
    userId,
    type,
    targetValue,
    progressValue = 0,
    startDate = new Date(),
    endDate,
    status = GoalStatus.ACTIVE,
    metadata = {},
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    this.#validate({ userId, type, targetValue, startDate, endDate, status });

    this.userId = userId;
    this.type = type;
    this.targetValue = targetValue;
    this.progressValue = progressValue;
    this.startDate = new Date(startDate);
    this.endDate = endDate ? new Date(endDate) : this.#inferEndDate(type, startDate);
    this.status = status;
    this.metadata = metadata;
  }

  #validate({ userId, type, targetValue, startDate, endDate, status }) {
    if (!userId) {
      throw new DomainError('Meta deve estar associada a um usuário.');
    }

    if (!Object.values(GoalType).includes(type)) {
      throw new DomainError('Tipo de meta inválido.');
    }

    if (!Number.isFinite(targetValue) || targetValue <= 0) {
      throw new DomainError('Meta deve ter um valor alvo positivo.');
    }

    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : null;

    if (Number.isNaN(start.getTime())) {
      throw new DomainError('Data de início da meta é inválida.');
    }

    if (end && end <= start) {
      throw new DomainError('Data final da meta deve ser posterior à inicial.');
    }

    if (!Object.values(GoalStatus).includes(status)) {
      throw new DomainError('Status da meta é inválido.');
    }
  }

  #inferEndDate(type, startDate) {
    const start = new Date(startDate);

    const increments = {
      [GoalType.DAILY_MINUTES]: { days: 1 },
      [GoalType.WEEKLY_PAGES]: { days: 7 },
      [GoalType.YEARLY_BOOKS]: { days: 365 },
    };

    const increment = increments[type];

    if (!increment) {
      return null;
    }

    const end = new Date(start);
    end.setDate(end.getDate() + increment.days);

    return end;
  }

  computeProgressPercentage() {
    return Math.min(100, Math.round((this.progressValue / this.targetValue) * 100));
  }

  registerProgress(value) {
    if (!Number.isFinite(value) || value < 0) {
      throw new DomainError('Valor de progresso inválido.');
    }

    this.progressValue += value;
    this.touch();

    if (this.progressValue >= this.targetValue) {
      this.status = GoalStatus.COMPLETED;
    }
  }

  expire() {
    this.status = GoalStatus.EXPIRED;
    this.touch();
  }
}


