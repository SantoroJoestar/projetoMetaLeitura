import { AppError } from '../../../core/errors/AppError.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';
import { NotificationType } from '../../notifications/domain/Notification.js';

export class TogglePostLikeService {
  constructor(postsRepository, usersRepository, communityMembersRepository) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ postId, userId }) {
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
        throw new AppError('Apenas membros podem interagir com posts da comunidade.', { statusCode: 403 });
      }
    }

    const updated = await this.postsRepository.toggleLike(postId, userId);

    if (!updated) {
      throw new AppError('Não foi possível atualizar curtidas do post.', { statusCode: 500 });
    }

    const likedByCurrentUser = updated.likes.includes(userId);

    if (likedByCurrentUser && post.userId !== userId) {
      await this.createNotificationService.execute({
        userId: post.userId,
        type: NotificationType.POST_LIKE,
        title: `${user.name} curtiu sua publicação`,
        message: post.content.slice(0, 120),
        metadata: { postId, likerId: userId },
      });
    }

    return {
      postId,
      liked: likedByCurrentUser,
      likesCount: updated.likes.length,
    };
  }
}


