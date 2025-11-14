import { AppError } from '../../../core/errors/AppError.js';
import { CommunityMember } from '../domain/CommunityMember.js';
import { CommunityInvite, CommunityInviteStatus } from '../domain/CommunityInvite.js';

export class RespondCommunityInviteService {
  constructor(communityInvitesRepository, communitiesRepository, communityMembersRepository) {
    this.communityInvitesRepository = communityInvitesRepository;
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ inviteId, userId, action }) {
    const invite = await this.communityInvitesRepository.findById(inviteId);

    if (!invite) {
      throw new AppError('Convite não encontrado.', { statusCode: 404 });
    }

    if (invite.inviteeId !== userId) {
      throw new AppError('Você não tem permissão para responder este convite.', { statusCode: 403 });
    }

    const inviteEntity = new CommunityInvite(invite);

    if (inviteEntity.status !== CommunityInviteStatus.PENDING) {
      return inviteEntity;
    }

    if (action === 'decline') {
      inviteEntity.decline();
      return this.communityInvitesRepository.update(inviteId, inviteEntity);
    }

    if (action !== 'accept') {
      throw new AppError('Ação inválida para convite.', { statusCode: 400 });
    }

    const community = await this.communitiesRepository.findById(invite.communityId);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    const existingMembership = await this.communityMembersRepository.findByCommunityAndUser(
      invite.communityId,
      userId,
    );

    if (!existingMembership) {
      const membership = new CommunityMember({
        communityId: invite.communityId,
        userId,
      });
      await this.communityMembersRepository.create(membership);
    }

    inviteEntity.accept();
    return this.communityInvitesRepository.update(inviteId, inviteEntity);
  }
}
