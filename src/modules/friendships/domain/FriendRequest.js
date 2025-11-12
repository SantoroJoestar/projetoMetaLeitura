import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const FriendRequestStatus = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
});

export class FriendRequest extends BaseEntity {
  constructor({ id, senderId, receiverId, status = FriendRequestStatus.PENDING, createdAt, updatedAt } = {}) {
    super({ id, createdAt, updatedAt });

    if (!senderId || !receiverId) {
      throw new DomainError('Convite de amizade deve conter remetente e destinatário válidos.');
    }

    if (senderId === receiverId) {
      throw new DomainError('Não é possível enviar convite para si mesmo.');
    }

    if (!Object.values(FriendRequestStatus).includes(status)) {
      throw new DomainError('Status de convite inválido.');
    }

    this.senderId = senderId;
    this.receiverId = receiverId;
    this.status = status;
  }

  accept() {
    this.status = FriendRequestStatus.ACCEPTED;
    this.touch();
  }

  decline() {
    this.status = FriendRequestStatus.DECLINED;
    this.touch();
  }
}


