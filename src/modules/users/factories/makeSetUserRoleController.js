import { repositories } from '../../shared/container/repositories.js';
import { SetUserRoleService } from '../services/SetUserRoleService.js';
import { SetUserRoleController } from '../controllers/SetUserRoleController.js';

export function makeSetUserRoleController() {
  const service = new SetUserRoleService(repositories.users);

  return new SetUserRoleController(service);
}


