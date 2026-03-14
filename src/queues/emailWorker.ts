import { Worker, Job } from 'bullmq';
import { config } from '../config';
import { sendEmail, EmailPayload } from '../services/emailService';
import { emitNotificationStatus } from '../socket/socketManager';
import { logger } from '../config/logger';

let emailWorker: Worker | null = null;

export function startEmailWorker(): Worker {
  const connection = {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
  };


  emailWorker = new Worker(
    'email-queue',
    async (job: Job<EmailPayload>) => {
      const { to, subject, message } = job.data;
      logger.info('Processing email job', { jobId: job.id, to, subject });

      emitNotificationStatus({
        email: to,
        status: 'processing',
        timestamp: new Date().toISOString(),
      });

      await sendEmail({ to, subject, message });

      logger.info('Email job completed', { jobId: job.id, to });
    },
    {
      connection,
      concurrency: 5,
    },
  );


  emailWorker.on('completed', (job: Job<EmailPayload>) => {
    logger.info('Email job succeeded', { jobId: job.id, to: job.data.to });

    emitNotificationStatus({
      email: job.data.to,
      status: 'sent',
      timestamp: new Date().toISOString(),
    });
  });

  emailWorker.on('failed', (job: Job<EmailPayload> | undefined, err: Error) => {
    const to = job?.data?.to ?? 'unknown';
    logger.error('Email job failed', {
      jobId: job?.id,
      to,
      error: err.message,
      attemptsMade: job?.attemptsMade,
    });

    emitNotificationStatus({
      email: to,
      status: 'failed',
      timestamp: new Date().toISOString(),
    });
  });

  emailWorker.on('error', (err: Error) => {
    logger.error('Worker error', { error: err.message });
  });

  logger.info('Email worker started (concurrency: 5)');
  return emailWorker;
}

export { emailWorker };
