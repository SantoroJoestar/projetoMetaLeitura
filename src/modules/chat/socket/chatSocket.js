import { Server } from 'socket.io';
import { env } from '../../../config/env.js';
import { repositories } from '../../shared/container/repositories.js';
import { SendMessageService } from '../services/SendMessageService.js';
import { ChatChannelType } from '../domain/Message.js';

function getPrivateRoomId(userIdA, userIdB) {
  return `chat:private:${[userIdA, userIdB].sort().join(':')}`;
}

export function setupChatSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  const sendMessageService = new SendMessageService(
    repositories.messages,
    repositories.users,
    repositories.friendships,
    repositories.communities,
    repositories.communityMembers,
  );

  io.use((socket, next) => {
    const { userId } = socket.handshake.auth ?? {};

    if (!userId) {
      return next(new Error('Usuário não autenticado.'));
    }

    socket.data.userId = userId;
    return next();
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;

    socket.join(`user:${userId}`);
    socket.join('chat:general');

    socket.on('chat:join_general', () => {
      socket.join('chat:general');
    });

    socket.on('chat:leave_general', () => {
      socket.leave('chat:general');
    });

    socket.on('chat:join_private', ({ friendId }) => {
      if (!friendId) return;
      const roomId = getPrivateRoomId(userId, friendId);
      socket.join(roomId);
    });

    socket.on('chat:leave_private', ({ friendId }) => {
      if (!friendId) return;
      const roomId = getPrivateRoomId(userId, friendId);
      socket.leave(roomId);
    });

    socket.on('chat:join_community', async ({ communityId }, callback) => {
      if (!communityId) {
        callback?.({ status: 'error', message: 'Comunidade inválida.' });
        return;
      }

      const isMember = await repositories.communityMembers.isMember(communityId, userId);

      if (!isMember) {
        callback?.({
          status: 'error',
          message: 'Apenas membros podem acessar o chat da comunidade.',
        });
        return;
      }

      socket.join(`chat:community:${communityId}`);
      callback?.({ status: 'ok' });
    });

    socket.on('chat:leave_community', ({ communityId }) => {
      if (!communityId) return;
      socket.leave(`chat:community:${communityId}`);
    });

    socket.on('chat:send', async (payload = {}, callback) => {
      try {
        const {
          channelType = ChatChannelType.GENERAL,
          recipientId = null,
          communityId = null,
          content,
        } = payload;

        const message = await sendMessageService.execute({
          senderId: userId,
          channelType,
          recipientId,
          communityId,
          content,
        });

        if (message.channelType === ChatChannelType.GENERAL) {
          io.to('chat:general').emit('chat:message', message);
        } else if (message.channelType === ChatChannelType.PRIVATE) {
          const roomId = getPrivateRoomId(userId, message.recipientId);
          io.to(roomId).emit('chat:message', message);
        } else if (message.channelType === ChatChannelType.COMMUNITY) {
          io.to(`chat:community:${message.communityId}`).emit('chat:message', message);
        }

        callback?.({ status: 'ok', message });
      } catch (error) {
        callback?.({ status: 'error', message: error.message });
      }
    });

    socket.on('disconnect', () => {
      socket.leaveAll();
    });
  });

  return io;
}


