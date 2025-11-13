import { AppError } from '../../../core/errors/AppError.js';
import { createId } from '../../../core/utils/idGenerator.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';
import { NotificationType } from '../../notifications/domain/Notification.js';

export class AddPostCommentService {
  constructor(postsRepository, usersRepository, communityMembersRepository) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ postId, userId, content, containsSpoiler = false }) {
    if (!content || !content.trim()) {
      throw new AppError('Comentário não pode ser vazio.', { statusCode: 400 });
    }

    const [post, user] = await Promise.all([
      this.postsRepository.findById(postId),
      this.usersRepository.findById(userId),
    ]);

    if (!post) {
      throw new AppError('Post não encontrado.', { statusCode: 404 });
    }

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (post.communityId) {
      const isMember = await this.communityMembersRepository.isMember(post.communityId, userId);

      if (!isMember) {
        throw new AppError('Apenas membros podem comentar posts da comunidade.', { statusCode: 403 });
      }
    }

    const comment = {
      id: createId(),
      userId,
      content: content.trim(),
      containsSpoiler: Boolean(containsSpoiler),
      createdAt: new Date(),
    };

    const updated = await this.postsRepository.addComment(postId, comment);

    if (!updated) {
      throw new AppError('Não foi possível adicionar comentário.', { statusCode: 500 });
    }

    if (post.userId !== userId) {
      await this.createNotificationService.execute({
        userId: post.userId,
        type: NotificationType.POST_COMMENT,
        title: `${user.name} comentou na sua publicação`,
        message: content.slice(0, 120),
        metadata: { postId, commenterId: userId, commentId: comment.id },
      });
    }

    return {
      postId,
      comment,
      commentsCount: updated.comments.length,
    };
  }
}


