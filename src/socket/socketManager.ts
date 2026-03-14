import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { logger } from '../config/logger';

let io: SocketIOServer;

export function initSocket(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    logger.info('WebSocket client connected', { socketId: socket.id });

    socket.on('disconnect', (reason) => {
      logger.info('WebSocket client disconnected', { socketId: socket.id, reason });
    });
  });

  logger.info('Socket.IO server initialized');
  return io;
}

export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initSocket() first.');
  }
  return io;
}

export function emitNotificationStatus(payload: {
  email: string;
  status: string;
  timestamp: string;
}): void {
  try {
    const socketIO = getIO();
    socketIO.emit('notification-status', payload);
    logger.info('Emitted notification-status', payload);
  } catch (err) {
    logger.warn('Could not emit notification-status (no Socket.IO instance)', {
      error: (err as Error).message,
    });
  }
}
