import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateCommunityController extends Controller {
  constructor(createCommunityService) {
    super();
    this.createCommunityService = createCommunityService;
  }

  async handle(req, res) {
    const ownerId = req.user?.id;
    const { name, description, coverUrl, visibility } = req.body;

    const community = await this.createCommunityService.execute({
      ownerId,
      name,
      description,
      coverUrl,
      visibility,
    });

    return res.status(201).json(community);
  }
}

