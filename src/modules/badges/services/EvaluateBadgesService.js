import { BadgeCriteriaType } from '../constants/criteriaTypes.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

function normalizeDate(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString().slice(0, 10);
}

export class EvaluateBadgesService {
  constructor({
    badgesRepository,
    readingSessionsRepository,
    booksRepository,
    goalsRepository,
    friendshipsRepository,
  }) {
    this.badgesRepository = badgesRepository;
    this.readingSessionsRepository = readingSessionsRepository;
    this.booksRepository = booksRepository;
    this.goalsRepository = goalsRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute(userId) {
    const [allBadges, unlockedBadges, sessions, books, goals, friends] = await Promise.all([
      this.badgesRepository.findAll(),
      this.badgesRepository.findUnlockedByUser(userId),
      this.readingSessionsRepository.findByUserId(userId),
      this.booksRepository.findByUserId(userId),
      this.goalsRepository.findByUserId(userId),
      this.friendshipsRepository.findFriendsByUserId(userId),
    ]);

    const unlockedCodes = new Set(unlockedBadges.map((badge) => badge.code));

    const metrics = this.#computeMetrics({
      sessions,
      books,
      goals,
      friends,
    });

    for (const badge of allBadges) {
      const criteria = badge.criteria ?? {};

      if (!criteria.type || unlockedCodes.has(badge.code)) {
        continue;
      }

      if (this.#isCriteriaMet(criteria, metrics)) {
        await this.badgesRepository.unlockBadgeForUser(userId, badge.id);
        unlockedCodes.add(badge.code);

        await this.createNotificationService.execute({
          userId,
          type: NotificationType.ACHIEVEMENT_UNLOCKED,
          title: 'Conquista desbloqueada!',
          message: `${badge.icon ?? '🏅'} ${badge.name}`,
          metadata: {
            badgeCode: badge.code,
          },
        });
      }
    }
  }

  #computeMetrics({ sessions, books, goals, friends }) {
    const totalPages = sessions.reduce((sum, session) => sum + (session.pagesRead ?? 0), 0);
    const totalMinutes = sessions.reduce((sum, session) => sum + (session.durationMinutes ?? 0), 0);
    const totalSessions = sessions.length;
    const booksCompleted = books.filter((book) => book.status === 'completed').length;
    const genresVariety = new Set(books.map((book) => (book.genre ?? '').toLowerCase()).filter(Boolean))
      .size;
    const friendsCount = friends.length;
    const goalsCompleted = goals.filter((goal) => goal.status === 'completed').length;
    const readingDays = new Set(
      sessions
        .map((session) => normalizeDate(session.startedAt ?? session.createdAt))
        .filter(Boolean),
    ).size;
    const moodVariety = new Set(sessions.map((session) => session.mood).filter(Boolean)).size;
    const longestSession = sessions.reduce(
      (max, session) => Math.max(max, session.durationMinutes ?? 0),
      0,
    );
    const booksAdded = books.length;

    return {
      [BadgeCriteriaType.TOTAL_PAGES]: totalPages,
      [BadgeCriteriaType.TOTAL_MINUTES]: totalMinutes,
      [BadgeCriteriaType.TOTAL_SESSIONS]: totalSessions,
      [BadgeCriteriaType.BOOKS_COMPLETED]: booksCompleted,
      [BadgeCriteriaType.GENRES_VARIETY]: genresVariety,
      [BadgeCriteriaType.FRIENDS_COUNT]: friendsCount,
      [BadgeCriteriaType.GOALS_COMPLETED]: goalsCompleted,
      [BadgeCriteriaType.READING_DAYS]: readingDays,
      [BadgeCriteriaType.MOOD_VARIETY]: moodVariety,
      [BadgeCriteriaType.LONGEST_SESSION]: longestSession,
      [BadgeCriteriaType.BOOKS_ADDED]: booksAdded,
    };
  }

  #isCriteriaMet(criteria, metrics) {
    const currentValue = metrics[criteria.type] ?? 0;
    return currentValue >= (criteria.threshold ?? Number.MAX_SAFE_INTEGER);
  }
}


