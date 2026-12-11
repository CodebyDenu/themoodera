import { NextResponse } from "next/server";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { sendMailboxEmail } from "@/lib/mailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() ?? "";

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isMysqlConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    await ensureTables();
    const pool = getPool();
    await pool.query(
      "INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)",
      [email]
    );

    // Optional mailbox notification if SMTP is configured
    try {
      await sendMailboxEmail({
        subject: `[The Mood Era] New Newsletter Subscriber: ${email}`,
        replyTo: email,
        text: `New newsletter sign-up on themoodera.com:\n\nEmail: ${email}\nTime: ${new Date().toISOString()}`,
      });
    } catch {
      // Non-blocking: subscriber is already saved in MySQL
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not subscribe right now. Please try again." },
      { status: 500 }
    );
  }
}
