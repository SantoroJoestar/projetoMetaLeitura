import { BookRatingsRepository } from '../BookRatingsRepository.js';
import { BookRatingModel } from '../../../../database/models/BookRatingModel.js';

export class MongoBookRatingsRepository extends BookRatingsRepository {
  async findByBookId(bookId) {
    const ratings = await BookRatingModel.find({ bookId }).sort({ createdAt: -1 }).lean();
    return ratings.map((rating) => ({ ...rating, id: rating._id }));
  }

  async findByBookAndUser(bookId, userId) {
    const rating = await BookRatingModel.findOne({ bookId, userId }).lean();
    if (!rating) return null;
    return { ...rating, id: rating._id };
  }

  async upsert({ id, bookId, userId, rating, review, createdAt, updatedAt }) {
    const result = await BookRatingModel.findOneAndUpdate(
      { bookId, userId },
      {
        _id: id,
        bookId,
        userId,
        rating,
        review,
        createdAt,
        updatedAt,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();

    return { ...result, id: result._id };
  }

  async delete(id) {
    const result = await BookRatingModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}


