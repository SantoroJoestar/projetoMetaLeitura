import { Controller } from '../../../core/interfaces/Controller.js';

export class GetProfileController extends Controller {
  constructor(getProfileService) {
    super();
    this.getProfileService = getProfileService;
  }

  async handle(req, res) {
    const userId = req.user?.id;

    const profile = await this.getProfileService.execute(userId);

    return res.status(200).json(profile);
  }
}


