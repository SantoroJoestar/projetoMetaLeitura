export class ListCommunityInvitesService {
  constructor(communityInvitesRepository, communitiesRepository) {
    this.communityInvitesRepository = communityInvitesRepository;
    this.communitiesRepository = communitiesRepository;
  }

  async execute({ userId }) {
    const invites = await this.communityInvitesRepository.findPendingByInvitee(userId);
    if (!invites.length) {
      return [];
    }

    const communities = await this.communitiesRepository.findManyByIds(
      invites.map((invite) => invite.communityId),
    );
    const communitiesById = new Map(communities.map((community) => [community.id, community]));

    return invites.map((invite) => ({
      ...invite,
      community: communitiesById.get(invite.communityId) ?? null,
    }));
  }
}
