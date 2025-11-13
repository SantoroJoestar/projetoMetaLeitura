export class ListCommunityMembersService {
  constructor(communityMembersRepository, communitiesRepository, usersRepository) {
    this.communityMembersRepository = communityMembersRepository;
    this.communitiesRepository = communitiesRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ communityId, requesterId }) {
    const [community, memberships] = await Promise.all([
      this.communitiesRepository.findById(communityId),
      this.communityMembersRepository.findByCommunityId(communityId),
    ]);

    if (!community) {
      return [];
    }

    const isOwner = community.ownerId === requesterId;
    const isMember = await this.communityMembersRepository.isMember(communityId, requesterId);

    if (!isOwner && !isMember) {
      return [];
    }

    const users = await Promise.all(
      memberships.map((membership) => this.usersRepository.findById(membership.userId)),
    );

    return memberships
      .map((membership, index) => {
        const user = users[index];
        if (!user) return null;
        return {
          id: membership.id,
          communityId: membership.communityId,
          userId: membership.userId,
          role: membership.role,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        };
      })
      .filter(Boolean);
  }
}


