import { repositories } from '../../shared/container/repositories.js';
import { ListMessagesService } from '../services/ListMessagesService.js';
import { ListMessagesController } from '../controllers/ListMessagesController.js';

export function makeListMessagesController() {
  const service = new ListMessagesService(
    repositories.messages,
    repositories.users,
    repositories.friendships,
    repositories.communities,
    repositories.communityMembers,
  );
  return new ListMessagesController(service);
}


