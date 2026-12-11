import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import Image from "next/image";
import type { RowDataPacket } from "mysql2";
import { getAdminSession } from "@/lib/admin-auth";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { hasStorefrontToken } from "@/lib/fourthwall";
import { fetchAllProducts } from "@/lib/catalog-server";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import {
  AdminSettingsClient,
  type ProductImageOverrideItem,
} from "@/components/AdminSettingsClient";
import {
  DEFAULT_ANNOUNCEMENTS,
  type AnnouncementItem,
} from "@/lib/announcements";

interface OrderRow extends RowDataPacket {
  id: number;
  fourthwall_order_id: string;
  customer_email: string | null;
  customer_name: string | null;
  total: number;
  currency: string;
  status: string;
  created_at: Date;
}

interface FunnelRow extends RowDataPacket {
  event_name: string;
  total_count: number;
}

interface EventRow extends RowDataPacket {
  id: number;
  event_name: string;
  product_slug: string | null;
  value: number | null;
  currency: string | null;
  created_at: Date;
}

interface CustomerRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  city: string | null;
  country: string | null;
  created_at: Date;
}

interface MessageRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  order_number: string | null;
  subject: string;
  message: string;
  created_at: Date;
}

interface SubscriberRow extends RowDataPacket {
  id: number;
  email: string;
  created_at: Date;
}

