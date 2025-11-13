import { repositories } from '../../shared/container/repositories.js';
import { SendMessageService } from '../services/SendMessageService.js';
import { SendMessageController } from '../controllers/SendMessageController.js';

export function makeSendMessageController() {
  const service = new SendMessageService(
    repositories.messages,
    repositories.users,
    repositories.friendships,
    repositories.communities,
    repositories.communityMembers,
  );
  return new SendMessageController(service);
}


