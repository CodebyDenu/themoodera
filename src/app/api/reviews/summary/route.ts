import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { INITIAL_REVIEWS } from "@/lib/reviews-seed";
import { syncSeedReviews } from "@/lib/reviews-db";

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
    await syncSeedReviews();
    const pool = getPool();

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
