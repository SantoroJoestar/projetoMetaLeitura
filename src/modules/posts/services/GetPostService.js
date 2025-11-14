import { AppError } from '../../../core/errors/AppError.js';
import { PostVisibility } from '../domain/Post.js';
import { CommunityVisibility } from '../../communities/domain/Community.js';
import { UserRole } from '../../users/domain/User.js';

export class GetPostService {
  constructor(
    postsRepository,
    usersRepository,
    communitiesRepository,
    communityMembersRepository,
    friendshipsRepository,
  ) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.friendshipsRepository = friendshipsRepository;
  }

  async execute({ postId, requesterId }) {
    const [post, requester] = await Promise.all([
      this.postsRepository.findById(postId),
      this.usersRepository.findById(requesterId),
    ]);

    if (!post) {
      throw new AppError('Post não encontrado.', { statusCode: 404 });
    }

    if (!requester) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    await this.#validateAccess({ post, requester });

    const author = await this.usersRepository.findById(post.userId);

    const commentAuthorIds = new Set((post.comments ?? []).map((comment) => comment.userId));
    const commentAuthors = await this.usersRepository.findManyByIds(Array.from(commentAuthorIds));
    const commentAuthorsMap = new Map(commentAuthors.map((user) => [user.id, user]));

    let repostOf = null;
    if (post.repostOfPostId) {
      const repost = await this.postsRepository.findById(post.repostOfPostId);
      if (repost) {
        const repostAuthor = await this.usersRepository.findById(repost.userId);
        repostOf = {
          id: repost.id,
          content: repost.content,
          author: repostAuthor
            ? {
                id: repostAuthor.id,
                name: repostAuthor.name,
                email: repostAuthor.email,
                avatarUrl: repostAuthor.avatarUrl ?? null,
              }
            : null,
          createdAt: repost.createdAt,
          containsSpoiler: repost.containsSpoiler,
          images: repost.images ?? [],
        };
      }
    }

    const likesCount = post.likes?.length ?? 0;
    const likedByCurrentUser = post.likes?.includes(requesterId) ?? false;

    return {
      ...post,
      author: author
        ? {
            id: author.id,
            name: author.name,
            email: author.email,
            avatarUrl: author.avatarUrl ?? null,
          }
        : null,
      likesCount,
      likedByCurrentUser,
      commentsCount: post.comments?.length ?? 0,
      comments: (post.comments ?? []).map((comment) => ({
        ...comment,
        author: commentAuthorsMap.get(comment.userId) ?? null,
      })),
      repostOf,
    };
  }

  async #validateAccess({ post, requester }) {
    if (post.communityId) {
      const community = await this.communitiesRepository.findById(post.communityId);

      if (!community) {
        throw new AppError('Comunidade vinculada ao post não foi encontrada.', { statusCode: 404 });
      }

      if (community.visibility === CommunityVisibility.PUBLIC) {
        return;
      }

      if (requester.role === UserRole.ADMIN) {
        return;
      }

      const isMember = await this.communityMembersRepository.isMember(post.communityId, requester.id);
      if (!isMember) {
        throw new AppError('Você não possui acesso a esta publicação.', { statusCode: 403 });
      }

      return;
    }

    if (post.visibility === PostVisibility.PUBLIC) {
      return;
    }

    if (post.userId === requester.id) {
      return;
    }

    if (requester.role === UserRole.ADMIN) {
      return;
    }

    const friendRelations = await this.friendshipsRepository.findFriendsByUserId(requester.id);
    const isFriend = friendRelations.some((friend) => friend.friendId === post.userId);

    if (!isFriend) {
      throw new AppError('Você não possui acesso a esta publicação.', { statusCode: 403 });
    }
  }
}


