"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export interface CustomerProfileData {
  id: number;
  email: string;
  name: string;
  address_line1: string | null;
  city: string | null;
  country: string | null;
  postal_code: string | null;
}

export interface CustomerOrderItem {
  id: number;
  fourthwall_order_id: string;
  total: number;
  currency: string;
  status: string;
  created_at: string;
}

interface AccountClientProps {
  customer: CustomerProfileData | null;
  orders: CustomerOrderItem[];
}

export function AccountClient({ customer, orders }: AccountClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState(customer?.name ?? "");
  const [addressLine1, setAddressLine1] = useState(
    customer?.address_line1 ?? ""
  );
  const [city, setCity] = useState(customer?.city ?? "");
  const [country, setCountry] = useState(customer?.country ?? "");
  const [postalCode, setPostalCode] = useState(customer?.postal_code ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "login" ? "/api/account/login" : "/api/account/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { email, password } : { name, email, password }
        ),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          addressLine1,
          city,
          country,
          postalCode,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not update profile.");
      } else {
        setMessage("Profile saved.");
        router.refresh();
      }
    } catch {
      setError("Network error saving profile.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/account/logout", { method: "POST" });
    router.refresh();
  }

  if (!customer) {
    return (
      <div className="max-w-md mx-auto px-5 py-14 sm:py-20">
        <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
          THE MOOD ERA · ACCOUNT
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-tight mb-3">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </h1>
        <p className="font-sans text-[13px] text-ink-black/70 mb-8">
          {mode === "login"
            ? "Sign in to view your saved shipping details and order history."
            : "Optional account to save your shipping address and track orders. Guest checkout is always available."}
        </p>

        <div className="flex border-b border-hairline mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`pb-2.5 pr-6 text-[12px] font-medium uppercase tracking-[0.08em] border-b cursor-pointer ${
              mode === "login"
                ? "border-vintage-cherry text-vintage-cherry"
                : "border-transparent text-ink-black/55"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`pb-2.5 px-6 text-[12px] font-medium uppercase tracking-[0.08em] border-b cursor-pointer ${
              mode === "register"
                ? "border-vintage-cherry text-vintage-cherry"
                : "border-transparent text-ink-black/55"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
            />
          </div>

          {error && (
            <p className="text-[12px] font-sans text-vintage-cherry">{error}</p>
          )}

          <Button
            type="submit"
            variant="purchase"
            disabled={loading}
            className="w-full"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-12 sm:py-16">
      <div className="border-b border-hairline pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
            CUSTOMER PROFILE
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl leading-tight">
            Hello, <span className="italic">{customer.name}</span>
          </h1>
          <p className="text-[13px] text-ink-black/65 mt-1">{customer.email}</p>
        </div>

        <div className="flex items-center gap-3">
          <Button href="/shop" variant="secondary">
            Continue Shopping
          </Button>
          <Button variant="purchase" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Saved Profile & Shipping Address */}
        <section className="lg:col-span-5">
          <h2 className="font-serif text-2xl sm:text-3xl mb-5">
            Profile &amp; Shipping Details
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-[46px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
                Address Line
              </label>
              <input
                type="text"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                placeholder="Street address"
                className="w-full h-[46px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-[46px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full h-[46px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-black/65 mb-1.5">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-[46px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />
            </div>

            {error && (
              <p className="text-[12px] text-vintage-cherry">{error}</p>
            )}
            {message && (
              <p className="text-[12px] text-forest-green">{message}</p>
            )}

            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? "Saving..." : "Save Details"}
            </Button>
          </form>
        </section>

        {/* Right: Order History */}
        <section className="lg:col-span-7">
          <h2 className="font-serif text-2xl sm:text-3xl mb-5">
            Order History
          </h2>
          {orders.length === 0 ? (
            <div className="border-t border-b border-hairline py-10 space-y-3">
              <p className="text-[14px] text-ink-black/75">
                No orders found under <span className="font-medium">{customer.email}</span> yet.
              </p>
              <Link
                href="/shop"
                className="inline-block text-[12px] font-medium uppercase tracking-[0.08em] underline underline-offset-4 text-vintage-cherry"
              >
                Explore Holiday Collection
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto border-t border-hairline">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/55">
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3.5 pr-4 font-mono text-[12px]">
                        {ord.fourthwall_order_id}
                      </td>
                      <td className="py-3.5 pr-4 uppercase text-[11px] tracking-[0.06em]">
                        {ord.status}
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums">
                        {ord.currency} ${Number(ord.total).toFixed(2)}
                      </td>
                      <td className="py-3.5 text-ink-black/65">
                        {new Date(ord.created_at).toLocaleDateString("en-US")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
