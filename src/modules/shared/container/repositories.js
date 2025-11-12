import { MongoUsersRepository } from '../../users/repositories/mongo/MongoUsersRepository.js';
import { MongoBooksRepository } from '../../books/repositories/mongo/MongoBooksRepository.js';
import { MongoGoalsRepository } from '../../goals/repositories/mongo/MongoGoalsRepository.js';
import { MongoReadingSessionsRepository } from '../../readingSessions/repositories/mongo/MongoReadingSessionsRepository.js';
import { MongoBadgesRepository } from '../../badges/repositories/mongo/MongoBadgesRepository.js';
import { MongoFriendshipsRepository } from '../../friendships/repositories/mongo/MongoFriendshipsRepository.js';
import { MongoFriendRequestsRepository } from '../../friendships/repositories/mongo/MongoFriendRequestsRepository.js';

export const repositories = Object.freeze({
  users: new MongoUsersRepository(),
  books: new MongoBooksRepository(),
  goals: new MongoGoalsRepository(),
  readingSessions: new MongoReadingSessionsRepository(),
  badges: new MongoBadgesRepository(),
  friendships: new MongoFriendshipsRepository(),
  friendRequests: new MongoFriendRequestsRepository(),
});


