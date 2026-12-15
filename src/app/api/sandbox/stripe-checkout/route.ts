import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createSandboxCheckoutSession } from "@/lib/stripe-sandbox";

function resolvePublicOrigin(req: Request): string {
  const headerOrigin = req.headers.get("origin");
  if (headerOrigin && !headerOrigin.includes("0.0.0.0")) {
    return headerOrigin;
  }

  const forwardedHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (forwardedHost && !forwardedHost.startsWith("0.0.0.0")) {
    const proto =
      req.headers.get("x-forwarded-proto") ||
      (forwardedHost.includes("localhost") ? "http" : "https");
    return `${proto}://${forwardedHost}`;
  }

  const urlOrigin = new URL(req.url).origin;
  if (!urlOrigin.includes("0.0.0.0")) {
    return urlOrigin;
  }

  return "https://themoodera.com";
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      quantity?: number;
    };
    const origin = resolvePublicOrigin(req);
    const checkout = await createSandboxCheckoutSession({
      origin,
      quantity: body.quantity ?? 1,
    });
    return NextResponse.json(checkout);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not create Stripe sandbox session.",
      },
      { status: 500 }
    );
  }
}
