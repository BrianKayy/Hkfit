import Stripe from "stripe";
import { getApparelProduct } from "@/data/apparel";

export function getCheckoutConfig() {
  const key = process.env.STRIPE_SECRET_KEY;
  // This branch exercises hosted Checkout without sending orders to fulfilment.
  const sandbox = process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "codex/stripe-sandbox" &&
    !process.env.STRIPE_CHECKOUT_MODE && !!process.env.VERCEL_URL;
  if (sandbox && key && /^(rk|sk)_test_/.test(key)) {
    return {
      key, mode: "test", sandbox: true, shipping: null,
      origin: `https://${process.env.VERCEL_URL}`,
      prices: { "mens-athletic-training-shorts": 1000 } as Record<string, number>,
    };
  }
  const mode = process.env.STRIPE_CHECKOUT_MODE;
  const shipping = process.env.STRIPE_SHIPPING_RATE_ID;
  const origin = process.env.STRIPE_STORE_ORIGIN;
  if (mode !== "test" && mode !== "live") return null;
  if (!key || !(key.startsWith(`sk_${mode}_`) || key.startsWith(`rk_${mode}_`)) || !shipping?.startsWith("shr_") || !origin) return null;
  if (!process.env.STRIPE_WEBHOOK_SECRET || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  try {
    const url = new URL(origin);
    if (url.origin !== origin || (url.protocol !== "https:" && !(mode === "test" && url.hostname === "localhost" && url.protocol === "http:"))) return null;
    const prices: Record<string, number> = JSON.parse(process.env.STRIPE_AED_PRICES || "{}");
    if (!prices || typeof prices !== "object" || Array.isArray(prices)) return null;
    for (const [slug, amount] of Object.entries(prices)) {
      const product = getApparelProduct(slug);
      if (!product || product.upcoming || product.slug !== slug || !Number.isSafeInteger(amount) || amount <= 0 || amount > 99999999) return null;
    }
    return { key, mode, sandbox: false, shipping, origin, prices };
  } catch {
    return null;
  }
}

export function checkoutLines(items: unknown, prices: Record<string, number>) {
  if (!Array.isArray(items) || !items.length || items.length > 99) return null;
  const lines: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const variants = new Set<string>();
  let total = 0;
  for (const item of items) {
    if (!item || typeof item.slug !== "string" || !Object.hasOwn(prices, item.slug)) return null;
    const product = getApparelProduct(item.slug);
    if (!product || product.upcoming || !product.sizes.includes(item.size) || !product.colors.some(c => c.label === item.color)) return null;
    const variant = JSON.stringify([item.slug, item.size, item.color]);
    if (variants.has(variant) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) return null;
    variants.add(variant);
    total += prices[item.slug] * item.quantity;
    if (total > 99999999) return null;
    lines.push({
      quantity: item.quantity,
      price_data: {
        currency: "aed",
        unit_amount: prices[item.slug],
        product_data: {
          name: product.name,
          description: `${item.color} · Size ${item.size}`,
          metadata: { slug: product.slug, size: item.size, color: item.color },
        },
      },
    });
  }
  return lines;
}
