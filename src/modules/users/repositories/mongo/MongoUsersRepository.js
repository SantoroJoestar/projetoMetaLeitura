import { UsersRepository } from '../UsersRepository.js';
import { UserModel } from '../../../../database/models/UserModel.js';

function toPlain(userDoc) {
  if (!userDoc) return null;
  const doc = userDoc.toObject();
  doc.id = doc._id;
  delete doc._id;
  return doc;
}

export class MongoUsersRepository extends UsersRepository {
  async create(user) {
    const created = await UserModel.create({
      _id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      avatarUrl: user.avatarUrl,
      preferredGenres: user.preferredGenres,
      readingPreferences: user.readingPreferences,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });

    return toPlain(created);
  }

  async findByEmail(email) {
    const user = await UserModel.findOne({ email }).lean();
    if (!user) return null;
    return { ...user, id: user._id };
  }

  async findById(id) {
    const user = await UserModel.findById(id).lean();
    if (!user) return null;
    return { ...user, id: user._id };
  }

  async findAll() {
    const users = await UserModel.find().lean();
    return users.map((user) => ({ ...user, id: user._id }));
  }

  async findManyByIds(ids) {
    if (!ids?.length) return [];

    const users = await UserModel.find({ _id: { $in: ids } }).lean();
    return users.map((user) => ({ ...user, id: user._id }));
  }

  async update(id, payload) {
    const updated = await UserModel.findByIdAndUpdate(
      id,
      { ...payload, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) {
      return null;
    }

    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await UserModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}


