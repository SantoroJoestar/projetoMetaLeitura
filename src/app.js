import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import { routes } from './modules/shared/routes/index.js';
import { errorHandler } from './core/errors/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

app.use(env.apiPrefix, routes);

app.use((req, res) => {
  return res.status(404).json({
    message: 'Rota não encontrada.',
  });
});

app.use(errorHandler);

export { app };


