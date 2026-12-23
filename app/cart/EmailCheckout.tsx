"use client";

import { useState, type FormEvent } from "react";
import { formatCartMoney, type CartItem } from "@/components/CartProvider";
import { storeEmail } from "@/lib/store-email";
import styles from "./page.module.css";

const emirates = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"];

export default function EmailCheckout({ items }: { items: CartItem[] }) {
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState(false);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const address = event.currentTarget.elements.namedItem("address") as HTMLTextAreaElement;
    if (!field("address")) {
      address.setCustomValidity("Enter your delivery address.");
      address.reportValidity();
      return;
    }
    const lines = items.map(item => {
      const variant = [item.color, item.size].filter(Boolean).join(" / ");
      const amount = item.unitPriceMinor ? formatCartMoney(item.quantity * item.unitPriceMinor, item.currency) : "Price on request";
      return [item.quantity + " × " + item.name, variant, amount].filter(Boolean).join(" · ");
    });
    const body = [
      "HKFitness order request", "", ...lines, "",
      "Customer: " + field("name"), "Email: " + field("email"),
      "Phone: " + field("phone"), "Delivery address: " + field("address"),
      field("emirate") + ", United Arab Emirates",
      ...(field("pin") ? ["Map link: " + field("pin")] : []),
      "", "Please confirm availability, delivery fees and the final total.",
    ].join("\r\n");
    setDraft(body);
    window.location.href = "mailto:" + storeEmail + "?subject=HKFitness%20order%20request&body=" + encodeURIComponent(body);
  }

  if (!expanded) return <button className={styles.checkout} type="button" onClick={() => setExpanded(true)}>Continue to checkout</button>;
  return <form className={styles.delivery} onSubmit={prepare} onChange={() => setDraft("")}>
    <h3>Delivery details</h3>
    <label>Full name<input name="name" autoComplete="name" required maxLength={120} pattern=".*\S.*" /></label>
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={32} pattern=".*[0-9].*" /></label>
    <label>Emirate<select name="emirate" autoComplete="address-level1" defaultValue="" required>
      <option value="" disabled>Select your emirate</option>
      {emirates.map(emirate => <option key={emirate}>{emirate}</option>)}
    </select></label>
    <label>Delivery address<textarea name="address" autoComplete="street-address" required maxLength={500} rows={3}
      placeholder="Area, street, building and apartment or villa" onChange={e => e.currentTarget.setCustomValidity("")} /></label>
    <label>Map link (optional)<input name="pin" type="url" placeholder="https://" maxLength={1000} pattern="https?://.+" /></label>
    <p>Send your selection and delivery details to {storeEmail} from your email app. We’ll reply to confirm pricing and delivery.</p>
    <button className={styles.checkout}>Open order email</button>
    {draft && <details open><summary>Email draft ready</summary><p>Press Send in your email app. If it didn’t open, copy the order below and email it to {storeEmail}.</p>
      <textarea aria-label="Order email text" rows={6} value={draft} readOnly onFocus={e => e.currentTarget.select()} /></details>}
  </form>;
}
