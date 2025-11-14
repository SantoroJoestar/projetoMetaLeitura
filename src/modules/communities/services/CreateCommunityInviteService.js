import { AppError } from '../../../core/errors/AppError.js';
import { CommunityMemberRole } from '../domain/CommunityMember.js';
import { CommunityInvite, CommunityInviteStatus } from '../domain/CommunityInvite.js';

export class CreateCommunityInviteService {
  constructor(
    communitiesRepository,
    communityMembersRepository,
    communityInvitesRepository,
    usersRepository,
  ) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.communityInvitesRepository = communityInvitesRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ communityId, inviterId, inviteeId }) {
    const [community, inviterMembership, invitee, existingMember, existingInvite] = await Promise.all([
      this.communitiesRepository.findById(communityId),
      this.communityMembersRepository.findByCommunityAndUser(communityId, inviterId),
      this.usersRepository.findById(inviteeId),
      this.communityMembersRepository.findByCommunityAndUser(communityId, inviteeId),
      this.communityInvitesRepository.findByCommunityAndInvitee(communityId, inviteeId),
    ]);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    const inviterRole = inviterMembership?.role;
    const allowedRoles = [CommunityMemberRole.OWNER, CommunityMemberRole.ADMIN];

    if (!inviterMembership || !allowedRoles.includes(inviterRole)) {
      throw new AppError('Apenas administradores da comunidade podem convidar novos membros.', {
        statusCode: 403,
      });
    }

    if (!invitee) {
      throw new AppError('Usuário convidado não encontrado.', { statusCode: 404 });
    }

    if (existingMember) {
      throw new AppError('Este usuário já faz parte da comunidade.', { statusCode: 409 });
    }

    if (existingInvite && existingInvite.status === CommunityInviteStatus.PENDING) {
      return existingInvite;
    }

    const invite = new CommunityInvite({
      communityId,
      inviterId,
      inviteeId,
    });

    const created = await this.communityInvitesRepository.create(invite);
    return created;
  }
}
