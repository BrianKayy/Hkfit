"use client";

import { useEffect, useRef, useState } from "react";
import type { CartItem } from "@/components/CartProvider";
import styles from "./page.module.css";

export default function CardCheckout({ items }: { items: CartItem[] }) {
  const [delivery, setDelivery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef("");
  useEffect(() => {
    let active = true;
    fetch("/api/checkout", { cache: "no-store" }).then(r => r.json()).then(config => {
      if (active && config.enabled) setDelivery(config.delivery);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  async function pay() {
    setBusy(true);
    setError("");
    attempt.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map(({ slug, size, color, quantity, unitPriceMinor }) => ({ slug, size, color, quantity, unitPriceMinor })), attempt: attempt.current }) });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || "Unable to open Stripe.");
      window.location.assign(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to open Stripe.");
      setBusy(false);
    }
  }
  if (!delivery) return null;
  return <div><p>{delivery === "test" ? "Sandbox payment test. No charge or delivery fee." : delivery === "separate" ? "Pay for your items now. UAE delivery is confirmed and collected separately." : "UAE delivery is included."}</p>
    <button className={styles.checkout} disabled={busy} onClick={pay}>{busy ? "Opening Stripe…" : delivery === "test" ? "Test card payment" : "Pay by card"}</button>
    {error && <p role="alert">{error}</p>}</div>;
}
