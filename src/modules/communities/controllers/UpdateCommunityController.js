import { Controller } from '../../../core/interfaces/Controller.js';

export class UpdateCommunityController extends Controller {
  constructor(updateCommunityService) {
    super();
    this.updateCommunityService = updateCommunityService;
  }

  async handle(req, res) {
    const { communityId } = req.params;
    const { name, description, coverUrl, visibility } = req.body;
    const requesterId = req.user.id;

    const community = await this.updateCommunityService.execute({
      communityId,
      requesterId,
      name,
      description,
      coverUrl,
      visibility,
    });

    return res.json(community);
  }
}


