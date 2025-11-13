import { Controller } from '../../../core/interfaces/Controller.js';

export class TogglePostLikeController extends Controller {
  constructor(togglePostLikeService) {
    super();
    this.togglePostLikeService = togglePostLikeService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { postId } = req.params;

    const result = await this.togglePostLikeService.execute({
      postId,
      userId,
    });

    return res.status(200).json(result);
  }
}


