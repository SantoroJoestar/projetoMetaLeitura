import { MongoUsersRepository } from '../../users/repositories/mongo/MongoUsersRepository.js';
import { MongoBooksRepository } from '../../books/repositories/mongo/MongoBooksRepository.js';
import { MongoGoalsRepository } from '../../goals/repositories/mongo/MongoGoalsRepository.js';
import { MongoReadingSessionsRepository } from '../../readingSessions/repositories/mongo/MongoReadingSessionsRepository.js';
import { MongoBadgesRepository } from '../../badges/repositories/mongo/MongoBadgesRepository.js';
import { MongoFriendshipsRepository } from '../../friendships/repositories/mongo/MongoFriendshipsRepository.js';
import { MongoFriendRequestsRepository } from '../../friendships/repositories/mongo/MongoFriendRequestsRepository.js';
import { MongoNotificationsRepository } from '../../notifications/repositories/mongo/MongoNotificationsRepository.js';
import { MongoSharedSessionInvitesRepository } from '../../readingSessions/repositories/mongo/MongoSharedSessionInvitesRepository.js';
import { MongoPostsRepository } from '../../posts/repositories/mongo/MongoPostsRepository.js';
import { MongoMessagesRepository } from '../../chat/repositories/mongo/MongoMessagesRepository.js';
import { MongoCommunitiesRepository } from '../../communities/repositories/mongo/MongoCommunitiesRepository.js';
import { MongoCommunityMembersRepository } from '../../communities/repositories/mongo/MongoCommunityMembersRepository.js';
import { MongoCommunityInvitesRepository } from '../../communities/repositories/mongo/MongoCommunityInvitesRepository.js';
import { MongoBookRatingsRepository } from '../../books/repositories/mongo/MongoBookRatingsRepository.js';

export const repositories = Object.freeze({
  users: new MongoUsersRepository(),
  books: new MongoBooksRepository(),
  goals: new MongoGoalsRepository(),
  readingSessions: new MongoReadingSessionsRepository(),
  badges: new MongoBadgesRepository(),
  friendships: new MongoFriendshipsRepository(),
  friendRequests: new MongoFriendRequestsRepository(),
  notifications: new MongoNotificationsRepository(),
  sharedSessionInvites: new MongoSharedSessionInvitesRepository(),
  posts: new MongoPostsRepository(),
  messages: new MongoMessagesRepository(),
  communities: new MongoCommunitiesRepository(),
  communityMembers: new MongoCommunityMembersRepository(),
  communityInvites: new MongoCommunityInvitesRepository(),
  bookRatings: new MongoBookRatingsRepository(),
});


