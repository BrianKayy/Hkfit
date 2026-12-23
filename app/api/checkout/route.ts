import Stripe from "stripe";
import { getApparelProduct } from "@/data/apparel";
import { supabase } from "@/lib/supabase-browser";

export const dynamic = "force-dynamic";
const sandbox = process.env.VERCEL_ENV === "preview" && /^(rk|sk)_test_/.test(process.env.STRIPE_SECRET_KEY ?? "");
const origin = "https://www.hkfitness.ae";

function enabled() {
  if (sandbox) return true;
  return process.env.STRIPE_CHECKOUT_MODE === "live" &&
    /^(rk|sk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? "") &&
    ["separate", "included"].includes(process.env.STRIPE_DELIVERY_POLICY ?? "") &&
    Boolean(process.env.STRIPE_WEBHOOK_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function GET() {
  return Response.json({ enabled: enabled(), delivery: sandbox ? "test" : process.env.STRIPE_DELIVERY_POLICY }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!enabled()) return Response.json({ error: "Card payments are unavailable." }, { status: 503 });
  const storeOrigin = request.headers.get("origin") ?? "";
  const allowed = sandbox ? [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).map(host => "https://" + host) : [origin];
  if (!allowed.includes(storeOrigin)) return new Response(null, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.items) || !body.items.length || body.items.length > 99 ||
      typeof body.attempt !== "string" || !/^[0-9a-f-]{36}$/i.test(body.attempt)) {
    return Response.json({ error: "Please review your bag." }, { status: 400 });
  }
  const catalog = await supabase?.rpc("hk_catalog");
  if (!catalog || catalog.error || !Array.isArray(catalog.data)) return Response.json({ error: "Prices could not be verified." }, { status: 503 });
  const lines: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  let total = 0;
  const variants = new Set<string>();
  for (const item of body.items) {
    const product = typeof item?.slug === "string" && getApparelProduct(item.slug);
    const listing = catalog.data.find(row => row.slug === item?.slug);
    const sizes: string[] = listing?.sizes ?? (product ? product.sizes : []);
    const variant = JSON.stringify([item?.slug, item?.size, item?.color]);
    if (!product || !listing || listing.sold_out || !Number.isSafeInteger(listing.price_minor) || listing.price_minor <= 0 ||
        listing.price_minor !== item.unitPriceMinor || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 ||
        (product.colors.length ? !product.colors.some(c => c.label === item.color) : !!item.color) ||
        (sizes.length ? !sizes.includes(item.size) : !!item.size || Array.isArray(listing.sizes)) || variants.has(variant)) {
      return Response.json({ error: "An item has changed. Refresh your bag and check its price, size and availability." }, { status: 409 });
    }
    variants.add(variant);
    total += listing.price_minor * item.quantity;
    lines.push({ quantity: item.quantity, price_data: { currency: "aed", unit_amount: listing.price_minor,
      product_data: { name: [product.name, item.color, item.size].filter(Boolean).join(" · "), metadata: { slug: product.slug } } } });
  }
  if (total > 99999999) return Response.json({ error: "Please contact customer care for this order." }, { status: 400 });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const delivery = sandbox ? "Test checkout. No payment or delivery fee is collected." : process.env.STRIPE_DELIVERY_POLICY === "separate" ? "You are paying for the items only. UAE delivery is confirmed and collected separately." : "UAE delivery is included.";
    const session = await stripe.checkout.sessions.create({ mode: "payment",
      line_items: lines, shipping_address_collection: { allowed_countries: ["AE"] }, phone_number_collection: { enabled: true },
      custom_text: { submit: { message: delivery } }, metadata: { storefront: sandbox ? "hkfitness-preview" : "hkfitness", delivery: sandbox ? "test" : process.env.STRIPE_DELIVERY_POLICY! },
      success_url: storeOrigin + "/cart/confirmation?session_id={CHECKOUT_SESSION_ID}", cancel_url: storeOrigin + "/cart",
    }, { idempotencyKey: "hkfitness:" + body.attempt });
    return Response.json({ url: session.url });
  } catch {
    return Response.json({ error: "Stripe checkout could not be opened. Please try again." }, { status: 502 });
  }
}
