import http from 'http';
import app from './app';
import { config } from './config';
import { logger } from './config/logger';
import { initSocket } from './socket/socketManager';
import { startEmailWorker } from './queues/emailWorker';

const server = http.createServer(app);
console.log("HTTP server created");

initSocket(server);
console.log("Socket.IO initialized");

startEmailWorker();

server.listen(config.port, () => {
  logger.info(`Server listening on port ${config.port}`);
  logger.info('WebSocket server ready');
  logger.info('Email worker is processing jobs');
});

const shutdown = async () => {
  logger.info('Shutting down gracefully...');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

export default server;
