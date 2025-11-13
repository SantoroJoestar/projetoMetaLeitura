import { Controller } from '../../../core/interfaces/Controller.js';

export class AddPostCommentController extends Controller {
  constructor(addPostCommentService) {
    super();
    this.addPostCommentService = addPostCommentService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { postId } = req.params;
    const { content, containsSpoiler } = req.body;

    const result = await this.addPostCommentService.execute({
      postId,
      userId,
      content,
      containsSpoiler,
    });

    return res.status(201).json(result);
  }
}


