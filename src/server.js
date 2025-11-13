import 'dotenv/config';
import http from 'node:http';
import { env } from './config/env.js';
import { app } from './app.js';
import { connectDatabase } from './database/connection.js';
import { repositories } from './modules/shared/container/repositories.js';
import { initializeEmojiBadges } from './modules/badges/utils/initializeEmojiBadges.js';
import { setupChatSocket } from './modules/chat/socket/chatSocket.js';

const { port, nodeEnv } = env;

async function bootstrap() {
  try {
    await connectDatabase();
    console.info('Conectado ao banco de dados MongoDB.');

    await initializeEmojiBadges(repositories.badges);
    console.info('Conquistas são carregadas automaticamente.');

    const server = http.createServer(app);
    setupChatSocket(server);

    server.listen(port, () => {
      console.info(`Servidor iniciado na porta ${port} (${nodeEnv}).`);
    });
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

bootstrap();

