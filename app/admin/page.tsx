"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { apparelProducts } from "@/data/apparel";
import { supabase } from "@/lib/supabase-browser";
import styles from "./page.module.css";

import { Trend, type TrendDay } from "./Trend";
import { availabilityLabels, type Availability } from "@/lib/availability";

type Stock = { sizes: string[] | null; slug: string; price_minor: number | null; units: number | null; revision: number; availability: Availability };
type Summary = { days?: TrendDay[]; inventory: Stock[]; registrations: number; reviews: number; rating: number | null };

export default function AdminPage() {
  const router = useRouter();
  const [session, setSession] = useState<string | null>(null);
  useEffect(() => {
    const listener = supabase?.auth.onAuthStateChange((_, value) => {
      setSession(value?.user.id ?? null);
      if (!value) router.replace("/account");
    });
    return () => listener?.data.subscription.unsubscribe();
  }, [router]);
  return session ? <Workspace key={session} /> : null;
}

function Workspace() {
  const router = useRouter();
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
        if (result?.error?.code === "42501") router.replace("/account");
        else setMessage("Unable to load the dashboard.");
      } else setData(result.data);
    }
    void load();
    return () => { active = false; };
  }, [reload, router]);

  const item = data?.inventory.find(row => row.slug === slug);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    const form = new FormData(event.currentTarget);
    const sizes = String(form.get("sizes") ?? "").split(",").map(size => size.trim()).filter(Boolean);
    if (sizes.length > 32 || sizes.some(size => size.length > 32) || new Set(sizes.map(size => size.toLowerCase())).size !== sizes.length) {
      setMessage("Enter up to 32 unique sizes, with at most 32 characters per size.");
      return;
    }
    const price = form.get("price");
    const units = form.get("units");
    const availability = String(form.get("availability"));
    if (units === "0" && (availability === "available" || availability === "limited")) {
      setMessage("For zero units, choose Sold out or Unavailable. Otherwise enter a positive quantity or leave it blank.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.rpc("hk_save_inventory", {
        p_slug: slug, p_revision: item?.revision ?? 0,
        p_price: price ? Math.round(Number(price) * 100) : null,
        p_sizes: sizes, p_availability: availability, p_units: units ? Number(units) : null,
      });
      if (!error) window.dispatchEvent(new Event("catalog-updated"));
      setMessage(error ? "Save failed. Check the latest values and try again." : "Changes saved.");
      setReload(value => value + 1);
    } finally { setBusy(false); }
  }
  if (!data) return <main className={styles.page}><p role="status">{message || "Checking access…"}</p><Link href="/account">My account</Link></main>;
  return <main className={styles.page}>
    <header className={styles.header}><Link href="/account">← My account</Link><h1>Store dashboard</h1></header>
    <section className={styles.performance}>
      <div className={styles.sectionHead}><h2>Performance</h2><span>Last 30 days · Dubai</span></div>
      <div className={styles.charts}>
        <Trend days={data.days ?? []} metric="registrations" label="Confirmed registrations" total={String(data.registrations)} />
        <Trend days={data.days ?? []} metric="reviews" label="Customer reviews" total={String(data.reviews)} />
        <Trend days={data.days ?? []} metric="rating" label="Average rating" total={data.rating === null ? "—" : data.rating + " / 5"} />
      </div>
    </section>
    <section className={styles.inventory}><div><h2>Inventory</h2><p>Manage product pricing and availability.</p></div>
      <div><label>Product<select disabled={busy} value={slug} onChange={e => { setSlug(e.target.value); setMessage(""); }}>
        {apparelProducts.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
        <form onSubmit={save} key={slug + ":" + (item?.revision ?? 0)}>
          <fieldset disabled={busy}><label>Price in AED<input type="number" name="price" min=".01" step=".01" max="21474836.47" defaultValue={item?.price_minor ? item.price_minor / 100 : ""} /></label>
          <label>Units on hand<input type="number" name="units" min="0" step="1" max="2147483647" defaultValue={item?.units ?? ""} /></label></fieldset>
          <label>Available sizes<input name="sizes" disabled={busy} placeholder="S, M, L, XL" aria-describedby="size-help" defaultValue={(item?.sizes ?? apparelProducts.find(p => p.slug === slug)?.sizes ?? []).join(", ")} /></label>
          <p id="size-help">Separate sizes with commas. Leave blank to offer no sizes.</p>
          <label>Availability<select name="availability" defaultValue={item?.availability ?? (item?.units === 0 ? "sold_out" : "available")}>
            {Object.entries(availabilityLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <p>Leave price blank for enquiries. Leave units blank for untracked stock.</p>
          <button disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        </form><p role="status">{message}</p>
      </div>
    </section></main>;
}
