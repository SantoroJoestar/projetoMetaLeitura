export class ListDiscoverCommunitiesService {
  constructor(communitiesRepository, communityMembersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ userId, search }) {
    let communities = [];

    if (search && search.trim()) {
      communities = await this.communitiesRepository.searchByName(search.trim());
    } else {
      communities = await this.communitiesRepository.findAll({ limit: 50 });
    }

    if (!userId) {
      return communities;
    }

    const memberships = await this.communityMembersRepository.findByUserId(userId);
    const ownedOrJoined = new Set(memberships.map((membership) => membership.communityId));

    return communities.map((community) => ({
      ...community,
      isMember: ownedOrJoined.has(community.id),
    }));
  }
}


