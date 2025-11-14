import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const ReadingMood = Object.freeze({
  ENERGIZED: 'energizado',
  FOCUSED: 'focado',
  RELAXED: 'relaxado',
  TIRED: 'cansado',
  DISTRACTED: 'distraído',
});

export class ReadingSession extends BaseEntity {
  constructor({
    id,
    userId,
    bookId,
    durationMinutes,
    pagesRead,
    pageAfterSession,
    mood = ReadingMood.RELAXED,
    notes = '',
    startedAt,
    endedAt,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    this.#validate({
      userId,
      bookId,
      durationMinutes,
      pagesRead,
      pageAfterSession,
      mood,
      startedAt,
      endedAt,
    });

    this.userId = userId;
    this.bookId = bookId;
    this.durationMinutes = durationMinutes;
    this.pagesRead = pagesRead;
    this.pageAfterSession = Number.isFinite(pageAfterSession) ? pageAfterSession : null;
    this.mood = mood;
    this.notes = notes;
    this.startedAt = startedAt ? new Date(startedAt) : new Date();
    this.endedAt = endedAt ? new Date(endedAt) : this.#inferEndTime(durationMinutes, this.startedAt);
  }

  #validate({ userId, bookId, durationMinutes, pagesRead, pageAfterSession, mood, startedAt, endedAt }) {
    if (!userId) {
      throw new DomainError('Sessão de leitura deve estar vinculada a um usuário.');
    }

    if (!bookId) {
      throw new DomainError('Sessão de leitura deve estar vinculada a um livro.');
    }

    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
      throw new DomainError('Duração da sessão deve ser maior que zero.');
    }

    if (!Number.isFinite(pagesRead) || pagesRead < 0) {
      throw new DomainError('Quantidade de páginas lidas é inválida.');
    }

    if (pageAfterSession != null && (!Number.isFinite(pageAfterSession) || pageAfterSession < 0)) {
      throw new DomainError('Página final da sessão é inválida.');
    }

    if (!Object.values(ReadingMood).includes(mood)) {
      throw new DomainError('Humor informado é inválido.');
    }

    const start = startedAt ? new Date(startedAt) : new Date();
    const end = endedAt ? new Date(endedAt) : null;

    if (Number.isNaN(start.getTime())) {
      throw new DomainError('Data/hora de início é inválida.');
    }

    if (end && (Number.isNaN(end.getTime()) || end <= start)) {
      throw new DomainError('Data/hora de término é inválida.');
    }
  }

  #inferEndTime(durationMinutes, start) {
    const end = new Date(start);
    end.setMinutes(end.getMinutes() + durationMinutes);
    return end;
  }
}


