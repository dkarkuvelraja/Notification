import { Queue } from 'bullmq';
import { config } from '../config';
import { emitNotificationStatus } from '../socket/socketManager';
import { logger } from '../config/logger';

const connection = {
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
};


export const emailQueue = new Queue('email-queue', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 3000,
    },
    removeOnComplete: { count: 100 }, 
    removeOnFail: { count: 50 },      
  },
});

export interface EmailJobData {
  to: string;
  subject: string;
  message: string;
}

export async function addEmailJob(data: EmailJobData): Promise<string> {
  const job = await emailQueue.add('send-email', data);
  const jobId = job.id ?? 'unknown';

  logger.info('Email job queued', { jobId, to: data.to });

  emitNotificationStatus({
    email: data.to,
    status: 'queued',
    timestamp: new Date().toISOString(),
  });

  return jobId;
}