async function AdminDashboardContent() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const mysqlReady = isMysqlConfigured();
  const tokenReady = hasStorefrontToken();
  const webhookReady = Boolean(process.env.FOURTHWALL_WEBHOOK_SECRET);
  const { products: liveProducts } = await fetchAllProducts();

  let orders: OrderRow[] = [];
  let recentEvents: EventRow[] = [];
  let customers: CustomerRow[] = [];
  let messages: MessageRow[] = [];
  let subscribers: SubscriberRow[] = [];
  let initialAnnouncements: AnnouncementItem[] = DEFAULT_ANNOUNCEMENTS;
  let initialOverrides: ProductImageOverrideItem[] = [];
  const funnelCounts: Record<string, number> = {
    ViewContent: 0,
    AddToCart: 0,
    InitiateCheckout: 0,
    Purchase: 0,
  };
  let totalRevenue = 0;

  if (mysqlReady) {
    try {
      await ensureTables();
      const pool = getPool();

      const [orderRows] = await pool.query<OrderRow[]>(
        "SELECT id, fourthwall_order_id, customer_email, customer_name, total, currency, status, created_at FROM orders ORDER BY created_at DESC LIMIT 25"
      );
      orders = orderRows;
      totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);

      const [funnelRows] = await pool.query<FunnelRow[]>(
        "SELECT event_name, COUNT(*) AS total_count FROM analytics_events GROUP BY event_name"
      );
      for (const row of funnelRows) {
        funnelCounts[row.event_name] = Number(row.total_count || 0);
      }

      const [eventRows] = await pool.query<EventRow[]>(
        "SELECT id, event_name, product_slug, value, currency, created_at FROM analytics_events ORDER BY created_at DESC LIMIT 15"
      );
      recentEvents = eventRows;

      const [settingRows] = await pool.query<RowDataPacket[]>(
        "SELECT setting_value FROM store_settings WHERE setting_key = 'announcement_bar' LIMIT 1"
      );
      if (settingRows[0]?.setting_value) {
        const parsed = JSON.parse(
          settingRows[0].setting_value as string
        ) as AnnouncementItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          initialAnnouncements = parsed;
        }
      }

      const [overrideRows] = await pool.query<RowDataPacket[]>(
        "SELECT id, product_slug, image_url, alt_text FROM product_image_overrides ORDER BY product_slug ASC, id DESC"
      );
      initialOverrides = overrideRows as ProductImageOverrideItem[];

      const [custRows] = await pool.query<CustomerRow[]>(
        "SELECT id, name, email, city, country, created_at FROM customers ORDER BY created_at DESC LIMIT 25"
      );
      customers = custRows;

      const [msgRows] = await pool.query<MessageRow[]>(
        "SELECT id, name, email, order_number, subject, message, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 25"
      );
      messages = msgRows;

      const [subRows] = await pool.query<SubscriberRow[]>(
        "SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 50"
      );
      subscribers = subRows;
    } catch {
      // Handled gracefully below
    }
  }

  return (
    <div className="min-h-screen bg-paper-ivory text-ink-black">
      {/* Admin Header */}
      <header className="border-b border-hairline px-5 sm:px-10 lg:px-14 py-4 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <Link href="/">
            <Image
              src="/brand-assets/logo/themooderalogo.png"
              alt="The Mood Era"
              width={110}
              height={68}
              className="h-9 w-auto object-contain"
            />
          </Link>
          <span className="text-[11px] font-sans font-medium tracking-[0.12em] uppercase text-ink-black/55">
            Orders &amp; Analytics
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-[12px] text-ink-black/65">
            {session.email}
          </span>
          <AdminLogoutButton />
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-10 sm:py-12 space-y-12">
        {/* Integration Status */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-hairline pb-8">
          <div className="bg-soft-grey p-5">
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-ink-black/55">
              MySQL Database
            </p>
            <p className="mt-1.5 font-serif text-2xl">
              {mysqlReady ? "Connected" : "Pending Setup"}
            </p>
          </div>
          <div className="bg-soft-grey p-5">
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-ink-black/55">
              Fourthwall Storefront API
            </p>
            <p className="mt-1.5 font-serif text-2xl">
              {tokenReady ? "Live Catalog & Cart" : "Awaiting Token"}
            </p>
          </div>
          <div className="bg-soft-grey p-5">
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-ink-black/55">
              Fourthwall Order Webhook
            </p>
            <p className="mt-1.5 font-serif text-2xl">
              {webhookReady ? "Verified Active" : "Awaiting Secret"}
            </p>
          </div>
        </section>

        {/* Conversion Funnel & Revenue */}
        <section>
          <h1 className="font-serif text-3xl sm:text-4xl mb-6">
            Storefront <span className="italic">Performance</span>
          </h1>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="border border-hairline p-5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
                Gross Revenue
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums">
                ${totalRevenue.toFixed(2)}
              </p>
            </div>
            <div className="border border-hairline p-5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
                Product Views
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums">
                {funnelCounts.ViewContent}
              </p>
            </div>
            <div className="border border-hairline p-5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
                Add to Bag
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums">
                {funnelCounts.AddToCart}
              </p>
            </div>
            <div className="border border-hairline p-5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
                Checkout Started
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums">
                {funnelCounts.InitiateCheckout}
              </p>
            </div>
            <div className="border border-hairline p-5">
              <p className="text-[11px] uppercase tracking-[0.08em] text-vintage-cherry">
                Verified Orders
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums">
                {orders.length}
              </p>
            </div>
          </div>
        </section>

        {/* Orders Table */}
        <section>
          <h2 className="font-serif text-3xl mb-5">Recent Orders</h2>
          {orders.length === 0 ? (
            <p className="text-[13px] text-ink-black/65 border-t border-b border-hairline py-8">
              No orders recorded yet. Orders appear here automatically when
              Fourthwall sends verified <code className="font-mono">ORDER_PLACED</code>{" "}
              webhooks to <code className="font-mono">/api/webhooks/fourthwall</code>.
            </p>
          ) : (
            <div className="overflow-x-auto border-t border-hairline">
              <table className="w-full text-left text-[13px] font-sans">
                <thead>
                  <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/55">
                    <th className="py-3 pr-4">Order ID</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3.5 pr-4 font-mono text-[12px]">
                        {order.fourthwall_order_id}
                      </td>
                      <td className="py-3.5 pr-4">
                        {order.customer_name || order.customer_email || "—"}
                      </td>
                      <td className="py-3.5 pr-4 uppercase text-[11px] tracking-[0.06em]">
                        {order.status}
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums">
                        {order.currency} ${Number(order.total).toFixed(2)}
                      </td>
                      <td className="py-3.5 text-ink-black/65">
                        {new Date(order.created_at).toLocaleDateString("en-US")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Analytics Events */}
        <section>
          <h2 className="font-serif text-3xl mb-5">Recent Funnel Events</h2>
          {recentEvents.length === 0 ? (
            <p className="text-[13px] text-ink-black/65 border-t border-b border-hairline py-8">
              No analytics events recorded yet. Events are logged automatically as
              visitors view products, add items to bag, and begin checkout.
            </p>
          ) : (
            <div className="overflow-x-auto border-t border-hairline">
              <table className="w-full text-left text-[13px] font-sans">
                <thead>
                  <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/55">
                    <th className="py-3 pr-4">Event</th>
                    <th className="py-3 pr-4">Product</th>
                    <th className="py-3 pr-4">Value</th>
                    <th className="py-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {recentEvents.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-3 pr-4 font-medium">{ev.event_name}</td>
                      <td className="py-3 pr-4 text-ink-black/75">
                        {ev.product_slug || "—"}
                      </td>
                      <td className="py-3 pr-4 tabular-nums">
                        {ev.value != null
                          ? `${ev.currency || "USD"} $${Number(ev.value).toFixed(2)}`
                          : "—"}
                      </td>
                      <td className="py-3 text-ink-black/65">
                        {new Date(ev.created_at).toLocaleString("en-US")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Live Catalog Overview */}
        <section>
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-serif text-3xl">
              Live Products ({liveProducts.length})
            </h2>
            <Link
              href="/shop"
              className="text-[12px] font-medium uppercase tracking-[0.06em] underline underline-offset-4 hover:text-vintage-cherry"
            >
              View Storefront
            </Link>
          </div>
          <div className="overflow-x-auto border-t border-hairline">
            <table className="w-full text-left text-[13px] font-sans">
              <thead>
                <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/55">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Collection</th>
                  <th className="py-3 pr-4">Variants</th>
                  <th className="py-3">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {liveProducts.map((prod) => (
                  <tr key={prod.id}>
                    <td className="py-3 pr-4 font-medium">
                      <Link
                        href={`/products/${prod.slug}`}
                        className="hover:text-vintage-cherry"
                      >
                        {prod.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-ink-black/70">
                      {prod.collectionLabel}
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {prod.variants.length}
                    </td>
                    <td className="py-3 tabular-nums">
                      ${prod.variants[0]?.unitPrice.value.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Registered Customers & Contact Messages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <section>
            <h2 className="font-serif text-3xl mb-4">
              Customers ({customers.length})
            </h2>
            {customers.length === 0 ? (
              <p className="text-[13px] text-ink-black/65 border-t border-b border-hairline py-6">
                No registered customer profiles yet.
              </p>
            ) : (
              <div className="overflow-x-auto border-t border-hairline">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/55">
                      <th className="py-2.5 pr-4">Name</th>
                      <th className="py-2.5 pr-4">Email</th>
                      <th className="py-2.5">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-4 font-medium">{c.name}</td>
                        <td className="py-2.5 pr-4 text-ink-black/75">
                          {c.email}
                        </td>
                        <td className="py-2.5 text-ink-black/60">
                          {[c.city, c.country].filter(Boolean).join(", ") || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section>
            <h2 className="font-serif text-3xl mb-4">
              Customer Messages ({messages.length})
            </h2>
            {messages.length === 0 ? (
              <p className="text-[13px] text-ink-black/65 border-t border-b border-hairline py-6">
                No contact form messages yet.
              </p>
            ) : (
              <div className="divide-y divide-hairline border-t border-hairline">
                {messages.map((m) => (
                  <div key={m.id} className="py-3.5 space-y-1 text-[13px]">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium">{m.subject}</span>
                      <span className="text-[11px] text-ink-black/55">
                        {new Date(m.created_at).toLocaleDateString("en-US")}
                      </span>
                    </div>
                    <p className="text-[12px] text-ink-black/65">
                      {m.name} ({m.email})
                      {m.order_number ? ` · Order ${m.order_number}` : ""}
                    </p>
                    <p className="text-ink-black/80">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Newsletter Subscribers */}
        <section>
          <h2 className="font-serif text-3xl mb-4">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          {subscribers.length === 0 ? (
            <p className="text-[13px] text-ink-black/65 border-t border-b border-hairline py-6">
              No newsletter subscribers yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 border-t border-hairline pt-4">
              {subscribers.map((s) => (
                <span
                  key={s.id}
                  className="px-3 py-1.5 bg-soft-grey text-[12px] font-sans text-ink-black"
                >
                  {s.email}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Storefront Controls: Announcement Bar & Custom Product Images */}
        <AdminSettingsClient
          initialAnnouncements={initialAnnouncements}
          products={liveProducts.map((p) => ({
            slug: p.slug,
            name: p.name,
          }))}
          initialOverrides={initialOverrides}
        />
      </main>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper-ivory text-ink-black flex items-center justify-center text-[13px]">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
