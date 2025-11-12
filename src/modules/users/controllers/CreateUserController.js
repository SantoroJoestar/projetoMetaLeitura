import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateUserController extends Controller {
  constructor(createUserService) {
    super();
    this.createUserService = createUserService;
  }

  async handle(req, res) {
    const { name, email, password, avatarUrl, preferredGenres, readingPreferences } = req.body;

    const user = await this.createUserService.execute({
      name,
      email,
      password,
      avatarUrl,
      preferredGenres,
      readingPreferences,
    });

    return res.status(201).json(user);
  }
}


