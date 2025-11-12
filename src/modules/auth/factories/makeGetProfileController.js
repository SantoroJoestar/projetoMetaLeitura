import { repositories } from '../../shared/container/repositories.js';
import { GetProfileService } from '../services/GetProfileService.js';
import { GetProfileController } from '../controllers/GetProfileController.js';

export function makeGetProfileController() {
  const service = new GetProfileService(repositories.users);
  return new GetProfileController(service);
}


