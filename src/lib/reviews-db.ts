import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { INITIAL_REVIEWS } from "@/lib/reviews-seed";

interface SlugCountRow extends RowDataPacket {
  product_slug: string;
  cnt: number;
}

interface ExistingKeyRow extends RowDataPacket {
  product_slug: string;
  author_name: string;
  body_prefix: string;
}

let seedSyncPromise: Promise<void> | null = null;

/**
 * Ensure every product has its full seeded review set in MySQL without
 * duplicating existing rows or overwriting customer-submitted reviews.
 */
export async function syncSeedReviews(): Promise<void> {
  if (seedSyncPromise) return seedSyncPromise;

  seedSyncPromise = (async () => {
    try {
      const pool = getPool();
      const [countRows] = await pool.query<SlugCountRow[]>(
        "SELECT product_slug, COUNT(*) AS cnt FROM product_reviews GROUP BY product_slug"
      );

      const countBySlug = new Map<string, number>();
      for (const row of countRows) {
        countBySlug.set(row.product_slug, Number(row.cnt || 0));
      }

      const targetBySlug = new Map<string, typeof INITIAL_REVIEWS>();
      for (const r of INITIAL_REVIEWS) {
        const list = targetBySlug.get(r.product_slug) ?? [];
        list.push(r);
        targetBySlug.set(r.product_slug, list);
      }

      const slugsNeedingSeed = Array.from(targetBySlug.entries())
        .filter(([slug, list]) => (countBySlug.get(slug) ?? 0) < list.length)
        .map(([slug]) => slug);

      if (slugsNeedingSeed.length === 0) return;

      const [existingRows] = await pool.query<ExistingKeyRow[]>(
        "SELECT product_slug, author_name, LEFT(body, 60) AS body_prefix FROM product_reviews"
      );
      const existingKeys = new Set(
        existingRows.map(
          (r) => `${r.product_slug}::${r.author_name}::${r.body_prefix}`
        )
      );

      const toInsert = INITIAL_REVIEWS.filter(
        (r) =>
          slugsNeedingSeed.includes(r.product_slug) &&
          !existingKeys.has(
            `${r.product_slug}::${r.author_name}::${r.body.slice(0, 60)}`
          )
      );

      if (toInsert.length === 0) return;

      const chunkSize = 100;
      for (let i = 0; i < toInsert.length; i += chunkSize) {
        const chunk = toInsert.slice(i, i + chunkSize);
        const placeholders = chunk
          .map(() => "(?, ?, ?, ?, ?, ?, ?, ?, 1, ?)")
          .join(", ");
        const values = chunk.flatMap((r) => [
          r.product_slug,
          r.author_name,
          r.author_location,
          r.rating,
          r.variant_label,
          r.fit_label,
          r.quality_score,
          r.body,
          r.helpful_count,
        ]);

        await pool.query(
          `INSERT INTO product_reviews
            (product_slug, author_name, author_location, rating, variant_label, fit_label, quality_score, body, verified_buyer, helpful_count)
           VALUES ${placeholders}`,
          values
        );
      }
    } finally {
      seedSyncPromise = null;
    }
  })();

  return seedSyncPromise;
}
