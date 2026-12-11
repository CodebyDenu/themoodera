"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, Star, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/CartProvider";

export interface ProductReviewItem {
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
  created_at: string;
}

interface ProductReviewsProps {
  productSlug: string;
  productName: string;
  defaultVariantLabel?: string;
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-3.5 h-3.5 ${
            n <= Math.round(rating)
              ? "fill-ink-black text-ink-black"
              : "text-ink-black/25"
          }`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function QualityMeter({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, (score / 5) * 100));
  return (
    <div className="w-36">
      <p className="text-[11px] font-sans font-medium text-ink-black mb-1.5">
        Quality
      </p>
      <div className="relative h-[2px] w-full bg-ink-black/15">
        <div
          className="absolute left-0 top-0 h-[2px] bg-ink-black"
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute -top-[3px] w-[2px] h-2 bg-ink-black"
          style={{ left: `calc(${pct}% - 1px)` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-sans text-ink-black/55">
        <span>Poor</span>
        <span>Good</span>
        <span>Excellent</span>
      </div>
    </div>
  );
}

export function ProductReviews({
  productSlug,
  productName,
  defaultVariantLabel,
}: ProductReviewsProps) {
  const { refreshReviewSummary } = useCart();
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [sort, setSort] = useState<"recent" | "highest">("recent");
  const [loading, setLoading] = useState(true);
  const [writeOpen, setWriteOpen] = useState(false);
  const [votedIds, setVotedIds] = useState<number[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);

  // Write Review Form state
  const [authorName, setAuthorName] = useState("");
  const [authorLocation, setAuthorLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [qualityScore, setQualityScore] = useState(5);
  const [fitLabel, setFitLabel] = useState("True to Size");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?slug=${encodeURIComponent(productSlug)}&sort=${sort}`)
      .then((r) => r.json())
      .then((data: { reviews?: ProductReviewItem[] }) => {
        if (active && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productSlug, sort]);

  const stats = useMemo(() => {
    if (reviews.length === 0) {
      return { avgRating: 5.0, avgQuality: 5 };
    }
    const avgRating =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const avgQuality =
      reviews.reduce((sum, r) => sum + r.quality_score, 0) / reviews.length;
    return { avgRating, avgQuality };
  }, [reviews]);

  async function handleHelpful(id: number) {
    if (votedIds.includes(id)) return;
    setVotedIds((prev) => [...prev, id]);
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, helpful_count: r.helpful_count + 1 } : r
      )
    );
    try {
      await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // non-blocking
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug,
          authorName,
          authorLocation,
          rating,
          qualityScore,
          fitLabel,
          variantLabel: defaultVariantLabel || productName,
          body,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        review?: ProductReviewItem;
      };
      if (!res.ok || !data.ok || !data.review) {
        setFormError(data.error || "Could not submit review.");
        return;
      }
      setReviews((prev) => [data.review!, ...prev]);
      refreshReviewSummary();
      setAuthorName("");
      setAuthorLocation("");
      setBody("");
      setWriteOpen(false);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="reviews"
      className="mt-20 sm:mt-24 pt-14 border-t border-hairline"
    >
      {/* Blakely-Inspired Summary Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8">
        <div className="flex flex-wrap items-center gap-5 sm:gap-12">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-sans text-[28px] font-medium tabular-nums leading-none">
                {stats.avgRating.toFixed(2)}
              </span>
              <StarRow rating={stats.avgRating} />
            </div>
            <p className="mt-1.5 font-sans text-[12px] text-ink-black/65">
              Based on {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"}
            </p>
          </div>

          <QualityMeter score={stats.avgQuality} />
        </div>

        <Button
          variant="purchase"
          onClick={() => setWriteOpen(true)}
          className="w-full md:w-auto"
        >
          Write Review
        </Button>
      </div>

      {/* Sort & Tab Row */}
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <div className="flex items-center gap-2 text-[12px] font-sans">
          <span className="text-ink-black/55">Sort:</span>
          <select
            aria-label="Sort reviews"
            value={sort}
            onChange={(e) => setSort(e.target.value as "recent" | "highest")}
            className="bg-transparent font-medium text-ink-black focus:outline-none cursor-pointer"
          >
            <option value="recent">Most Recent</option>
            <option value="highest">Highest Rated</option>
          </select>
        </div>

        <span className="text-[12px] font-sans font-medium pb-3 -mb-3 border-b-2 border-ink-black">
          Product Reviews
        </span>
      </div>

      {/* Reviews List */}
      {loading ? (
        <p className="py-10 text-[13px] text-ink-black/60">
          Loading reviews...
        </p>
      ) : reviews.length === 0 ? (
        <p className="py-10 text-[13px] text-ink-black/60">
          No reviews yet. Be the first to share how this piece fits and feels.
        </p>
      ) : (
        <div className="divide-y divide-hairline">
          {reviews.slice(0, visibleCount).map((rev) => {
            const initial = rev.author_name.charAt(0).toUpperCase();
            const voted = votedIds.includes(rev.id);

            return (
              <article
                key={rev.id}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6"
              >
                {/* Left Reviewer Column */}
                <div className="md:col-span-3 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-soft-grey flex items-center justify-center font-sans text-[13px] font-medium text-ink-black">
                      {initial}
                    </div>
                    <div>
                      <p className="font-sans text-[13px] font-medium text-ink-black">
                        {rev.author_name}
                      </p>
                      {rev.author_location && (
                        <p className="font-sans text-[11px] text-ink-black/55">
                          {rev.author_location}
                        </p>
                      )}
                    </div>
                  </div>

                  {rev.verified_buyer === 1 && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-sans text-ink-black/70">
                      <Check className="w-3 h-3" strokeWidth={2} />
                      Verified Customer
                    </p>
                  )}

                  <p className="inline-flex items-center gap-1.5 text-[11px] font-sans text-ink-black/70 block">
                    <Heart className="w-3 h-3 fill-ink-black" />
                    I recommend this product
                  </p>
                </div>

                {/* Right Review Content */}
                <div className="md:col-span-9 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <StarRow rating={rev.rating} />
                    <span className="font-sans text-[11px] text-ink-black/50">
                      {new Date(rev.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {rev.variant_label && (
                    <p className="font-sans text-[13px] font-medium text-ink-black">
                      {rev.variant_label}
                    </p>
                  )}

                  <p className="font-sans text-[13px] leading-relaxed text-ink-black/80">
                    {rev.body}
                  </p>

                  {rev.fit_label && (
                    <p className="font-sans text-[12px] text-ink-black/70">
                      <span className="font-medium text-ink-black">
                        How It Fits:
                      </span>{" "}
                      {rev.fit_label}
                    </p>
                  )}

                  <div className="pt-1">
                    <QualityMeter score={rev.quality_score} />
                  </div>

                  <div className="pt-2 flex items-center gap-3 text-[11px] font-sans text-ink-black/60">
                    <span>Was this review helpful?</span>
                    <button
                      type="button"
                      onClick={() => handleHelpful(rev.id)}
                      className={`underline underline-offset-4 cursor-pointer transition-colors ${
                        voted
                          ? "text-vintage-cherry font-medium"
                          : "hover:text-ink-black"
                      }`}
                    >
                      Yes ({rev.helpful_count})
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && reviews.length > visibleCount && (
        <div className="pt-8 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setVisibleCount((c) => c + 10)}
          >
            Show More Reviews ({reviews.length - visibleCount} remaining)
          </Button>
        </div>
      )}

      {/* Write Review Modal */}
      <AnimatePresence>
        {writeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWriteOpen(false)}
              className="fixed inset-0 bg-ink-black/45"
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="relative z-10 w-full max-w-lg bg-paper-ivory border border-hairline p-6 sm:p-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-hairline">
                <h3 className="font-serif text-2xl">Write a Review</h3>
                <button
                  type="button"
                  aria-label="Close review form"
                  onClick={() => setWriteOpen(false)}
                  className="p-1 text-ink-black hover:text-vintage-cherry cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="Sophie"
                      className="w-full h-11 px-3 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1">
                      Location (optional)
                    </label>
                    <input
                      type="text"
                      value={authorLocation}
                      onChange={(e) => setAuthorLocation(e.target.value)}
                      placeholder="London, UK"
                      className="w-full h-11 px-3 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1">
                      Rating
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full h-11 px-2.5 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px]"
                    >
                      <option value={5}>5 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={2}>2 Stars</option>
                      <option value={1}>1 Star</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1">
                      Quality
                    </label>
                    <select
                      value={qualityScore}
                      onChange={(e) => setQualityScore(Number(e.target.value))}
                      className="w-full h-11 px-2.5 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px]"
                    >
                      <option value={5}>Excellent</option>
                      <option value={3}>Good</option>
                      <option value={1}>Poor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1">
                      Fit
                    </label>
                    <select
                      value={fitLabel}
                      onChange={(e) => setFitLabel(e.target.value)}
                      className="w-full h-11 px-2.5 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px]"
                    >
                      <option value="True to Size">True to Size</option>
                      <option value="Relaxed">Relaxed</option>
                      <option value="Slightly Oversized">
                        Slightly Oversized
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1">
                    Your Review
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Share how the fabric, fit, and artwork feel in person..."
                    className="w-full p-3 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                  />
                </div>

                {formError && (
                  <p className="text-[12px] text-vintage-cherry">{formError}</p>
                )}

                <Button
                  type="submit"
                  variant="purchase"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
