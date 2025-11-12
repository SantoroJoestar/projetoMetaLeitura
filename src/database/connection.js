import mongoose from 'mongoose';
import { env } from '../config/env.js';

export async function connectDatabase() {
  const uri = env.mongoUri;

  if (!uri) {
    throw new Error('Variável de ambiente MONGODB_URI não configurada.');
  }

  await mongoose.connect(uri, {
    dbName: env.mongoDbName,
  });

  mongoose.set('strictQuery', true);
}


