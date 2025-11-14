import { Controller } from '../../../core/interfaces/Controller.js';

export class DeletePostController extends Controller {
  constructor(deletePostService) {
    super();
    this.deletePostService = deletePostService;
  }

  async handle(req, res) {
    const { postId } = req.params;
    const requesterId = req.user.id;

    await this.deletePostService.execute({ postId, requesterId });

    return res.status(204).send();
  }
}


