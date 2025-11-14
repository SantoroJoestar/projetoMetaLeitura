export class ListDiscoverCommunitiesService {
  constructor(communitiesRepository, communityMembersRepository, communityInvitesRepository) {
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
    this.communityInvitesRepository = communityInvitesRepository;
  }

  async execute({ userId, search }) {
    let communities = [];

    if (search && search.trim()) {
      communities = await this.communitiesRepository.searchByName(search.trim());
    } else {
      communities = await this.communitiesRepository.findAll({ limit: 50 });
    }

    if (!userId) {
      return communities.filter((community) => community.visibility === 'public');
    }

    const memberships = await this.communityMembersRepository.findByUserId(userId);
    const ownedOrJoined = new Set(memberships.map((membership) => membership.communityId));
    const invites = await this.communityInvitesRepository.findPendingByInvitee(userId);
    const invitedCommunities = new Set(invites.map((invite) => invite.communityId));

    return communities
      .filter(
        (community) =>
          community.visibility === 'public' ||
          ownedOrJoined.has(community.id) ||
          invitedCommunities.has(community.id),
      )
      .map((community) => ({
      ...community,
      isMember: ownedOrJoined.has(community.id),
      invited: invitedCommunities.has(community.id),
    }));
  }
}


