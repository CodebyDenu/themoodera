"use client";

import React, { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getChristmasTimeLeft(): TimeLeft {
  const now = new Date();
  const year =
    now.getMonth() === 11 && now.getDate() > 25
      ? now.getFullYear() + 1
      : now.getFullYear();
  const target = new Date(year, 11, 25, 23, 59, 59);
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function ChristmasCountdown({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTime(getChristmasTimeLeft());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!time || time.expired) {
    return compact ? (
      <span className="inline-block min-w-[132px]" aria-hidden="true" />
    ) : null;
  }

  const formatted = `${time.days}d : ${pad(time.hours)}h : ${pad(time.minutes)}m : ${pad(time.seconds)}s`;

  if (compact) {
    return (
      <span className="font-mono text-[11px] tracking-[0.06em] tabular-nums">
        {formatted}
      </span>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-sans tracking-[0.06em] uppercase text-vintage-cherry">
      <span className="font-semibold">Holiday Offer · Valid Until Christmas Day</span>
      <span className="text-ink-black/35">|</span>
      <span className="font-mono font-medium tabular-nums text-ink-black">
        {formatted}
      </span>
    </div>
  );
}
