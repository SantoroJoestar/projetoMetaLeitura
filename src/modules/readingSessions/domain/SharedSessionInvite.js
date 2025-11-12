import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const SharedSessionInviteStatus = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  COMPLETED: 'completed',
});

export class SharedSessionInvite extends BaseEntity {
  constructor({
    id,
    creatorId,
    participantId,
    bookId,
    durationMinutes,
    scheduledAt = null,
    status = SharedSessionInviteStatus.PENDING,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!creatorId || !participantId) {
      throw new DomainError('Convite compartilhado deve possuir remetente e participante.');
    }

    if (creatorId === participantId) {
      throw new DomainError('Convite compartilhado não pode ser enviado para si mesmo.');
    }

    if (!bookId) {
      throw new DomainError('Convite compartilhado deve estar vinculado a um livro.');
    }

    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
      throw new DomainError('Duração da sessão compartilhada é inválida.');
    }

    if (!Object.values(SharedSessionInviteStatus).includes(status)) {
      throw new DomainError('Status da sessão compartilhada é inválido.');
    }

    this.creatorId = creatorId;
    this.participantId = participantId;
    this.bookId = bookId;
    this.durationMinutes = durationMinutes;
    this.scheduledAt = scheduledAt ? new Date(scheduledAt) : null;
    this.status = status;
  }

  accept() {
    this.status = SharedSessionInviteStatus.ACCEPTED;
    this.touch();
  }

  decline() {
    this.status = SharedSessionInviteStatus.DECLINED;
    this.touch();
  }

  complete() {
    this.status = SharedSessionInviteStatus.COMPLETED;
    this.touch();
  }
}


