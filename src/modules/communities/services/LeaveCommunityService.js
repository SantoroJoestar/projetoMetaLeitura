import { AppError } from '../../../core/errors/AppError.js';
import { CommunityMemberRole } from '../domain/CommunityMember.js';

export class LeaveCommunityService {
  constructor(communitiesRepository, communityMembersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ userId, communityId }) {
    const community = await this.communitiesRepository.findById(communityId);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    const membership = await this.communityMembersRepository.findByCommunityAndUser(communityId, userId);

    if (!membership) {
      throw new AppError('Você não faz parte desta comunidade.', { statusCode: 404 });
    }

    if (membership.role === CommunityMemberRole.OWNER) {
      throw new AppError('O proprietário não pode sair da própria comunidade.', { statusCode: 403 });
    }

    await this.communityMembersRepository.deleteByCommunityAndUser(communityId, userId);

    return { communityId, userId };
  }
}

