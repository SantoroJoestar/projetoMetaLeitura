import { AppError } from '../../../core/errors/AppError.js';
import { CommunityMemberRole } from '../domain/CommunityMember.js';
import { UserRole } from '../../users/domain/User.js';

export class RemoveCommunityMemberService {
  constructor(communitiesRepository, communityMembersRepository, usersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ communityId, memberId, requesterId }) {
    const [community, requester, targetMembership] = await Promise.all([
      this.communitiesRepository.findById(communityId),
      this.usersRepository.findById(requesterId),
      this.communityMembersRepository.findByCommunityAndUser(communityId, memberId),
    ]);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    if (!requester) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (!targetMembership) {
      throw new AppError('Membro informado não faz parte da comunidade.', { statusCode: 404 });
    }

    if (targetMembership.userId === community.ownerId) {
      throw new AppError('Não é possível remover o fundador da comunidade.', { statusCode: 400 });
    }

    const isGlobalAdmin = requester.role === UserRole.ADMIN;

    const requesterMembership = await this.communityMembersRepository.findByCommunityAndUser(
      communityId,
      requesterId,
    );

    const requesterRole = requesterMembership?.role ?? null;
    const isOwner = requesterRole === CommunityMemberRole.OWNER;
    const isCommunityAdmin = requesterRole === CommunityMemberRole.ADMIN;

    if (!isGlobalAdmin && !isOwner && !isCommunityAdmin) {
      throw new AppError('Você não possui permissão para gerenciar membros desta comunidade.', {
        statusCode: 403,
      });
    }

    if (isCommunityAdmin && targetMembership.role !== CommunityMemberRole.MEMBER) {
      throw new AppError('Apenas o fundador pode gerenciar outros administradores.', { statusCode: 403 });
    }

    const deleted = await this.communityMembersRepository.deleteByCommunityAndUser(communityId, memberId);

    if (!deleted) {
      throw new AppError('Não foi possível remover o membro.', { statusCode: 500 });
    }

    return { removedUserId: memberId };
  }
}


