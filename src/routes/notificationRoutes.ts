import { Router, Request, Response } from 'express';
import { addEmailJob } from '../queues/emailQueue';
import { emailQueue } from '../queues/emailQueue';
import { logger } from '../config/logger';

const router = Router();

router.post('/email', async (req: Request, res: Response) => {
  try {
    const { to, subject, message } = req.body;
    logger.info("req", req.body)
    logger.info('Received email job request', { to, subject, message });

    if (!to || !subject || !message) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: to, subject, message',
      });
    }


    const jobId = await addEmailJob({ to, subject, message });

    return res.status(202).json({
      success: true,
      message: 'Email job queued successfully',
      jobId,
    });
  } catch (err) {
    logger.error('Failed to queue email job', { error: (err as Error).message });
    return res.status(500).json({
      success: false,
      error: 'Failed to queue email job',
    });
  }
});

router.get('/queue-status', async (_req: Request, res: Response) => {
  try {
    const counts = await emailQueue.getJobCounts(
      'waiting',
      'active',
      'completed',
      'failed',
      'delayed',
    );

    return res.status(200).json({
      waiting: counts.waiting ?? 0,
      active: counts.active ?? 0,
      completed: counts.completed ?? 0,
      failed: counts.failed ?? 0,
      delayed: counts.delayed ?? 0,
    });
  } catch (err) {
    logger.error('Failed to fetch queue status', { error: (err as Error).message });
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch queue status',
    });
  }
});

export default router;
