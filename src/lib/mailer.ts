import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

export async function sendMailboxEmail(opts: {
  subject: string;
  replyTo?: string;
  text: string;
}): Promise<boolean> {
  if (!isSmtpConfigured()) return false;

  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const to = process.env.MAILBOX_TO || "hello@themoodera.com";

  await transporter.sendMail({
    from: `"The Mood Era" <${process.env.SMTP_USER}>`,
    to,
    replyTo: opts.replyTo,
    subject: opts.subject,
    text: opts.text,
  });

  return true;
}
