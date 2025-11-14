import { Controller } from '../../../core/interfaces/Controller.js';

export class UpdateUserProfileController extends Controller {
  constructor(updateUserProfileService) {
    super();
    this.updateUserProfileService = updateUserProfileService;
  }

  async handle(req, res) {
    const { name, avatarUrl, preferredGenres, readingPreferences } = req.body ?? {};

    const user = await this.updateUserProfileService.execute({
      userId: req.user?.id,
      name,
      avatarUrl,
      preferredGenres,
      readingPreferences,
    });

    return res.status(200).json(user);
  }
}
