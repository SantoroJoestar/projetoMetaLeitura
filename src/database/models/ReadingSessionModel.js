import mongoose from 'mongoose';

const readingSessionSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    bookId: { type: String, required: true, index: true },
    durationMinutes: { type: Number, required: true },
    pagesRead: { type: Number, required: true },
    pageAfterSession: { type: Number, default: null },
    mood: { type: String, default: 'relaxado' },
    notes: { type: String, default: '' },
    startedAt: { type: Date, default: () => new Date() },
    endedAt: { type: Date, default: null },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

export const ReadingSessionModel = mongoose.model('ReadingSession', readingSessionSchema);


