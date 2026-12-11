import { NextResponse } from "next/server";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { sendMailboxEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      orderNumber?: string;
      subject?: string;
      message?: string;
      website?: string; // honeypot
    };

    // Honeypot spam check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    if (
      !body.name?.trim() ||
      !body.email?.trim() ||
      !body.subject?.trim() ||
      !body.message?.trim()
    ) {
      return NextResponse.json(
        { error: "Name, email, subject, and message are required." },
        { status: 400 }
      );
    }

    const name = body.name.trim();
    const email = body.email.trim().toLowerCase();
    const orderNumber = body.orderNumber?.trim() || null;
    const subject = body.subject.trim();
    const message = body.message.trim();

    let persisted = false;
    if (isMysqlConfigured()) {
      await ensureTables();
      const pool = getPool();
      await pool.query(
        `INSERT INTO contact_messages (name, email, order_number, subject, message)
         VALUES (?, ?, ?, ?, ?)`,
        [name, email, orderNumber, subject, message]
      );
      persisted = true;
    }

    let emailed = false;
    try {
      emailed = await sendMailboxEmail({
        subject: `[The Mood Era Contact] ${subject}`,
        replyTo: email,
        text: [
          `From: ${name} <${email}>`,
          orderNumber ? `Order Number: ${orderNumber}` : null,
          `Subject: ${subject}`,
          "",
          message,
        ]
          .filter(Boolean)
          .join("\n"),
      });
    } catch {
      // Non-blocking if SMTP fails while MySQL succeeded
    }

    if (!persisted && !emailed) {
      return NextResponse.json(
        {
          error:
            "Messaging storage is not configured. Please email hello@themoodera.com directly.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, persisted, emailed });
  } catch {
    return NextResponse.json(
      { error: "Could not send message. Please email hello@themoodera.com." },
      { status: 500 }
    );
  }
}
