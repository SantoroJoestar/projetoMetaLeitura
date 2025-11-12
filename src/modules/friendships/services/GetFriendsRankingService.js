import { AppError } from '../../../core/errors/AppError.js';

export class GetFriendsRankingService {
  constructor(friendshipsRepository, usersRepository, readingSessionsRepository) {
    this.friendshipsRepository = friendshipsRepository;
    this.usersRepository = usersRepository;
    this.readingSessionsRepository = readingSessionsRepository;
  }

  async execute(userId) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const friendRelations = await this.friendshipsRepository.findFriendsByUserId(userId);
    const participantIds = [userId, ...friendRelations.map((relation) => relation.friendId)];

    const ranking = [];

    for (const participantId of participantIds) {
      const participant = await this.usersRepository.findById(participantId);
      if (!participant) {
        continue;
      }

      const sessions = await this.readingSessionsRepository.findByUserId(participantId);
      const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
      const totalPages = sessions.reduce((sum, session) => sum + session.pagesRead, 0);

      ranking.push({
        userId: participant.id,
        name: participant.name,
        totalMinutes,
        totalPages,
      });
    }

    ranking.sort((a, b) => {
      if (b.totalPages === a.totalPages) {
        return b.totalMinutes - a.totalMinutes;
      }
      return b.totalPages - a.totalPages;
    });

    return ranking;
  }
}


