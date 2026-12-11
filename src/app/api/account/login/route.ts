import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import {
  CUSTOMER_COOKIE_NAME,
  signCustomerToken,
} from "@/lib/customer-auth";

interface CustomerRow extends RowDataPacket {
  id: number;
  email: string;
  name: string;
  password_hash: string;
}

export async function POST(req: Request) {
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    await ensureTables();
    const pool = getPool();
    const [rows] = await pool.query<CustomerRow[]>(
      "SELECT id, email, name, password_hash FROM customers WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    const customer = rows[0];
    if (!customer || !(await bcrypt.compare(password, customer.password_hash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = signCustomerToken({
      customerId: customer.id,
      email: customer.email,
      name: customer.name,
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
      { error: "Sign in failed." },
      { status: 500 }
    );
  }
}
