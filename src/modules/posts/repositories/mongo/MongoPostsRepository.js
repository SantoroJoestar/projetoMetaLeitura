import mongoose from 'mongoose';
import { PostsRepository } from '../PostsRepository.js';

const postSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    content: { type: String, required: true },
    visibility: { type: String, enum: ['friends', 'public'], default: 'friends' },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

postSchema.index({ visibility: 1, createdAt: -1 });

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

  async delete(id) {
    const result = await PostModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}


