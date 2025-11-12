import { AppError } from '../../../core/errors/AppError.js';
import { Post, PostVisibility } from '../domain/Post.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

export class CreatePostService {
  constructor(postsRepository, usersRepository, friendshipsRepository) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ userId, content, visibility }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const post = new Post({
      userId,
      content,
      visibility: visibility ?? PostVisibility.FRIENDS,
    });

    const created = await this.postsRepository.create(post);

    if (post.visibility === PostVisibility.FRIENDS) {
      const friendRelations = await this.friendshipsRepository.findFriendsByUserId(userId);
      const friendIds = friendRelations.map((relation) => relation.friendId);

      await Promise.all(
        friendIds.map((friendId) =>
          this.createNotificationService.execute({
            userId: friendId,
            type: NotificationType.POST_FROM_FRIEND,
            title: `${user.name} compartilhou uma resenha`,
            message: post.content.slice(0, 120),
            metadata: { authorId: userId, postId: created.id },
          }),
        ),
      );
    }

    return created;
  }
}


