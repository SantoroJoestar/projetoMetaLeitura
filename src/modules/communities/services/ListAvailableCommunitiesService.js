export class ListAvailableCommunitiesService {
  constructor(communitiesRepository, communityMembersRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ userId, search }) {
    const memberships = await this.communityMembersRepository.findByUserId(userId);
    const joinedCommunityIds = new Set(memberships.map((membership) => membership.communityId));

    const communities = search
      ? await this.communitiesRepository.searchByName(search)
      : await this.communitiesRepository.findAll();

    return communities.map((community) => ({
      ...community,
      isMember: joinedCommunityIds.has(community.id),
    }));
  }
}


