import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { isMysqlConfigured } from "@/lib/db";
import { AdminLoginClient } from "@/components/AdminLoginClient";

async function AdminLoginContent() {
  await connection();
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return <AdminLoginClient mysqlReady={isMysqlConfigured()} />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper-ivory text-ink-black flex items-center justify-center text-[13px]">
          Loading...
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
