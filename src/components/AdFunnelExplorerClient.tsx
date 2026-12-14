"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

interface FunnelStats {
  landed: number;
  viewList: number;
  viewProduct: number;
  addToCart: number;
  viewCart: number;
  beginCheckout: number;
}

interface CampaignRow {
  campaign: string;
  term: string;
  sessions: number;
  productViews: number;
  addToCarts: number;
  checkouts: number;
}

interface JourneyEvent {
  eventName: string;
  pagePath: string | null;
  productSlug: string | null;
  variantLabel: string | null;
  value: number | null;
  currency: string | null;
  createdAt: string;
}

interface VisitorJourney {
  sessionId: string;
  trafficSource: string;
  hasGclid: boolean;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  deviceType: string;
  startedAt: string;
  lastActiveAt: string;
  durationSeconds: number;
  furthestStep: string;
  events: JourneyEvent[];
}

interface FunnelApiResponse {
  configured: boolean;
  avgTimeSeconds?: number;
  funnel: FunnelStats;
  campaigns: CampaignRow[];
  journeys: VisitorJourney[];
}

function formatDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return "< 5s";
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

const STEP_LABELS: Record<string, string> = {
  PageView: "Landed / Page View",
  ViewItemList: "Browsed Shop / Collection",
  SelectItem: "Clicked Product Card",
  ViewContent: "Viewed Product Page",
  AddToCart: "Added to Bag",
  RemoveFromCart: "Removed from Bag",
  ViewCart: "Opened Bag",
  InitiateCheckout: "Started Checkout",
};

