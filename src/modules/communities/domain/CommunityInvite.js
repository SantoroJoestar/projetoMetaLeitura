import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const CommunityInviteStatus = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
});

export class CommunityInvite extends BaseEntity {
  constructor({
    id,
    communityId,
    inviterId,
    inviteeId,
    status = CommunityInviteStatus.PENDING,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!communityId) {
      throw new DomainError('Convite deve referenciar uma comunidade.');
    }

    if (!inviterId) {
      throw new DomainError('Convite deve possuir um remetente.');
    }

    if (!inviteeId) {
      throw new DomainError('Convite deve possuir um destinatário.');
    }

    if (!Object.values(CommunityInviteStatus).includes(status)) {
      throw new DomainError('Status do convite é inválido.');
    }

    this.communityId = communityId;
    this.inviterId = inviterId;
    this.inviteeId = inviteeId;
    this.status = status;
  }

  accept() {
    if (this.status !== CommunityInviteStatus.PENDING) {
      throw new DomainError('Convite já foi respondido.');
    }
    this.status = CommunityInviteStatus.ACCEPTED;
    this.touch();
  }

  decline() {
    if (this.status !== CommunityInviteStatus.PENDING) {
      throw new DomainError('Convite já foi respondido.');
    }
    this.status = CommunityInviteStatus.DECLINED;
    this.touch();
  }
}
