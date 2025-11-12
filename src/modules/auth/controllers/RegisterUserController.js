import { Controller } from '../../../core/interfaces/Controller.js';

export class RegisterUserController extends Controller {
  constructor(registerUserService) {
    super();
    this.registerUserService = registerUserService;
  }

  async handle(req, res) {
    const { name, email, password, preferredGenres, readingPreferences } = req.body;

    const session = await this.registerUserService.execute({
      name,
      email,
      password,
      preferredGenres,
      readingPreferences,
    });

    return res.status(201).json(session);
  }
}


