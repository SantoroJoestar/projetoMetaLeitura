import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const ChatChannelType = Object.freeze({
  GENERAL: 'general',
  PRIVATE: 'private',
  COMMUNITY: 'community',
});

export class Message extends BaseEntity {
  constructor({
    id,
    senderId,
    channelType = ChatChannelType.GENERAL,
    recipientId = null,
    communityId = null,
    content,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!senderId) {
      throw new DomainError('Mensagem deve ter um remetente.');
    }

    if (!content || !content.trim()) {
      throw new DomainError('Mensagem não pode estar vazia.');
    }

    if (!Object.values(ChatChannelType).includes(channelType)) {
      throw new DomainError('Canal de mensagem inválido.');
    }

    if (channelType === ChatChannelType.PRIVATE && !recipientId) {
      throw new DomainError('Mensagens privadas precisam de destinatário.');
    }

    if (channelType === ChatChannelType.COMMUNITY && !communityId) {
      throw new DomainError('Mensagens de comunidade precisam de uma comunidade válida.');
    }

    this.senderId = senderId;
    this.channelType = channelType;
    this.recipientId = recipientId;
    this.communityId = communityId;
    this.content = content.trim();
  }
}


