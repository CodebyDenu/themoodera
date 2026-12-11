import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { INITIAL_REVIEWS } from "@/lib/reviews-seed";

interface SummaryRow extends RowDataPacket {
  product_slug: string;
  avg_rating: number;
  review_count: number;
}

export async function GET() {
  if (!isMysqlConfigured()) {
    const summary: Record<string, { avgRating: number; count: number }> = {};
    for (const r of INITIAL_REVIEWS) {
      if (!summary[r.product_slug]) {
        summary[r.product_slug] = { avgRating: 0, count: 0 };
      }
      const cur = summary[r.product_slug];
      cur.avgRating = (cur.avgRating * cur.count + r.rating) / (cur.count + 1);
      cur.count += 1;
    }
    return NextResponse.json({ summary });
  }

  try {
    await ensureTables();
    const pool = getPool();

    // Seed initial reviews if empty
    const [countRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS count FROM product_reviews"
    );
    if (Number(countRows[0]?.count ?? 0) === 0) {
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

    const [rows] = await pool.query<SummaryRow[]>(
      `SELECT product_slug, AVG(rating) AS avg_rating, COUNT(*) AS review_count
       FROM product_reviews
       GROUP BY product_slug`
    );

    const summary: Record<string, { avgRating: number; count: number }> = {};
    for (const row of rows) {
      summary[row.product_slug] = {
        avgRating: Number(row.avg_rating || 5),
        count: Number(row.review_count || 0),
      };
    }

    return NextResponse.json({ summary });
  } catch {
    return NextResponse.json({ summary: {} });
  }
}
