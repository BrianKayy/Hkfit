"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { apparelProducts } from "@/data/apparel";
import { supabase } from "@/lib/supabase-browser";
import styles from "./page.module.css";

type Stock = { slug: string; price_minor: number | null; units: number | null; revision: number };
type Summary = { inventory: Stock[]; registrations: number; reviews: number; rating: number | null };

export default function AdminPage() {
  const [session, setSession] = useState<string | null>(null);
  useEffect(() => {
    const listener = supabase?.auth.onAuthStateChange((_, value) => setSession(value?.user.id ?? null));
    return () => listener?.data.subscription.unsubscribe();
  }, []);
  return session ? <Workspace key={session} /> : <main className={styles.page}><Link href="/account">Sign in to your account</Link></main>;
}

function Workspace() {
  const [data, setData] = useState<Summary | null>(null);
  const [slug, setSlug] = useState(apparelProducts[0].slug);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      const result = await supabase?.rpc("hk_dashboard");
      if (!active) return;
      if (!result || result.error) {
        setData(null);
        setMessage(result?.error?.code === "42501" ? "Staff access required." : "Unable to load the dashboard.");
      } else setData(result.data);
    }
    void load();
    return () => { active = false; };
  }, [reload]);

  const item = data?.inventory.find(row => row.slug === slug);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    const form = new FormData(event.currentTarget);
    const price = form.get("price");
    const units = form.get("units");
    setBusy(true);
    try {
      const { error } = await supabase.rpc("hk_save_inventory", {
        p_slug: slug, p_revision: item?.revision ?? 0,
        p_price: price ? Math.round(Number(price) * 100) : null,
        p_units: units ? Number(units) : null,
      });
      if (!error) window.dispatchEvent(new Event("catalog-updated"));
      setMessage(error ? "Save failed. Check the latest values and try again." : "Changes saved.");
      setReload(value => value + 1);
    } finally { setBusy(false); }
  }
  if (!data) return <main className={styles.page}><p role="status">{message || "Checking access…"}</p><Link href="/account">My account</Link></main>;
  return <main className={styles.page}><Link href="/account">My account</Link><h1>Store dashboard</h1>
    <section><h2>Last 30 days</h2><dl>{[
      ["Confirmed registrations", data.registrations], ["Customer reviews", data.reviews],
      ["Average rating", data.rating === null ? "—" : data.rating + " / 5"],
    ].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
    <section><h2>Prices and inventory</h2><label>Product<select disabled={busy} value={slug} onChange={e => { setSlug(e.target.value); setMessage(""); }}>
      {apparelProducts.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
      <form onSubmit={save} key={slug + ":" + (item?.revision ?? 0)}>
        <label>Price in AED<input type="number" name="price" min=".01" step=".01" max="21474836.47" defaultValue={item?.price_minor ? item.price_minor / 100 : ""} /></label>
        <label>Units on hand<input type="number" name="units" min="0" step="1" max="2147483647" defaultValue={item?.units ?? ""} /></label>
        <p>Leave the price blank for pricing enquiries. Leave units blank for untracked stock. Zero units marks the product sold out.</p>
        <button disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </form><p role="status">{message}</p></section></main>;
}
