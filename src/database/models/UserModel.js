import mongoose from 'mongoose';

const readingPreferencesSchema = new mongoose.Schema(
  {
    dailyMinutesTarget: { type: Number, default: 20 },
    preferredMood: { type: String, default: 'neutro' },
    preferredFormats: { type: [String], default: ['físico'] },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    _id: { type: String },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    avatarUrl: { type: String, default: null },
    preferredGenres: { type: [String], default: [] },
    readingPreferences: { type: readingPreferencesSchema, default: () => ({}) },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  {
    versionKey: false,
  },
);

export const UserModel = mongoose.model('User', userSchema);


