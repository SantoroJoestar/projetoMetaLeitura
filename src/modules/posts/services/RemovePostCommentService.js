import { AppError } from '../../../core/errors/AppError.js';
import { UserRole } from '../../users/domain/User.js';
import { CommunityMemberRole } from '../../communities/domain/CommunityMember.js';

export class RemovePostCommentService {
  constructor(postsRepository, usersRepository, communitiesRepository, communityMembersRepository) {
    this.postsRepository = postsRepository;
    this.usersRepository = usersRepository;
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ postId, commentId, requesterId }) {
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

    const comment = (post.comments ?? []).find((item) => item.id === commentId);

    if (!comment) {
      throw new AppError('Comentário não encontrado.', { statusCode: 404 });
    }

    const isAuthor = comment.userId === requesterId;
    const isPostOwner = post.userId === requesterId;
    let isCommunityAdmin = false;
    let isGlobalAdmin = requester.role === UserRole.ADMIN;

    if (post.communityId && !isGlobalAdmin) {
      const membership = await this.communityMembersRepository.findByCommunityAndUser(
        post.communityId,
        requesterId,
      );
      const allowedRoles = [CommunityMemberRole.OWNER, CommunityMemberRole.ADMIN];
      isCommunityAdmin = Boolean(membership && allowedRoles.includes(membership.role));
    }

    if (!isAuthor && !isPostOwner && !isCommunityAdmin && !isGlobalAdmin) {
      throw new AppError('Você não possui permissão para remover este comentário.', { statusCode: 403 });
    }

    const updated = await this.postsRepository.removeComment(postId, commentId);

    if (!updated) {
      throw new AppError('Não foi possível remover comentário.', { statusCode: 500 });
    }

    return {
      postId,
      commentId,
      commentsCount: updated.comments.length,
    };
  }
}


