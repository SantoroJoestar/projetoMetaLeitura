import { AppError } from '../../../core/errors/AppError.js';
import { CommunityMemberRole } from '../domain/CommunityMember.js';
import { UserRole } from '../../users/domain/User.js';

export class UpdateCommunityMemberRoleService {
  constructor(communitiesRepository, communityMembersRepository, usersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ communityId, memberId, requesterId, role }) {
    if (![CommunityMemberRole.MEMBER, CommunityMemberRole.ADMIN].includes(role)) {
      throw new AppError('Cargo informado é inválido.', { statusCode: 400 });
    }

    const [community, requester, membership] = await Promise.all([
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

    if (!membership) {
      throw new AppError('Membro informado não faz parte da comunidade.', { statusCode: 404 });
    }

    if (membership.role === CommunityMemberRole.OWNER) {
      throw new AppError('Não é possível alterar o cargo do fundador.', { statusCode: 400 });
    }

    const isGlobalAdmin = requester.role === UserRole.ADMIN;

    const requesterMembership = await this.communityMembersRepository.findByCommunityAndUser(
      communityId,
      requesterId,
    );

    const requesterRole = requesterMembership?.role ?? null;
    const isOwner = requesterRole === CommunityMemberRole.OWNER;

    if (!isGlobalAdmin && !isOwner) {
      throw new AppError('Apenas fundadores ou administradores gerais podem alterar cargos.', {
        statusCode: 403,
      });
    }

    if (membership.role === role) {
      return membership;
    }

    const updated = await this.communityMembersRepository.update(membership.id, { role });

    if (!updated) {
      throw new AppError('Não foi possível atualizar o cargo do membro.', { statusCode: 500 });
    }

    return updated;
  }
}


