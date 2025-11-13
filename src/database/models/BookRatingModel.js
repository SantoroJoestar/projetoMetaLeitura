import mongoose from 'mongoose';

const bookRatingSchema = new mongoose.Schema(
  {
    _id: { type: String },
    bookId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    rating: { type: Number, min: 0, max: 5, required: true },
    review: { type: String, default: '' },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

bookRatingSchema.index({ bookId: 1, userId: 1 }, { unique: true });

export const BookRatingModel = mongoose.model('BookRating', bookRatingSchema);


