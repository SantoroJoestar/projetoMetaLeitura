import { AppError } from '../../../core/errors/AppError.js';
import { Post, PostVisibility } from '../domain/Post.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

export class CreatePostService {
  constructor(
    postsRepository,
    usersRepository,
    friendshipsRepository,
    communitiesRepository,
    communityMembersRepository,
    booksRepository,
    bookRatingsRepository,
  ) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.booksRepository = booksRepository;
    this.bookRatingsRepository = bookRatingsRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({
    userId,
    content,
    visibility,
    communityId,
    bookId,
    images,
    rating,
    containsSpoiler,
    repostOfPostId,
  }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (communityId) {
      const community = await this.communitiesRepository.findById(communityId);

      if (!community) {
        throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
      }

      const isMember = await this.communityMembersRepository.isMember(communityId, userId);

      if (!isMember) {
        throw new AppError('Apenas membros podem publicar na comunidade.', { statusCode: 403 });
      }
    }

    let postRating = rating;

    if (bookId) {
      const book = await this.booksRepository.findById(bookId);

      if (!book || book.userId !== userId) {
        throw new AppError('Livro informado não foi encontrado na sua biblioteca.', { statusCode: 404 });
      }

      if (postRating === undefined || postRating === null) {
        const existingRating = await this.bookRatingsRepository.findByBookAndUser(bookId, userId);
        if (existingRating) {
          postRating = existingRating.rating;
        }
      }
    }

    let repostOf = null;

    if (repostOfPostId) {
      repostOf = await this.postsRepository.findById(repostOfPostId);

      if (!repostOf) {
        throw new AppError('Post original não encontrado para republicação.', { statusCode: 404 });
      }

      if (repostOf.communityId && communityId !== repostOf.communityId) {
        const isMember = await this.communityMembersRepository.isMember(repostOf.communityId, userId);

        if (!isMember) {
          throw new AppError('Você não pode republicar conteúdo de uma comunidade que não participa.', {
            statusCode: 403,
          });
        }
      }
    }

    const post = new Post({
      userId,
      content,
      visibility: communityId ? PostVisibility.FRIENDS : visibility ?? PostVisibility.FRIENDS,
      communityId: communityId ?? null,
      bookId: bookId ?? null,
      images,
      rating: postRating ?? null,
      containsSpoiler,
      repostOfPostId: repostOf?.id ?? null,
    });

    const created = await this.postsRepository.create(post);

    if (post.communityId) {
      const members = await this.communityMembersRepository.findByCommunityId(post.communityId);

      await Promise.all(
        members
          .filter((member) => member.userId !== userId)
          .map((member) =>
            this.createNotificationService.execute({
              userId: member.userId,
              type: NotificationType.COMMUNITY_NEW_POST,
              title: `${user.name} postou em ${post.communityId}`,
              message: post.content.slice(0, 120),
              metadata: { authorId: userId, postId: created.id, communityId: post.communityId },
            }),
          ),
      );
    } else if (post.visibility === PostVisibility.FRIENDS) {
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

