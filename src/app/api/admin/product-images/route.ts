import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

interface OverrideRow extends RowDataPacket {
  id: number;
  product_slug: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
}

export async function GET(req: Request) {
  if (!isMysqlConfigured()) {
    return NextResponse.json({ overrides: [] });
  }
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  try {
    await ensureTables();
    const pool = getPool();
    const [rows] = slug
      ? await pool.query<OverrideRow[]>(
          "SELECT id, product_slug, image_url, alt_text, sort_order FROM product_image_overrides WHERE product_slug = ? ORDER BY sort_order ASC, id DESC",
          [slug]
        )
      : await pool.query<OverrideRow[]>(
          "SELECT id, product_slug, image_url, alt_text, sort_order FROM product_image_overrides ORDER BY product_slug ASC, sort_order ASC, id DESC"
        );
    return NextResponse.json({ overrides: rows });
  } catch {
    return NextResponse.json({ overrides: [] });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "MySQL is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      productSlug?: string;
      imageUrl?: string;
      altText?: string;
    };

    const slug = body.productSlug?.trim();
    const url = body.imageUrl?.trim();
    if (!slug || !url) {
      return NextResponse.json(
        { error: "Product and image URL are required." },
        { status: 400 }
      );
    }

    if (!url.startsWith("/") && !url.startsWith("https://")) {
      return NextResponse.json(
        {
          error:
            "Image URL must start with / (e.g. /brand-assets/products/...) or https://",
        },
        { status: 400 }
      );
    }

    await ensureTables();
    const pool = getPool();
    const [res] = await pool.query<ResultSetHeader>(
      "INSERT INTO product_image_overrides (product_slug, image_url, alt_text) VALUES (?, ?, ?)",
      [slug, url, body.altText?.trim() || null]
    );

    revalidatePath("/shop");
    revalidatePath("/collections/[slug]", "page");
    revalidatePath(`/products/${slug}`);

    return NextResponse.json({
      ok: true,
      override: {
        id: res.insertId,
        product_slug: slug,
        image_url: url,
        alt_text: body.altText?.trim() || null,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save custom product image." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "MySQL is not configured." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing image id." }, { status: 400 });
  }

  try {
    await ensureTables();
    const pool = getPool();
    await pool.query("DELETE FROM product_image_overrides WHERE id = ?", [
      id,
    ]);

    revalidatePath("/shop");
    revalidatePath("/collections/[slug]", "page");
    revalidatePath("/products/[slug]", "page");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete custom image." },
      { status: 500 }
    );
  }
}
