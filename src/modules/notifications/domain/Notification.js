import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const NotificationType = Object.freeze({
  FRIEND_REQUEST: 'friend_request',
  FRIEND_REQUEST_ACCEPTED: 'friend_request_accepted',
  FRIEND_REQUEST_DECLINED: 'friend_request_declined',
  BADGE_UNLOCKED: 'badge_unlocked',
  BOOK_ADDED: 'book_added',
  READING_REMINDER: 'reading_reminder',
  SHARED_SESSION_INVITE: 'shared_session_invite',
  SHARED_SESSION_ACCEPTED: 'shared_session_accepted',
  SHARED_SESSION_DECLINED: 'shared_session_declined',
  SHARED_SESSION_COMPLETED: 'shared_session_completed',
  POST_FROM_FRIEND: 'post_from_friend',
  COMMUNITY_NEW_POST: 'community_new_post',
  POST_COMMENT: 'post_comment',
  POST_LIKE: 'post_like',
  GENERAL: 'general',
});

export class Notification extends BaseEntity {
  constructor({
    id,
    userId,
    type = NotificationType.GENERAL,
    title,
    message,
    metadata = {},
    readAt = null,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!userId) {
      throw new DomainError('Notificação deve estar associada a um usuário.');
    }

    if (!Object.values(NotificationType).includes(type)) {
      throw new DomainError('Tipo de notificação inválido.');
    }

    if (!title || !title.trim()) {
      throw new DomainError('Notificação deve possuir um título.');
    }

    if (!message || !message.trim()) {
      throw new DomainError('Notificação deve possuir uma mensagem.');
    }

    this.userId = userId;
    this.type = type;
    this.title = title.trim();
    this.message = message.trim();
    this.metadata = metadata;
    this.readAt = readAt ? new Date(readAt) : null;
  }

  markAsRead() {
    this.readAt = new Date();
    this.touch();
  }

  markAsUnread() {
    this.readAt = null;
    this.touch();
  }

  isRead() {
    return Boolean(this.readAt);
  }
}


