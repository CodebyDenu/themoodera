import { NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { INITIAL_REVIEWS } from "@/lib/reviews-seed";

interface ReviewRow extends RowDataPacket {
  id: number;
  product_slug: string;
  author_name: string;
  author_location: string | null;
  rating: number;
  variant_label: string | null;
  fit_label: string | null;
  quality_score: number;
  body: string;
  verified_buyer: number;
  helpful_count: number;
  created_at: Date;
}

async function seedReviewsIfEmpty() {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS count FROM product_reviews"
  );
  if (Number(rows[0]?.count ?? 0) > 0) return;

  for (const r of INITIAL_REVIEWS) {
    await pool.query(
      `INSERT INTO product_reviews
        (product_slug, author_name, author_location, rating, variant_label, fit_label, quality_score, body, verified_buyer, helpful_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [
        r.product_slug,
        r.author_name,
        r.author_location,
        r.rating,
        r.variant_label,
        r.fit_label,
        r.quality_score,
        r.body,
        r.helpful_count,
      ]
    );
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const sort = searchParams.get("sort") === "highest" ? "highest" : "recent";

  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  if (!isMysqlConfigured()) {
    const fallback = INITIAL_REVIEWS.filter((r) => r.product_slug === slug).map(
      (r, idx) => ({
        id: idx + 1,
        ...r,
        verified_buyer: 1,
        created_at: new Date().toISOString(),
      })
    );
    return NextResponse.json({ reviews: fallback });
  }

  try {
    await ensureTables();
    await seedReviewsIfEmpty();
    const pool = getPool();
    const orderSql =
      sort === "highest"
        ? "rating DESC, helpful_count DESC, created_at DESC"
        : "created_at DESC, id DESC";

    const [rows] = await pool.query<ReviewRow[]>(
      `SELECT id, product_slug, author_name, author_location, rating, variant_label, fit_label, quality_score, body, verified_buyer, helpful_count, created_at
       FROM product_reviews
       WHERE product_slug = ?
       ORDER BY ${orderSql}`,
      [slug]
    );

    return NextResponse.json({
      reviews: rows.map((r) => ({
        ...r,
        created_at: new Date(r.created_at).toISOString(),
      })),
    });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(req: Request) {
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      productSlug?: string;
      authorName?: string;
      authorLocation?: string;
      rating?: number;
      variantLabel?: string;
      fitLabel?: string;
      qualityScore?: number;
      body?: string;
    };

    if (
      !body.productSlug?.trim() ||
      !body.authorName?.trim() ||
      !body.body?.trim()
    ) {
      return NextResponse.json(
        { error: "Name and review text are required." },
        { status: 400 }
      );
    }

    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    const qualityScore = Math.min(
      5,
      Math.max(1, Number(body.qualityScore || 5))
    );

    await ensureTables();
    const pool = getPool();
    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO product_reviews
        (product_slug, author_name, author_location, rating, variant_label, fit_label, quality_score, body, verified_buyer, helpful_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
      [
        body.productSlug.trim(),
        body.authorName.trim(),
        body.authorLocation?.trim() || null,
        rating,
        body.variantLabel?.trim() || null,
        body.fitLabel?.trim() || "True to Size",
        qualityScore,
        body.body.trim(),
      ]
    );

    return NextResponse.json({
      ok: true,
      review: {
        id: res.insertId,
        product_slug: body.productSlug.trim(),
        author_name: body.authorName.trim(),
        author_location: body.authorLocation?.trim() || null,
        rating,
        variant_label: body.variantLabel?.trim() || null,
        fit_label: body.fitLabel?.trim() || "True to Size",
        quality_score: qualityScore,
        body: body.body.trim(),
        verified_buyer: 0,
        helpful_count: 0,
        created_at: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not submit review." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!isMysqlConfigured()) {
    return NextResponse.json({ ok: true });
  }

  try {
    const { id } = (await req.json()) as { id?: number };
    if (!id) {
      return NextResponse.json({ error: "Missing review id" }, { status: 400 });
    }

    await ensureTables();
    const pool = getPool();
    await pool.query(
      "UPDATE product_reviews SET helpful_count = helpful_count + 1 WHERE id = ?",
      [id]
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
