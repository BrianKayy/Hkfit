import Link from "next/link";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

export default async function Confirmation({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const id = (await searchParams).session_id;
  const key = process.env.STRIPE_SECRET_KEY;
  let confirmed = false;
  let sandbox = false;
  if (key && typeof id === "string" && /^cs_(test|live)_[a-zA-Z0-9]+$/.test(id)) {
    try {
      const session = await new Stripe(key).checkout.sessions.retrieve(id);
      sandbox = !session.livemode && session.metadata?.storefront === "hkfitness-preview";
      confirmed = (sandbox || session.metadata?.storefront === "hkfitness") && session.payment_status === "paid";
    } catch {
      // A delayed or unavailable confirmation must never be presented as a paid order.
    }
  }
  return <main className="editorial-page">
    <h1>{confirmed && sandbox ? "Test payment received." : confirmed ? "Payment received." : "Payment confirmation pending."}</h1>
    <p>{confirmed && sandbox ? "Sandbox checkout complete. This test order will not ship." : confirmed ? "Thank you for your order." : "If you completed checkout, contact customer care before attempting another payment."}</p>
    <Link className="button" href={confirmed ? "/apparel" : "/contact"}>{confirmed ? "Continue shopping" : "Contact customer care"}</Link>
  </main>;
}
