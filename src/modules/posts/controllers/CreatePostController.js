import { Controller } from '../../../core/interfaces/Controller.js';

export class CreatePostController extends Controller {
  constructor(createPostService) {
    super();
    this.createPostService = createPostService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const {
      content,
      visibility,
      communityId,
      bookId,
      images,
      rating,
      containsSpoiler,
      repostOfPostId,
    } = req.body;

    const post = await this.createPostService.execute({
      userId,
      content,
      visibility,
      communityId,
      bookId,
      images,
      rating,
      containsSpoiler,
      repostOfPostId,
    });

    return res.status(201).json(post);
  }
}


