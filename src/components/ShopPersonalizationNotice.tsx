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

export function sanitizeSearchTerm(raw: string): string {
  return raw
    .replace(/[+_]+/g, " ")
    .replace(/[^a-zA-Z0-9 '&-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 64);
}

export function getActiveSearchTerm(): string {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  const urlTerm = params.get("utm_term") || params.get("kw") || params.get("q");
  if (urlTerm) {
    try {
      const raw = safeSessionGet(LANDING_UTM_KEY);
      const existing = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      existing.utm_term = urlTerm;
      safeSessionSet(LANDING_UTM_KEY, JSON.stringify(existing));
    } catch {
      // ignore
    }
    return urlTerm;
  }
  try {
    const raw = safeSessionGet(LANDING_UTM_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      return parsed.utm_term || "";
    }
  } catch {
    // ignore
  }
  return "";
}

function resolvePersonalizedCopy(rawTerm: string): PersonalizedCopy | null {
  const cleaned = sanitizeSearchTerm(rawTerm);
  if (!cleaned) return null;
  const lower = cleaned.toLowerCase();

  if (lower.includes("pigs in blankets") || lower.includes("pigs")) {
    return {
      eyebrow: "HERE FOR THE PIGS IN BLANKETS",
      message:
        "Searching for a Pigs in Blankets Christmas jumper? We placed both our all-over and black novelty fleece editions right at the top — priced in GBP.",
      ctaHref: "/products/pigs-in-blankets-ugly-christmas-sweatshirt",
      ctaLabel: "Shop Pigs in Blankets",
    };
  }

  if (lower.includes("dachshund") || lower.includes("sausage")) {
    return {
      eyebrow: "FOR DACHSHUND & SAUSAGE DOG LOVERS",
      message:
        "Looking for a dachshund Christmas sweatshirt? Meet Little Festive Sausage — soft crimson printed fleece (a cosy alternative to itchy knitted jumpers), unisex S–5XL.",
      ctaHref: "/products/little-festive-sausage-christmas-crewneck",
      ctaLabel: "View Little Festive Sausage",
    };
  }

  if (
    lower.includes("couple") ||
    lower.includes("couples") ||
    lower.includes("matching")
  ) {
    return {
      eyebrow: "COUPLES CHRISTMAS SWEATSHIRTS",
      message:
        "Shopping for matching or complementary couples Christmas sweatshirts? Start with You & Snacks, Out of Office, and our Pigs in Blankets duo — unisex fits for both of you.",
      ctaHref: "/#better-together",
      ctaLabel: "See Couples Picks",
    };
  }

  if (lower.includes("women") || lower.includes("ladies")) {
    return {
      eyebrow: "WOMEN'S CHRISTMAS SWEATSHIRTS · UK",
      message:
        "Relaxed unisex Christmas sweatshirts & embroidered cord crewnecks styled for women — soft brushed fleece in GBP, easy to wear fitted or oversized.",
      ctaHref: "/size-guide",
      ctaLabel: "View Size Guide",
    };
  }

  if (
    lower.includes("mens") ||
    lower.includes("men's") ||
    lower.includes("guys")
  ) {
    return {
      eyebrow: "MEN'S CHRISTMAS SWEATSHIRTS · UK",
      message:
        "Relaxed unisex Christmas crewnecks & tees tailored for men — comfortable 8.0–9.5 oz cotton-blend fleece instead of heavy, scratchy wool jumpers.",
      ctaHref: "/size-guide",
      ctaLabel: "View Size Guide",
    };
  }

  if (lower.includes("red")) {
    return {
      eyebrow: "RED CHRISTMAS JUMPERS & SWEATSHIRTS",
      message:
        "Looking for red festive sweatshirts? We moved our crimson Little Festive Sausage and Pigs in Blankets editions to the front of the line.",
      ctaHref: "/products/little-festive-sausage-christmas-crewneck",
      ctaLabel: "View Red Crewneck",
    };
  }

  if (
    lower.includes("expensive") ||
    lower.includes("luxury") ||
    lower.includes("premium")
  ) {
    return {
      eyebrow: "BOUTIQUE EMBROIDERED & HEAVYWEIGHT EDIT",
      message:
        "Discover our elevated winter pieces — genuine raised embroidery on textured cotton cord (The Cookie Club) and 9.5 oz garment-dyed fleece (Little Evergreen).",
      ctaHref: "/products/the-cookie-club-embroidered-cord-sweatshirt",
      ctaLabel: "View The Cookie Club",
    };
  }

  if (lower.includes("cute")) {
    return {
      eyebrow: "CUTE CHRISTMAS SWEATSHIRTS · UK",
      message:
        "Playful festive pups, dachshunds, gingerbread embroidery, and cosy winter illustrations — printed on soft fleece for effortless gifting.",
    };
  }

  if (
    lower.includes("funny") ||
    lower.includes("novelty") ||
    lower.includes("ugly") ||
    lower.includes("chaos")
  ) {
    return {
      eyebrow: "FUNNY & NOVELTY CHRISTMAS JUMPERS",
      message:
        "Looking for funny Christmas jumpers? Browse our playful unisex fleece sweatshirts — zero itchy wool, priced in GBP, and made to order.",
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
    lower.includes("xmas") ||
    lower.includes("jumper") ||
    lower.includes("sweater") ||
    lower.includes("sweatshirt") ||
    lower.includes("sweat shirt")
  ) {
    return {
      eyebrow: "CHRISTMAS SWEATSHIRTS & JUMPERS · UK",
      message:
        "Exploring Christmas sweatshirts? Our unisex printed fleece crewnecks are a softer, breathable everyday alternative to heavy knitted jumpers — priced in GBP.",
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
    const term = getActiveSearchTerm();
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
