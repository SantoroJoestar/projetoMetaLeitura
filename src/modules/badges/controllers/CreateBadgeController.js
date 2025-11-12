import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateBadgeController extends Controller {
  constructor(createBadgeService) {
    super();
    this.createBadgeService = createBadgeService;
  }

  async handle(req, res) {
    const { code, name, description, points, category, icon, criteria } = req.body;

    const badge = await this.createBadgeService.execute({
      code,
      name,
      description,
      points,
      category,
      icon,
      criteria,
    });

    return res.status(201).json(badge);
  }
}


