import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import type { RowDataPacket } from "mysql2";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AccountClient,
  type CustomerOrderItem,
  type CustomerProfileData,
} from "@/components/AccountClient";
import { getCustomerSession } from "@/lib/customer-auth";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";

export const metadata: Metadata = {
  title: "Account — The Mood Era",
  description: "Manage your profile, saved shipping details, and orders.",
  robots: { index: false, follow: false },
};

interface CustomerRow extends RowDataPacket, CustomerProfileData {}
interface OrderRow extends RowDataPacket, CustomerOrderItem {}

async function AccountContent() {
  await connection();
  const session = await getCustomerSession();

  let customer: CustomerProfileData | null = null;
  let orders: CustomerOrderItem[] = [];

  if (session && isMysqlConfigured()) {
    try {
      await ensureTables();
      const pool = getPool();
      const [rows] = await pool.query<CustomerRow[]>(
        "SELECT id, email, name, address_line1, city, country, postal_code FROM customers WHERE id = ? LIMIT 1",
        [session.customerId]
      );
      if (rows[0]) {
        customer = rows[0];
        const [orderRows] = await pool.query<OrderRow[]>(
          "SELECT id, fourthwall_order_id, total, currency, status, created_at FROM orders WHERE customer_email = ? ORDER BY created_at DESC",
          [rows[0].email]
        );
        orders = orderRows.map((o) => ({
          ...o,
          created_at: new Date(o.created_at).toISOString(),
        }));
      }
    } catch {
      // handled gracefully
    }
  }

  return <AccountClient customer={customer} orders={orders} />;
}

export default function AccountPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-20 text-center text-[13px] text-ink-black/60">
              Loading account...
            </div>
          }
        >
          <AccountContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
