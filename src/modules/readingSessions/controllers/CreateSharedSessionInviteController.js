import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateSharedSessionInviteController extends Controller {
  constructor(createSharedSessionInviteService) {
    super();
    this.createSharedSessionInviteService = createSharedSessionInviteService;
  }

  async handle(req, res) {
    const creatorId = req.user?.id;
    const { participantId, bookId, durationMinutes, scheduledAt } = req.body;

    const invite = await this.createSharedSessionInviteService.execute({
      creatorId,
      participantId,
      bookId,
      durationMinutes: Number(durationMinutes),
      scheduledAt,
    });

    return res.status(201).json(invite);
  }
}


