import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const role = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !secret || !url || !role) return new Response(null, { status: 503 });
  const stripe = new Stripe(key);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), request.headers.get("stripe-signature") || "", secret);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    if (session.metadata?.storefront === "hkfitness" && session.mode === "payment" && session.currency === "aed" && session.payment_status === "paid") {
      const db = createClient(url, role, { auth: { persistSession: false } });
      // Stripe retains the shipping address, contact details and item variants for fulfilment.
      const { error } = await db.from("stripe_paid_orders").upsert({
        session_id: session.id,
        amount_total: session.amount_total,
        live_mode: session.livemode,
      }, { onConflict: "session_id", ignoreDuplicates: true });
      if (error) return new Response(null, { status: 503 });
    }
  }
  return new Response(null, { status: 200 });
}
