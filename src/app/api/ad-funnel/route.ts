import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";

const ALLOWED_FUNNEL_EVENTS = new Set([
  "PageView",
  "ViewItemList",
  "SelectItem",
  "ViewContent",
  "AddToCart",
  "RemoveFromCart",
  "ViewCart",
  "InitiateCheckout",
  "Heartbeat",
]);

interface FunnelRow extends RowDataPacket {
  id: number;
  session_id: string;
  traffic_source: string;
  has_gclid: number;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  event_name: string;
  page_path: string | null;
  product_slug: string | null;
  variant_label: string | null;
  value: number | null;
  currency: string | null;
  device_type: string | null;
  created_at: Date;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      trafficSource?: string;
      hasGclid?: boolean;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      utmContent?: string;
      utmTerm?: string;
      eventName?: string;
      pagePath?: string;
      productSlug?: string;
      variantLabel?: string;
      value?: number;
      currency?: string;
      deviceType?: string;
    };

    if (
      !body.sessionId ||
      !body.eventName ||
      !ALLOWED_FUNNEL_EVENTS.has(body.eventName)
    ) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (!isMysqlConfigured()) {
      return NextResponse.json({ ok: true, persisted: false });
    }

    await ensureTables();
    const pool = getPool();
    await pool.query(
      `INSERT INTO ad_funnel_events
        (session_id, traffic_source, has_gclid, utm_source, utm_medium, utm_campaign, utm_content, utm_term, event_name, page_path, product_slug, variant_label, value, currency, device_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.sessionId.slice(0, 128),
        (body.trafficSource || "organic").slice(0, 32),
        body.hasGclid ? 1 : 0,
        body.utmSource ? body.utmSource.slice(0, 128) : null,
        body.utmMedium ? body.utmMedium.slice(0, 128) : null,
        body.utmCampaign ? body.utmCampaign.slice(0, 255) : null,
        body.utmContent ? body.utmContent.slice(0, 255) : null,
        body.utmTerm ? body.utmTerm.slice(0, 255) : null,
        body.eventName,
        body.pagePath ? body.pagePath.slice(0, 255) : null,
        body.productSlug ? body.productSlug.slice(0, 255) : null,
        body.variantLabel ? body.variantLabel.slice(0, 255) : null,
        typeof body.value === "number" ? body.value : null,
        (body.currency || "GBP").slice(0, 10),
        body.deviceType === "mobile" ? "mobile" : "desktop",
      ]
    );

    return NextResponse.json({ ok: true, persisted: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const source = searchParams.get("source") || "google_ads";
  const range = searchParams.get("range") || "7d";

  if (!isMysqlConfigured()) {
    return NextResponse.json({
      configured: false,
      funnel: {
        landed: 0,
        viewList: 0,
        viewProduct: 0,
        addToCart: 0,
        viewCart: 0,
        beginCheckout: 0,
      },
      campaigns: [],
      journeys: [],
    });
  }

  try {
    await ensureTables();
    const pool = getPool();

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (source !== "all") {
      conditions.push("traffic_source = ?");
      params.push(source);
    }

    if (range === "24h") {
      conditions.push("created_at >= NOW() - INTERVAL 1 DAY");
    } else if (range === "7d") {
      conditions.push("created_at >= NOW() - INTERVAL 7 DAY");
    } else if (range === "30d") {
      conditions.push("created_at >= NOW() - INTERVAL 30 DAY");
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await pool.query<FunnelRow[]>(
      `SELECT id, session_id, traffic_source, has_gclid, utm_source, utm_medium, utm_campaign, utm_content, utm_term, event_name, page_path, product_slug, variant_label, value, currency, device_type, created_at
       FROM ad_funnel_events
       ${whereSql}
       ORDER BY created_at DESC, id DESC
       LIMIT 2000`,
      params
    );

    const sessionsByStep = {
      landed: new Set<string>(),
      viewList: new Set<string>(),
      viewProduct: new Set<string>(),
      addToCart: new Set<string>(),
      viewCart: new Set<string>(),
      beginCheckout: new Set<string>(),
    };

    const campaignMap = new Map<
      string,
      {
        campaign: string;
        term: string;
        sessions: Set<string>;
        products: Set<string>;
        carts: Set<string>;
        checkouts: Set<string>;
      }
    >();

    const journeyMap = new Map<
      string,
      {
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
        events: Array<{
          eventName: string;
          pagePath: string | null;
          productSlug: string | null;
          variantLabel: string | null;
          value: number | null;
          currency: string | null;
          createdAt: string;
        }>;
      }
    >();

    const stepRank: Record<string, number> = {
      PageView: 1,
      ViewItemList: 2,
      SelectItem: 2,
      ViewContent: 3,
      AddToCart: 4,
      RemoveFromCart: 4,
      ViewCart: 5,
      InitiateCheckout: 6,
    };

    // Process oldest-to-newest for chronological journey timelines
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i];
      sessionsByStep.landed.add(r.session_id);
      if (r.event_name === "ViewItemList" || r.event_name === "SelectItem") {
        sessionsByStep.viewList.add(r.session_id);
      } else if (r.event_name === "ViewContent") {
        sessionsByStep.viewProduct.add(r.session_id);
      } else if (r.event_name === "AddToCart") {
        sessionsByStep.addToCart.add(r.session_id);
      } else if (r.event_name === "ViewCart") {
        sessionsByStep.viewCart.add(r.session_id);
      } else if (r.event_name === "InitiateCheckout") {
        sessionsByStep.beginCheckout.add(r.session_id);
      }

      const campKey = `${r.utm_campaign || "(untagged)"}::${r.utm_term || ""}`;
      if (!campaignMap.has(campKey)) {
        campaignMap.set(campKey, {
          campaign: r.utm_campaign || "(untagged)",
          term: r.utm_term || "—",
          sessions: new Set(),
          products: new Set(),
          carts: new Set(),
          checkouts: new Set(),
        });
      }
      const cEntry = campaignMap.get(campKey)!;
      cEntry.sessions.add(r.session_id);
      if (r.event_name === "ViewContent") cEntry.products.add(r.session_id);
      if (r.event_name === "AddToCart") cEntry.carts.add(r.session_id);
      if (r.event_name === "InitiateCheckout") cEntry.checkouts.add(r.session_id);

      const ts = new Date(r.created_at).toISOString();
      if (!journeyMap.has(r.session_id)) {
        journeyMap.set(r.session_id, {
          sessionId: r.session_id,
          trafficSource: r.traffic_source,
          hasGclid: r.has_gclid === 1,
          utmSource: r.utm_source,
          utmMedium: r.utm_medium,
          utmCampaign: r.utm_campaign,
          utmTerm: r.utm_term,
          deviceType: r.device_type || "desktop",
          startedAt: ts,
          lastActiveAt: ts,
          durationSeconds: 0,
          furthestStep: r.event_name,
          events: [],
        });
      }
      const j = journeyMap.get(r.session_id)!;
      j.lastActiveAt = ts;
      j.durationSeconds = Math.max(
        0,
        Math.round(
          (new Date(j.lastActiveAt).getTime() -
            new Date(j.startedAt).getTime()) /
            1000
        )
      );
      if (!j.utmCampaign && r.utm_campaign) j.utmCampaign = r.utm_campaign;
      if (!j.utmTerm && r.utm_term) j.utmTerm = r.utm_term;
      if (r.has_gclid === 1) j.hasGclid = true;
      if ((stepRank[r.event_name] ?? 0) >= (stepRank[j.furthestStep] ?? 0)) {
        j.furthestStep = r.event_name;
      }
      if (r.event_name !== "Heartbeat") {
        j.events.push({
          eventName: r.event_name,
          pagePath: r.page_path,
          productSlug: r.product_slug,
          variantLabel: r.variant_label,
          value: r.value !== null ? Number(r.value) : null,
          currency: r.currency,
          createdAt: ts,
        });
      }
    }

    const journeys = Array.from(journeyMap.values())
      .sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt))
      .slice(0, 60);

    const avgTimeSeconds =
      journeys.length > 0
        ? Math.round(
            journeys.reduce((sum, j) => sum + j.durationSeconds, 0) /
              journeys.length
          )
        : 0;

    const campaigns = Array.from(campaignMap.values())
      .map((c) => ({
        campaign: c.campaign,
        term: c.term,
        sessions: c.sessions.size,
        productViews: c.products.size,
        addToCarts: c.carts.size,
        checkouts: c.checkouts.size,
      }))
      .sort((a, b) => b.sessions - a.sessions);

    return NextResponse.json({
      configured: true,
      avgTimeSeconds,
      funnel: {
        landed: sessionsByStep.landed.size,
        viewList: sessionsByStep.viewList.size,
        viewProduct: sessionsByStep.viewProduct.size,
        addToCart: sessionsByStep.addToCart.size,
        viewCart: sessionsByStep.viewCart.size,
        beginCheckout: sessionsByStep.beginCheckout.size,
      },
      campaigns,
      journeys,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load funnel data" }, { status: 500 });
  }
}
