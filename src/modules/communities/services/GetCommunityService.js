import { AppError } from '../../../core/errors/AppError.js';

export class GetCommunityService {
  constructor(communitiesRepository, communityMembersRepository, usersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ communityId, userId }) {
    const community = await this.communitiesRepository.findById(communityId);

    if (!community) {
      throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
    }

    const membership = await this.communityMembersRepository.findByCommunityAndUser(communityId, userId);

    if (!membership) {
      throw new AppError('Apenas membros podem visualizar a comunidade.', { statusCode: 403 });
    }

    const members = await this.communityMembersRepository.findByCommunityId(communityId);

    const userIds = members.map((member) => member.userId);
    const uniqueUserIds = [...new Set(userIds)];
    const users = await this.usersRepository.findManyByIds(uniqueUserIds);
    const usersById = new Map(users.map((user) => [user.id, user]));

    return {
      ...community,
      membership,
      members: members.map((member) => ({
        ...member,
        user: usersById.get(member.userId) ?? null,
      })),
    };
  }
}


