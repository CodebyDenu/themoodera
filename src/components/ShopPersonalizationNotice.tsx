"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { safeSessionGet, safeSessionSet } from "@/lib/storage";

interface PersonalizedCopy {
  eyebrow: string;
  message: string;
  ctaHref?: string;
  ctaLabel?: string;
}

const LANDING_UTM_KEY = "tme_landing_utms";

function sanitizeTerm(raw: string): string {
  return raw
    .replace(/[+_]+/g, " ")
    .replace(/[^a-zA-Z0-9 '&-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 48);
}

function resolvePersonalizedCopy(rawTerm: string): PersonalizedCopy | null {
  const cleaned = sanitizeTerm(rawTerm);
  if (!cleaned) return null;
  const lower = cleaned.toLowerCase();

  if (lower.includes("dachshund") || lower.includes("sausage")) {
    return {
      eyebrow: "FOR DACHSHUND & SAUSAGE DOG LOVERS",
      message:
        "Looking for a dachshund Christmas sweatshirt? Meet Little Festive Sausage — soft crimson printed fleece (a cosy alternative to itchy knitted jumpers), unisex S–5XL.",
      ctaHref: "/products/little-festive-sausage-christmas-crewneck",
      ctaLabel: "View Little Festive Sausage",
    };
  }

  if (lower.includes("pigs in blankets") || lower.includes("pigs")) {
    return {
      eyebrow: "HERE FOR THE PIGS IN BLANKETS",
      message:
        "Searching for a Pigs in Blankets Christmas jumper? Shop our two playful printed fleece editions in GBP — soft, breathable, and made to order.",
      ctaHref: "/products/pigs-in-blankets-ugly-christmas-sweatshirt",
      ctaLabel: "Shop Pigs in Blankets",
    };
  }

  if (
    lower.includes("funny") ||
    lower.includes("novelty") ||
    lower.includes("ugly") ||
    lower.includes("chaos")
  ) {
    return {
      eyebrow: "PLAYFUL & NOVELTY FESTIVE EDIT",
      message:
        "Looking for funny Christmas jumpers? Browse our playful unisex fleece sweatshirts — zero scratchy wool, priced in GBP, and made to order.",
      ctaHref: "/funny-christmas-jumpers",
      ctaLabel: "See Funny Edit",
    };
  }

  if (
    lower.includes("embroidered") ||
    lower.includes("cord") ||
    lower.includes("cookie") ||
    lower.includes("gingerbread")
  ) {
    return {
      eyebrow: "GENUINE EMBROIDERY · TEXTURED CORD",
      message:
        "Looking for an embroidered Christmas sweatshirt? Discover The Cookie Club cord crewneck — raised stitching on textured cotton cord.",
      ctaHref: "/products/the-cookie-club-embroidered-cord-sweatshirt",
      ctaLabel: "View The Cookie Club",
    };
  }

  if (
    lower.includes("christmas") ||
    lower.includes("jumper") ||
    lower.includes("sweater") ||
    lower.includes("sweatshirt")
  ) {
    return {
      eyebrow: "CHRISTMAS JUMPERS & SWEATSHIRTS · UK",
      message:
        "Exploring Christmas jumpers? Our unisex printed fleece sweatshirts are a softer, breathable everyday alternative — priced in GBP.",
    };
  }

  return {
    eyebrow: "TAILORED TO YOUR SEARCH",
    message: `Showing pieces for “${cleaned}” — relaxed unisex fits in GBP, made to order for UK & worldwide delivery.`,
  };
}

export function ShopPersonalizationNotice() {
  const [copy, setCopy] = useState<PersonalizedCopy | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTerm =
      params.get("utm_term") || params.get("kw") || params.get("q");

    let term = urlTerm || "";
    if (term) {
      try {
        const raw = safeSessionGet(LANDING_UTM_KEY);
        const existing = raw ? (JSON.parse(raw) as Record<string, string>) : {};
        existing.utm_term = term;
        safeSessionSet(LANDING_UTM_KEY, JSON.stringify(existing));
      } catch {
        // ignore
      }
    } else {
      try {
        const raw = safeSessionGet(LANDING_UTM_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, string>;
          term = parsed.utm_term || "";
        }
      } catch {
        // ignore
      }
    }

    if (term) {
      const resolved = resolvePersonalizedCopy(term);
      if (resolved) {
        queueMicrotask(() => setCopy(resolved));
      }
    }
  }, []);

  if (!copy) return null;

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 mb-6">
      <div className="border-l-2 border-vintage-cherry bg-soft-grey/60 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-sans font-semibold tracking-[0.12em] uppercase text-vintage-cherry mb-0.5">
            {copy.eyebrow}
          </p>
          <p className="text-[13px] font-sans text-ink-black/85 leading-relaxed">
            {copy.message}
          </p>
        </div>
        {copy.ctaHref && copy.ctaLabel && (
          <Link
            href={copy.ctaHref}
            className="shrink-0 text-[12px] font-sans font-medium tracking-[0.06em] uppercase text-ink-black underline underline-offset-4 hover:text-vintage-cherry transition-colors"
          >
            {copy.ctaLabel} &rsaquo;
          </Link>
        )}
      </div>
    </div>
  );
}
