import { Controller } from '../../../core/interfaces/Controller.js';

export class AuthenticateUserController extends Controller {
  constructor(authenticateUserService) {
    super();
    this.authenticateUserService = authenticateUserService;
  }

  async handle(req, res) {
    const { email, password } = req.body;

    const session = await this.authenticateUserService.execute({
      email,
      password,
    });

    return res.status(200).json(session);
  }
}


