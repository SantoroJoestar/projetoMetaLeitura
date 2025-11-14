import { AppError } from '../../../core/errors/AppError.js';
import { PostVisibility } from '../domain/Post.js';
import { CommunityVisibility } from '../../communities/domain/Community.js';

export class ListPostsService {
  constructor(
    postsRepository,
    usersRepository,
    friendshipsRepository,
    communitiesRepository,
    communityMembersRepository,
  ) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ userId, scope = 'friends', limit = 50, communityId }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    let posts = [];

    switch (scope) {
      case 'public':
        posts = await this.postsRepository.findByVisibility(PostVisibility.PUBLIC, { limit });
        break;
      case 'me':
        posts = await this.postsRepository.findByAuthors([userId], { limit });
        break;
      case 'community': {
        if (!communityId) {
          throw new AppError('Informe a comunidade desejada.', { statusCode: 400 });
        }

        const community = await this.communitiesRepository.findById(communityId);

        if (!community) {
          throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
        }

        const isMember = await this.communityMembersRepository.isMember(communityId, userId);
        const isPublicCommunity = community.visibility === CommunityVisibility.PUBLIC;

        if (!isMember && !isPublicCommunity) {
          throw new AppError('Apenas membros podem visualizar este conteúdo.', { statusCode: 403 });
        }

        posts = await this.postsRepository.findByCommunity(communityId, { limit });
        break;
      }
      case 'friends':
      default: {
        const friendRelations = await this.friendshipsRepository.findFriendsByUserId(userId);
        const friendIds = friendRelations.map((relation) => relation.friendId);
        const authorIds = new Set([userId, ...friendIds]);

        posts = await this.postsRepository.findByAuthors(Array.from(authorIds), { limit });

        const visibilityChecks = await Promise.all(
          posts.map(async (post) => {
            if (post.userId === userId) return post;
            if (post.communityId) {
              const member = await this.communityMembersRepository.isMember(post.communityId, userId);
              return member ? post : null;
            }
            if (
              post.visibility === PostVisibility.PUBLIC ||
              post.visibility === PostVisibility.FRIENDS
            ) {
              return post;
            }
            return null;
          }),
        );

        posts = visibilityChecks.filter(Boolean);
        break;
      }
    }

    if (!posts.length) {
      return [];
    }

    const authorIds = new Set(posts.map((post) => post.userId));
    const commentAuthorIds = new Set();
    const repostIds = new Set();

    posts.forEach((post) => {
      post.comments?.forEach((comment) => {
        commentAuthorIds.add(comment.userId);
      });

      if (post.repostOfPostId) {
        repostIds.add(post.repostOfPostId);
      }
    });

    const [authors, commentAuthors, reposts] = await Promise.all([
      this.usersRepository.findManyByIds(Array.from(authorIds)),
      this.usersRepository.findManyByIds(Array.from(commentAuthorIds)),
      repostIds.size ? Promise.all(Array.from(repostIds).map((id) => this.postsRepository.findById(id))) : [],
    ]);

    const usersMap = new Map([...authors, ...commentAuthors].map((user) => [user.id, user]));
    const repostMap = new Map((reposts ?? []).filter(Boolean).map((post) => [post.id, post]));

    return posts.map((post) => {
      const author = usersMap.get(post.userId) ?? null;
      const likedByCurrentUser = post.likes?.includes(userId) ?? false;
      const likesCount = post.likes?.length ?? 0;
      const comments = (post.comments ?? []).map((comment) => ({
        ...comment,
        author: usersMap.get(comment.userId) ?? null,
      }));

      let repostOf = null;
      if (post.repostOfPostId && repostMap.has(post.repostOfPostId)) {
        const repost = repostMap.get(post.repostOfPostId);
        repostOf = {
          id: repost.id,
          content: repost.content,
          author: usersMap.get(repost.userId) ?? null,
          createdAt: repost.createdAt,
          containsSpoiler: repost.containsSpoiler,
          images: repost.images ?? [],
        };
      }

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
        commentsCount: comments.length,
        likedByCurrentUser,
        comments,
        repostOf,
      };
    });
  }
}

