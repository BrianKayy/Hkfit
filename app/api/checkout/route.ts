import Stripe from "stripe";
import { checkoutLines, getCheckoutConfig } from "@/lib/stripe-checkout";

export async function POST(request: Request) {
  const config = getCheckoutConfig();
  if (!config) return Response.json({ error: "Online checkout is unavailable." }, { status: 503 });
  const origin = request.headers.get("origin");
  const previewAlias = config.sandbox && process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : null;
  if (!origin || (origin !== config.origin && origin !== previewAlias)) return new Response(null, { status: 403 });
  const body = await request.json().catch(() => null);
  const lines = checkoutLines(body?.items, config.prices);
  if (!lines || typeof body?.attempt !== "string" || !/^[0-9a-f-]{36}$/i.test(body.attempt)) {
    return Response.json({ error: "Please check the items and options in your bag." }, { status: 400 });
  }
  try {
    const stripe = new Stripe(config.key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lines,
      shipping_address_collection: { allowed_countries: ["AE"] },
      shipping_options: config.shipping ? [{ shipping_rate: config.shipping }] : [{
        shipping_rate_data: { type: "fixed_amount", display_name: "Sandbox UAE delivery", fixed_amount: { amount: 0, currency: "aed" } },
      }],
      metadata: { storefront: config.sandbox ? "hkfitness-preview" : "hkfitness" },
      success_url: origin + "/cart/confirmation?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: origin + "/cart",
    }, { idempotencyKey: "hkfitness:" + body.attempt });
    return Response.json({ url: session.url });
  } catch {
    return Response.json({ error: "Checkout could not be opened. Please try again or contact customer care." }, { status: 502 });
  }
}
