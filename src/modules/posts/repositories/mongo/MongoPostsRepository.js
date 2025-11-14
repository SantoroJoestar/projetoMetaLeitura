import mongoose from 'mongoose';
import { PostsRepository } from '../PostsRepository.js';

const commentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    userId: { type: String, required: true },
    content: { type: String, required: true },
    containsSpoiler: { type: Boolean, default: false },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const postSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    content: { type: String, required: true },
    visibility: { type: String, enum: ['friends', 'public'], default: 'friends' },
    communityId: { type: String, default: null, index: true },
    bookId: { type: String, default: null, index: true },
    images: { type: [String], default: [] },
    rating: { type: Number, min: 0, max: 5, default: null },
    containsSpoiler: { type: Boolean, default: false },
    repostOfPostId: { type: String, default: null, index: true },
    likes: { type: [String], default: [] },
    comments: { type: [commentSchema], default: [] },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

postSchema.index({ visibility: 1, createdAt: -1 });
postSchema.index({ communityId: 1, createdAt: -1 });

const PostModel = mongoose.model('Post', postSchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoPostsRepository extends PostsRepository {
  async create(post) {
    const created = await PostModel.create({
      _id: post.id,
      userId: post.userId,
      content: post.content,
      visibility: post.visibility,
      communityId: post.communityId,
      bookId: post.bookId,
      images: post.images,
      rating: post.rating,
      containsSpoiler: post.containsSpoiler,
      repostOfPostId: post.repostOfPostId,
      likes: post.likes,
      comments: post.comments,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const post = await PostModel.findById(id).lean();
    if (!post) return null;
    return { ...post, id: post._id };
  }

  async findByVisibility(visibility, { limit = 50 } = {}) {
    const posts = await PostModel.find({ visibility })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return posts.map((post) => ({ ...post, id: post._id }));
  }

  async findByAuthors(authorIds, { limit = 50 } = {}) {
    const posts = await PostModel.find({ userId: { $in: authorIds } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return posts.map((post) => ({ ...post, id: post._id }));
  }

  async findByCommunity(communityId, { limit = 50 } = {}) {
    const posts = await PostModel.find({ communityId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return posts.map((post) => ({ ...post, id: post._id }));
  }

  async findLatestByCommunity(communityId) {
    const post = await PostModel.findOne({ communityId }).sort({ createdAt: -1 }).lean();
    if (!post) return null;
    return { ...post, id: post._id };
  }

  async addComment(postId, comment) {
    const updated = await PostModel.findByIdAndUpdate(
      postId,
      {
        $push: {
          comments: comment,
        },
        $set: { updatedAt: new Date() },
      },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async removeComment(postId, commentId) {
    const updated = await PostModel.findByIdAndUpdate(
      postId,
      {
        $pull: { comments: { id: commentId } },
        $set: { updatedAt: new Date() },
      },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async toggleLike(postId, userId) {
    const post = await PostModel.findById(postId).lean();

    if (!post) return null;

    const hasLiked = post.likes.includes(userId);
    const update = hasLiked ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } };

    const updated = await PostModel.findByIdAndUpdate(
      postId,
      {
        ...update,
        $set: { updatedAt: new Date() },
      },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await PostModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}

