import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createSandboxCheckoutSession } from "@/lib/stripe-sandbox";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      quantity?: number;
    };
    const origin = new URL(req.url).origin;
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
