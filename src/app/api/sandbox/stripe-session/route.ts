import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { retrieveSandboxCheckoutSession } from "@/lib/stripe-sandbox";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id")?.trim();
  if (!sessionId || !sessionId.startsWith("cs_test_")) {
    return NextResponse.json(
      { error: "Valid cs_test_ session_id required." },
      { status: 400 }
    );
  }

  try {
    const verified = await retrieveSandboxCheckoutSession(sessionId);
    return NextResponse.json(verified);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not verify session.",
      },
      { status: 500 }
    );
  }
}
