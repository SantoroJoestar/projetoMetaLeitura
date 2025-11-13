import { Controller } from '../../../core/interfaces/Controller.js';

export class ListMessagesController extends Controller {
  constructor(listMessagesService) {
    super();
    this.listMessagesService = listMessagesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { channelType = 'general', friendId, communityId, limit } = req.query;

    const messages = await this.listMessagesService.execute({
      userId,
      channelType,
      friendId,
      communityId,
      limit: limit ? Number(limit) : undefined,
    });

    return res.status(200).json(messages);
  }
}


