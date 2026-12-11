import { NextResponse } from "next/server";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { getCustomerSession } from "@/lib/customer-auth";

export async function PATCH(req: Request) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      addressLine1?: string;
      city?: string;
      country?: string;
      postalCode?: string;
    };

    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Name is required." },
        { status: 400 }
      );
    }

    await ensureTables();
    const pool = getPool();
    await pool.query(
      `UPDATE customers
       SET name = ?, address_line1 = ?, city = ?, country = ?, postal_code = ?
       WHERE id = ?`,
      [
        body.name.trim(),
        body.addressLine1?.trim() || null,
        body.city?.trim() || null,
        body.country?.trim() || null,
        body.postalCode?.trim() || null,
        session.customerId,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not update profile." },
      { status: 500 }
    );
  }
}
