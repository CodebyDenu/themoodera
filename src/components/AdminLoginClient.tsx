"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";

export function AdminLoginClient({ mysqlReady }: { mysqlReady: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper-ivory text-ink-black flex flex-col justify-center px-5 py-12">
      <div className="max-w-md w-full mx-auto">
        <div className="mb-10 text-center">
          <Link href="/" className="inline-block mb-6">
            <Image
              src="/brand-assets/logo/themooderalogo.png"
              alt="The Mood Era"
              width={140}
              height={86}
              className="h-14 w-auto object-contain mx-auto"
            />
          </Link>
          <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
            STORE ADMIN
          </p>
          <h1 className="font-serif text-4xl leading-tight">Admin Sign In</h1>
        </div>

        {!mysqlReady ? (
          <div className="border border-hairline bg-soft-grey p-6 space-y-3 text-[13px] font-sans">
            <p className="font-medium text-ink-black">
              MySQL database is not configured yet.
            </p>
            <p className="text-ink-black/75 leading-relaxed">
              Configure MySQL in <code className="font-mono">.env.local</code>{" "}
              to enable admin authentication.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-sans font-medium tracking-[0.08em] uppercase text-ink-black/70 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@themoodera.com"
                className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />
            </div>

            <div>
              <label className="block text-[11px] font-sans font-medium tracking-[0.08em] uppercase text-ink-black/70 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full h-[48px] px-4 rounded-[2px] border border-ink-black/25 bg-paper-ivory text-[13px] focus:outline-none focus:border-ink-black"
              />
            </div>

            {error && (
              <p className="text-[12px] font-sans text-vintage-cherry">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="purchase"
              disabled={loading}
              className="w-full mt-2"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-[12px] font-sans text-ink-black/60 hover:text-ink-black underline underline-offset-4"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
