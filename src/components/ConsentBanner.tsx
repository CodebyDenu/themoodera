"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { safeLocalGet, safeLocalSet } from "@/lib/storage";

export const CONSENT_STORAGE_KEY = "tme_analytics_consent";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const saved = safeLocalGet(CONSENT_STORAGE_KEY);
    if (!saved) {
      timer = setTimeout(() => setVisible(true), 150);
    }

    const handleOpen = () => setVisible(true);
    window.addEventListener("tme-open-consent", handleOpen);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("tme-open-consent", handleOpen);
    };
  }, []);

  function respond(choice: "granted" | "denied") {
    safeLocalSet(CONSENT_STORAGE_KEY, choice);
    try {
      window.dispatchEvent(new Event("tme-consent-change"));
    } catch {
      // ignore
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and analytics preferences"
      className="fixed bottom-16 sm:bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 bg-paper-ivory border border-ink-black/20 p-5"
    >
      <p className="font-sans text-[12px] leading-relaxed text-ink-black/80">
        We use essential storage for your shopping bag and, with your
        permission, analytics cookies (Meta Pixel &amp; Google Analytics) to
        improve your experience. Read our{" "}
        <Link
          href="/privacy-policy"
          className="underline underline-offset-4 hover:text-vintage-cherry"
        >
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => respond("granted")}
          className="h-9 px-5 rounded-[2px] bg-ink-black text-paper-ivory font-sans text-[11px] font-medium tracking-[0.06em] uppercase hover:bg-[#363636] transition-colors cursor-pointer"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => respond("denied")}
          className="h-9 px-5 rounded-[2px] border border-ink-black/30 text-ink-black font-sans text-[11px] font-medium tracking-[0.06em] uppercase hover:border-ink-black transition-colors cursor-pointer"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
