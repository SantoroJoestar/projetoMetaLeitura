import { AppError } from '../../../core/errors/AppError.js';
import { Community } from '../domain/Community.js';
import { CommunityMember, CommunityMemberRole } from '../domain/CommunityMember.js';

export class CreateCommunityService {
  constructor(communitiesRepository, communityMembersRepository, usersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ ownerId, name, description, coverUrl, visibility }) {
    const owner = await this.usersRepository.findById(ownerId);

    if (!owner) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const community = new Community({
      ownerId,
      name,
      description,
      coverUrl,
      visibility,
    });

    const created = await this.communitiesRepository.create(community);

    const membership = new CommunityMember({
      communityId: created.id,
      userId: ownerId,
      role: CommunityMemberRole.OWNER,
    });

    await this.communityMembersRepository.create(membership);

    return created;
  }
}

