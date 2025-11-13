import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    totalPages: { type: Number, required: true },
    currentPage: { type: Number, default: 0 },
    genre: { type: String, default: 'geral' },
    language: { type: String, default: 'pt-BR' },
    coverUrl: { type: String, default: null },
    status: { type: String, default: 'planned' },
    averageRating: { type: Number, min: 0, max: 5, default: 0 },
    ratingsCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

export const BookModel = mongoose.model('Book', bookSchema);


