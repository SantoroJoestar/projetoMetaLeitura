import { Controller } from '../../../core/interfaces/Controller.js';

export class CompleteSharedSessionController extends Controller {
  constructor(completeSharedSessionService) {
    super();
    this.completeSharedSessionService = completeSharedSessionService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { inviteId } = req.params;
    const { pagesRead, notes, mood } = req.body ?? {};

    const invite = await this.completeSharedSessionService.execute({
      inviteId,
      userId,
      pagesRead: pagesRead !== undefined ? Number(pagesRead) : 0,
      notes,
      mood,
    });

    return res.status(200).json(invite);
  }
}


