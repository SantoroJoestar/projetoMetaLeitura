import { Controller } from '../../../core/interfaces/Controller.js';

export class SendMessageController extends Controller {
  constructor(sendMessageService) {
    super();
    this.sendMessageService = sendMessageService;
  }

  async handle(req, res) {
    const senderId = req.user?.id;
    const { channelType = 'general', recipientId, content } = req.body;

    const message = await this.sendMessageService.execute({
      senderId,
      channelType,
      recipientId,
      content,
    });

    return res.status(201).json(message);
  }
}


