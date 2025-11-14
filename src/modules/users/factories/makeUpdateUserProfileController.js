import { repositories } from '../../shared/container/repositories.js';
import { UpdateUserProfileService } from '../services/UpdateUserProfileService.js';
import { UpdateUserProfileController } from '../controllers/UpdateUserProfileController.js';

export function makeUpdateUserProfileController() {
  const service = new UpdateUserProfileService(repositories.users);
  return new UpdateUserProfileController(service);
}
