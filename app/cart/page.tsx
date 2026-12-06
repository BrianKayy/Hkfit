import CartView from "./CartView";
import { getCheckoutConfig } from "@/lib/stripe-checkout";

export const dynamic = "force-dynamic";

export default function CartPage() {
  const config = getCheckoutConfig();
  return <CartView sandbox={config?.sandbox ?? false} checkoutSlugs={config ? Object.keys(config.prices) : []} />;
}
