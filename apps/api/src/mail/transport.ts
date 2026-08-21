import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../env.js';
import { logger } from '../lib/logger.js';

/**
 * SMTP transport from ENV. Without SMTP_HOST (local dev) mails are not sent: the full message
 * is logged instead, so the flow can be verified end-to-end without a mail server.
 */
let transporter: Transporter | null = null;

export function isMailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.MAIL_FROM);
}

export function getTransporter(): Transporter | null {
  if (!isMailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === 'true',
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD ?? '' } : undefined,
    });
  }
  return transporter;
}

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  bcc?: string;
  attachments?: MailAttachment[];
}

export async function deliver(
  message: MailMessage,
): Promise<{ sent: boolean; messageId?: string }> {
  const transport = getTransporter();
  if (!transport) {
    logger.info(
      {
        to: message.to,
        subject: message.subject,
        attachments: (message.attachments ?? []).map(
          (a) => `${a.filename} (${a.content.byteLength} B)`,
        ),
        preview: message.text.slice(0, 400),
      },
      'mail (not configured, logged only)',
    );
    return { sent: false };
  }
  const info = await transport.sendMail({
    from: env.MAIL_FROM,
    to: message.to,
    bcc: message.bcc,
    subject: message.subject,
    html: message.html,
    text: message.text,
    attachments: message.attachments,
  });
  logger.info({ to: message.to, subject: message.subject, messageId: info.messageId }, 'mail sent');
  return { sent: true, messageId: info.messageId };
}
