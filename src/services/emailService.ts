import nodemailer from 'nodemailer';
import { config } from '../config';
import { logger } from '../config/logger';

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465,
  auth: {
    user: config.smtp.user,
    pass: config.smtp.pass,
  },
});

export interface EmailPayload {
  to: string;
  subject: string;
  message: string;
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  const { to, subject, message } = payload;

  const mailOptions = {
    from: config.smtp.from,
    to,
    subject,
    text: message,
    html: `<p>${message}</p>`,
  };

  const info = await transporter.sendMail(mailOptions);
  logger.info('Email sent successfully', {
    messageId: info.messageId,
    to,
    subject,
  });
}
