import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/admin-auth";

interface AdminRow extends RowDataPacket {
  id: number;
  email: string;
  name: string;
  password_hash: string;
}

export async function POST(req: Request) {
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "MySQL is not configured." },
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
    const [rows] = await pool.query<AdminRow[]>(
      "SELECT id, email, name, password_hash FROM admin_users WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = signAdminToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
