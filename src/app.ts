import express from 'express';
import cors from 'cors';
import notificationRoutes from './routes/notificationRoutes';
import { logger } from './config/logger';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/notifications', notificationRoutes);

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});
logger.info("server")
export default app;
