import { ReadingSessionsRepository } from '../ReadingSessionsRepository.js';
import { ReadingSessionModel } from '../../../../database/models/ReadingSessionModel.js';

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoReadingSessionsRepository extends ReadingSessionsRepository {
  async create(session) {
    const created = await ReadingSessionModel.create({
      _id: session.id,
      userId: session.userId,
      bookId: session.bookId,
      durationMinutes: session.durationMinutes,
      pagesRead: session.pagesRead,
      pageAfterSession: session.pageAfterSession,
      mood: session.mood,
      notes: session.notes,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const session = await ReadingSessionModel.findById(id).lean();
    if (!session) return null;
    return { ...session, id: session._id };
  }

  async findAll() {
    const sessions = await ReadingSessionModel.find().lean();
    return sessions.map((session) => ({ ...session, id: session._id }));
  }

  async update(id, session) {
    const updated = await ReadingSessionModel.findByIdAndUpdate(
      id,
      { ...session, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await ReadingSessionModel.findByIdAndDelete(id);
    return Boolean(result);
  }

  async findByUserId(userId) {
    const sessions = await ReadingSessionModel.find({ userId }).lean();
    return sessions.map((session) => ({ ...session, id: session._id }));
  }

  async findByBookId(bookId) {
    const sessions = await ReadingSessionModel.find({ bookId }).lean();
    return sessions.map((session) => ({ ...session, id: session._id }));
  }
}


