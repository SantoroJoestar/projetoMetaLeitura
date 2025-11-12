import { GoalsRepository } from '../GoalsRepository.js';
import { GoalModel } from '../../../../database/models/GoalModel.js';

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoGoalsRepository extends GoalsRepository {
  async create(goal) {
    const created = await GoalModel.create({
      _id: goal.id,
      userId: goal.userId,
      type: goal.type,
      targetValue: goal.targetValue,
      progressValue: goal.progressValue,
      startDate: goal.startDate,
      endDate: goal.endDate,
      status: goal.status,
      metadata: goal.metadata,
      createdAt: goal.createdAt,
      updatedAt: goal.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const goal = await GoalModel.findById(id).lean();
    if (!goal) return null;
    return { ...goal, id: goal._id };
  }

  async findAll() {
    const goals = await GoalModel.find().lean();
    return goals.map((goal) => ({ ...goal, id: goal._id }));
  }

  async update(id, goal) {
    const updated = await GoalModel.findByIdAndUpdate(
      id,
      { ...goal, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await GoalModel.findByIdAndDelete(id);
    return Boolean(result);
  }

  async findByUserId(userId) {
    const goals = await GoalModel.find({ userId }).lean();
    return goals.map((goal) => ({ ...goal, id: goal._id }));
  }

  async findActiveByUser(userId) {
    const goals = await GoalModel.find({ userId, status: 'active' }).lean();
    return goals.map((goal) => ({ ...goal, id: goal._id }));
  }

  async findByTypeAndUser(userId, type) {
    const goals = await GoalModel.find({ userId, type }).lean();
    return goals.map((goal) => ({ ...goal, id: goal._id }));
  }
}


