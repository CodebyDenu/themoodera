import React, { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { StripeSandboxClient } from "@/components/StripeSandboxClient";

export const metadata: Metadata = {
  title: "Stripe Sandbox GA4 Validation — The Mood Era",
  robots: { index: false, follow: false },
};

async function AuthenticatedSandbox() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return <StripeSandboxClient adminEmail={session.email} />;
}

export default function StripeSandboxPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper-ivory flex items-center justify-center font-sans text-[13px] text-ink-black/60">
          Verifying admin session...
        </div>
      }
    >
      <AuthenticatedSandbox />
    </Suspense>
  );
}
