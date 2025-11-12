import { Controller } from '../../../core/interfaces/Controller.js';

export class UnlockBadgeController extends Controller {
  constructor(unlockBadgeService) {
    super();
    this.unlockBadgeService = unlockBadgeService;
  }

  async handle(req, res) {
    const { code } = req.body;

    const result = await this.unlockBadgeService.execute({
      userId: req.user?.id,
      badgeCode: code,
    });

    return res.status(200).json(result);
  }
}

