import { AppError } from '../../../core/errors/AppError.js';
import { CommunityMember } from '../domain/CommunityMember.js';

export class JoinCommunityService {
  constructor(communitiesRepository, communityMembersRepository, usersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ userId, communityId, allowPrivate = false }) {
    const [community, user] = await Promise.all([
      this.communitiesRepository.findById(communityId),
      this.usersRepository.findById(userId),
    ]);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const existingMembership = await this.communityMembersRepository.findByCommunityAndUser(
      communityId,
      userId,
    );

    if (existingMembership) {
      return existingMembership;
    }

    if (community.visibility === 'private' && !allowPrivate) {
      throw new AppError('Convite necessário para ingressar nesta comunidade.', { statusCode: 403 });
    }

    const membership = new CommunityMember({
      communityId,
      userId,
    });

    await this.communityMembersRepository.create(membership);

    return membership;
  }
}

