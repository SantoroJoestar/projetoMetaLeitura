export class ListFriendsService {
  constructor(friendshipsRepository, usersRepository) {
    this.friendshipsRepository = friendshipsRepository;
    this.usersRepository = usersRepository;
  }

  async execute(userId) {
    const friendships = await this.friendshipsRepository.findFriendsByUserId(userId);
    const friends = [];

    for (const friendship of friendships) {
      const friend = await this.usersRepository.findById(friendship.friendId);
      if (friend) {
        const sanitizedFriend = { ...friend };
        delete sanitizedFriend.passwordHash;
        friends.push(sanitizedFriend);
      }
    }

    return friends;
  }
}


