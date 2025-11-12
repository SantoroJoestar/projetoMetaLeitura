import { BooksRepository } from '../BooksRepository.js';
import { BookModel } from '../../../../database/models/BookModel.js';

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoBooksRepository extends BooksRepository {
  async create(book) {
    const created = await BookModel.create({
      _id: book.id,
      userId: book.userId,
      title: book.title,
      author: book.author,
      totalPages: book.totalPages,
      currentPage: book.currentPage,
      genre: book.genre,
      language: book.language,
      coverUrl: book.coverUrl,
      status: book.status,
      createdAt: book.createdAt,
      updatedAt: book.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const book = await BookModel.findById(id).lean();
    if (!book) return null;
    return { ...book, id: book._id };
  }

  async findAll() {
    const books = await BookModel.find().lean();
    return books.map((book) => ({ ...book, id: book._id }));
  }

  async update(id, book) {
    const updated = await BookModel.findByIdAndUpdate(
      id,
      { ...book, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await BookModel.findByIdAndDelete(id);
    return Boolean(result);
  }

  async findByUserId(userId) {
    const books = await BookModel.find({ userId }).lean();
    return books.map((book) => ({ ...book, id: book._id }));
  }
}


