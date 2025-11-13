import { Controller } from '../../../core/interfaces/Controller.js';

export class RemovePostCommentController extends Controller {
  constructor(removePostCommentService) {
    super();
    this.removePostCommentService = removePostCommentService;
  }

  async handle(req, res) {
    const requesterId = req.user?.id;
    const { postId, commentId } = req.params;

    const result = await this.removePostCommentService.execute({
      postId,
      commentId,
      requesterId,
    });

    return res.status(200).json(result);
  }
}


