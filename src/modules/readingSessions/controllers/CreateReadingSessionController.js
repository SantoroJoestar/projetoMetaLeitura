import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateReadingSessionController extends Controller {
  constructor(createReadingSessionService) {
    super();
    this.createReadingSessionService = createReadingSessionService;
  }

  async handle(req, res) {
    const {
      bookId,
      durationMinutes,
      pagesRead,
      mood,
      notes,
      startedAt,
      endedAt,
      pageAfterSession,
    } = req.body;

    const { session, book, goalsUpdated } = await this.createReadingSessionService.execute({
      userId: req.user?.id,
      bookId,
      durationMinutes,
      pagesRead,
      mood,
      notes,
      startedAt,
      endedAt,
      pageAfterSession,
    });

    return res.status(201).json({ session, book, goalsUpdated });
  }
}


