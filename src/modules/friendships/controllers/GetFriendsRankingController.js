import { Controller } from '../../../core/interfaces/Controller.js';

export class GetFriendsRankingController extends Controller {
  constructor(getFriendsRankingService) {
    super();
    this.getFriendsRankingService = getFriendsRankingService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const ranking = await this.getFriendsRankingService.execute(userId);
    return res.status(200).json(ranking);
  }
}


