import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import {
  CUSTOMER_COOKIE_NAME,
  signCustomerToken,
} from "@/lib/customer-auth";

export async function POST(req: Request) {
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const { name, email, password } = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (6+ chars) are required." },
        { status: 400 }
      );
    }

    await ensureTables();
    const pool = getPool();
    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM customers WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO customers (email, name, password_hash) VALUES (?, ?, ?)",
      [normalizedEmail, name.trim(), passwordHash]
    );

    const token = signCustomerToken({
      customerId: result.insertId,
      email: normalizedEmail,
      name: name.trim(),
    });

    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    );
  }
}
