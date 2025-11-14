import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateCommunityInviteController extends Controller {
  constructor(createCommunityInviteService) {
    super();
    this.createCommunityInviteService = createCommunityInviteService;
  }

  async handle(req, res) {
    const inviterId = req.user?.id;
    const { communityId } = req.params;
    const { inviteeId } = req.body;

    const invite = await this.createCommunityInviteService.execute({
      communityId,
      inviterId,
      inviteeId,
    });

    return res.status(201).json(invite);
  }
}
