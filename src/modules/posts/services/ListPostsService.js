import { AppError } from '../../../core/errors/AppError.js';
import { PostVisibility } from '../domain/Post.js';

export class ListPostsService {
  constructor(postsRepository, usersRepository, friendshipsRepository) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
  }

  async execute({ userId, scope = 'friends', limit = 50 }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (scope === 'public') {
      return this.postsRepository.findByVisibility(PostVisibility.PUBLIC, { limit });
    }

    if (scope === 'me') {
      return this.postsRepository.findByAuthors([userId], { limit });
    }

    // default: friends feed
    const friendRelations = await this.friendshipsRepository.findFriendsByUserId(userId);
    const friendIds = friendRelations.map((relation) => relation.friendId);
    const authorIds = new Set([userId, ...friendIds]);

    const posts = await this.postsRepository.findByAuthors(Array.from(authorIds), { limit });

    if (scope === 'friends') {
      return posts.filter(
        (post) => post.userId === userId || post.visibility === PostVisibility.PUBLIC || post.visibility === PostVisibility.FRIENDS,
      );
    }

    return posts;
  }
}


