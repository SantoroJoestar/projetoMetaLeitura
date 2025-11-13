export class ListUserCommunitiesService {
  constructor(communitiesRepository, communityMembersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute(userId) {
    const memberships = await this.communityMembersRepository.findByUserId(userId);
    const communityIds = memberships.map((membership) => membership.communityId);

    if (!communityIds.length) {
      return [];
    }

    const communities = await this.communitiesRepository.findManyByIds(communityIds);
    const membershipMap = new Map(memberships.map((membership) => [membership.communityId, membership]));

    return communities.map((community) => ({
      ...community,
      membership: membershipMap.get(community.id) ?? null,
    }));
  }
}

