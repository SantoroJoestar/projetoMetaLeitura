import { AppError } from '../../../core/errors/AppError.js';
import { UserRole } from '../../users/domain/User.js';
import { CommunityMemberRole } from '../../communities/domain/CommunityMember.js';

export class DeletePostService {
  constructor(postsRepository, usersRepository, communityMembersRepository) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.communityMembersRepository = communityMembersRepository;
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

    const isAuthor = post.userId === requesterId;
    const isGlobalAdmin = requester.role === UserRole.ADMIN;
    let isCommunityAdmin = false;

    if (post.communityId && !isGlobalAdmin) {
      const membership = await this.communityMembersRepository.findByCommunityAndUser(
        post.communityId,
        requesterId,
      );
      const allowedRoles = [CommunityMemberRole.OWNER, CommunityMemberRole.ADMIN];
      isCommunityAdmin = Boolean(membership && allowedRoles.includes(membership.role));
    }

    if (!isAuthor && !isGlobalAdmin && !isCommunityAdmin) {
      throw new AppError('Você não possui permissão para remover esta publicação.', {
        statusCode: 403,
      });
    }

    const deleted = await this.postsRepository.delete(postId);

    if (!deleted) {
      throw new AppError('Não foi possível remover a publicação.', { statusCode: 500 });
    }

    return { deleted: true };
  }
}