export function AdFunnelExplorerClient() {
  const [source, setSource] = useState<"google_ads" | "meta_ads" | "all">(
    "google_ads"
  );
  const [range, setRange] = useState<"24h" | "7d" | "30d" | "all">("7d");
  const [data, setData] = useState<FunnelApiResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/ad-funnel?source=${encodeURIComponent(source)}&range=${encodeURIComponent(range)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        setData((await res.json()) as FunnelApiResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [source, range]);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/ad-funnel?source=${encodeURIComponent(source)}&range=${encodeURIComponent(range)}`,
      { cache: "no-store" }
    )
      .then((res) => (res.ok ? (res.json() as Promise<FunnelApiResponse>) : null))
      .then((json) => {
        if (active && json) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [source, range]);

  const funnel = data?.funnel ?? {
    landed: 0,
    viewList: 0,
    viewProduct: 0,
    addToCart: 0,
    viewCart: 0,
    beginCheckout: 0,
  };

  const steps = [
    { key: "landed", label: "1. Ad Click Landed", count: funnel.landed },
    { key: "viewList", label: "2. Shop / List Viewed", count: funnel.viewList },
    { key: "viewProduct", label: "3. Product Viewed", count: funnel.viewProduct },
    { key: "addToCart", label: "4. Added to Bag", count: funnel.addToCart },
    { key: "viewCart", label: "5. Bag Viewed", count: funnel.viewCart },
    {
      key: "beginCheckout",
      label: "6. Checkout Started",
      count: funnel.beginCheckout,
    },
  ];

  const maxCount = Math.max(funnel.landed, 1);

  return (
    <div className="min-h-screen bg-paper-ivory text-ink-black font-sans">
      <header className="border-b border-hairline bg-paper-ivory">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-1">
              THE MOOD ERA · LIVE FUNNEL EXPLORER
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl leading-tight">
              Paid Ad Click <span className="italic">Funnel Exploration</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Traffic source"
              value={source}
              onChange={(e) =>
                setSource(e.target.value as "google_ads" | "meta_ads" | "all")
              }
              className="h-10 px-3 border border-hairline bg-paper-ivory text-[13px] font-medium focus:outline-none focus:border-ink-black"
            >
              <option value="google_ads">Google Ads</option>
              <option value="meta_ads">Meta Ads</option>
              <option value="all">All Paid Traffic</option>
            </select>

            <select
              aria-label="Date range"
              value={range}
              onChange={(e) =>
                setRange(e.target.value as "24h" | "7d" | "30d" | "all")
              }
              className="h-10 px-3 border border-hairline bg-paper-ivory text-[13px] font-medium focus:outline-none focus:border-ink-black"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>

            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="h-10 px-4 bg-ink-black text-paper-ivory text-[12px] font-medium tracking-[0.06em] uppercase inline-flex items-center gap-2 hover:bg-vintage-cherry transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-10">
        {/* Funnel Exploration Bars */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-serif text-2xl">Conversion Funnel</h2>
            <div className="flex items-center gap-4 text-[12px] text-ink-black/70">
              <span>
                Avg. Time on Site:{" "}
                <strong className="text-ink-black">
                  {formatDuration(data?.avgTimeSeconds ?? 0)}
                </strong>
              </span>
              <span className="hidden sm:inline text-ink-black/50">
                Unique visitor sessions per step
              </span>
            </div>
          </div>

          <div className="border border-hairline bg-soft-grey/40 p-5 sm:p-6 space-y-4">
            {steps.map((step, idx) => {
              const pctOfTop =
                funnel.landed > 0
                  ? Math.round((step.count / funnel.landed) * 100)
                  : 0;
              const prevCount = idx === 0 ? step.count : steps[idx - 1].count;
              const dropOff =
                idx > 0 && prevCount > 0
                  ? Math.round(((prevCount - step.count) / prevCount) * 100)
                  : 0;
              const widthPct = Math.max(
                step.count > 0 ? 4 : 0,
                Math.round((step.count / maxCount) * 100)
              );

              return (
                <div key={step.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink-black">
                      {step.label}
                    </span>
                    <div className="flex items-center gap-3 tabular-nums">
                      {idx > 0 && prevCount > 0 && (
                        <span className="text-[11px] text-vintage-cherry">
                          -{dropOff}% drop-off
                        </span>
                      )}
                      <span className="font-semibold text-ink-black">
                        {step.count}
                      </span>
                      <span className="text-[11px] text-ink-black/60 w-10 text-right">
                        {pctOfTop}%
                      </span>
                    </div>
                  </div>
                  <div className="h-3 w-full bg-ink-black/10 overflow-hidden">
                    <div
                      className="h-full bg-vintage-cherry transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Search Keyword & Campaign Breakdown */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-serif text-2xl">
              Triggered Search Terms &amp; Campaigns
            </h2>
            <p className="text-[12px] text-ink-black/60">
              From Google Ads <code className="font-mono">utm_term=&#123;keyword&#125;</code>
            </p>
          </div>
          <div className="border border-hairline overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-hairline bg-soft-grey/60 text-[11px] uppercase tracking-[0.08em] text-ink-black/70">
                  <th className="py-3 px-4 font-medium">
                    Triggered Search Term
                  </th>
                  <th className="py-3 px-4 font-medium">Campaign</th>
                  <th className="py-3 px-4 font-medium text-right">Sessions</th>
                  <th className="py-3 px-4 font-medium text-right">
                    Product Views
                  </th>
                  <th className="py-3 px-4 font-medium text-right">
                    Add to Bag
                  </th>
                  <th className="py-3 px-4 font-medium text-right">
                    Checkouts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {!data?.campaigns?.length ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 px-4 text-center text-ink-black/60"
                    >
                      No paid ad sessions recorded yet for this filter. Test
                      with{" "}
                      <code className="font-mono text-[12px]">
                        /shop?gclid=test123&amp;utm_term=womens+christmas+sweatshirt
                      </code>
                      .
                    </td>
                  </tr>
                ) : (
                  data.campaigns.map((c, idx) => (
                    <tr key={`${c.campaign}-${c.term}-${idx}`}>
                      <td className="py-3 px-4 font-semibold text-vintage-cherry">
                        {c.term === "—" ? "(no utm_term)" : c.term}
                      </td>
                      <td className="py-3 px-4 text-ink-black/75">
                        {c.campaign}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {c.sessions}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {c.productViews}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {c.addToCarts}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold text-forest-green">
                        {c.checkouts}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Individual Visitor Journeys */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-serif text-2xl">
              Visitor Journeys ({data?.journeys?.length ?? 0})
            </h2>
            <p className="text-[12px] text-ink-black/60">
              Latest 60 anonymous paid-click sessions
            </p>
          </div>

          {!data?.journeys?.length ? (
            <div className="border border-hairline p-8 text-center text-[13px] text-ink-black/60">
              Waiting for incoming Google Ads clicks (`gclid`, `gbraid`,
              `wbraid`, or `utm_source=google`).
            </div>
          ) : (
            <div className="space-y-4">
              {data.journeys.map((j) => (
                <div
                  key={j.sessionId}
                  className="border border-hairline p-4 sm:p-5 bg-paper-ivory space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="font-mono font-semibold text-ink-black">
                        {j.sessionId}
                      </span>
                      <span className="px-2 py-0.5 bg-soft-grey text-[11px] uppercase tracking-[0.06em]">
                        {j.deviceType}
                      </span>
                      {j.hasGclid && (
                        <span className="px-2 py-0.5 bg-forest-green text-paper-ivory text-[10px] uppercase tracking-[0.06em]">
                          GCLID
                        </span>
                      )}
                      {j.utmTerm && (
                        <span className="px-2 py-0.5 bg-vintage-cherry text-paper-ivory text-[11px] font-medium">
                          Triggered: &ldquo;{j.utmTerm.replace(/\+/g, " ")}&rdquo;
                        </span>
                      )}
                      {j.utmCampaign && (
                        <span className="text-ink-black/70">
                          Campaign: <strong>{j.utmCampaign}</strong>
                        </span>
                      )}
                    </div>

                    <div className="text-[12px] text-ink-black/70 flex flex-wrap items-center gap-3">
                      <span className="px-2 py-0.5 border border-hairline bg-soft-grey/50 text-ink-black font-medium tabular-nums">
                        Time: {formatDuration(j.durationSeconds)}
                      </span>
                      <span>
                        Furthest:{" "}
                        <strong className="text-vintage-cherry">
                          {STEP_LABELS[j.furthestStep] || j.furthestStep}
                        </strong>
                      </span>
                      <span>
                        {new Date(j.lastActiveAt).toLocaleString("en-GB", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {j.events.map((ev, idx) => (
                      <div
                        key={`${j.sessionId}-${idx}`}
                        className="text-[11px] border border-hairline px-2.5 py-1.5 bg-soft-grey/40"
                      >
                        <span className="font-medium text-ink-black">
                          {STEP_LABELS[ev.eventName] || ev.eventName}
                        </span>
                        {ev.productSlug && (
                          <span className="text-ink-black/70">
                            {" "}
                            · {ev.productSlug}
                          </span>
                        )}
                        {ev.pagePath && !ev.productSlug && (
                          <span className="text-ink-black/60">
                            {" "}
                            ({ev.pagePath})
                          </span>
                        )}
                        {typeof ev.value === "number" && (
                          <span className="text-forest-green font-medium">
                            {" "}
                            · {ev.currency} {ev.value.toFixed(2)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
