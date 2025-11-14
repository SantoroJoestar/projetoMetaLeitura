import { Controller } from '../../../core/interfaces/Controller.js';

export class SetUserRoleController extends Controller {
  constructor(setUserRoleService) {
    super();
    this.setUserRoleService = setUserRoleService;
  }

  async handle(req, res) {
    const { userId } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    const user = await this.setUserRoleService.execute({
      requesterId,
      targetUserId: userId,
      role,
    });

    return res.json(user);
  }
}


