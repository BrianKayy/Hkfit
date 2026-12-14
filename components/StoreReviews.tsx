"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase-browser";
import styles from "./StoreReviews.module.css";

type Review = { id: string; display_name: string; rating: number; body: string; created_at: string };
const fields = "id,display_name,rating,body,created_at";

export default function StoreReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [limit, setLimit] = useState(3);
  const [more, setMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const subscription = supabase?.auth.onAuthStateChange((_, session) => setSignedIn(Boolean(session))).data.subscription;
    return () => subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      const result = await supabase?.from("store_reviews").select(fields)
        .order("created_at", { ascending: false }).order("id").limit(limit + 1);
      if (!active) return;
      if (!result?.data || result.error) { setState("error"); return; }
      setReviews(result.data.slice(0, limit));
      setMore(result.data.length > limit);
      setState("ready");
    }
    void load().catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [limit, revision]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || saving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const display_name = String(data.get("name") ?? "").trim();
    const body = String(data.get("body") ?? "").trim();
    if (!display_name || !body) { setMessage("Enter a display name and a review."); return; }
    setSaving(true);
    try {
      const { error } = await supabase.from("store_reviews").insert({ display_name, body, rating: Number(data.get("rating")) });
      if (error?.code === "23505") { setMessage("You’ve already reviewed the store with this account."); return; }
      if (error) throw error;
      form.reset();
      setMessage("Thank you. Your review has been published.");
      setRevision(value => value + 1);
    } catch {
      setMessage("We couldn’t publish your review. Please try again.");
    } finally { setSaving(false); }
  }

  return <section className={styles.section} id="reviews" aria-labelledby="reviews-title">
    <h2 id="reviews-title">Customer reviews</h2>
    <div className={styles.layout}>
      <div>
        {state === "loading" && <p role="status">Loading reviews…</p>}
        {state === "error" && <p>Reviews are temporarily unavailable. <button type="button" onClick={() => setRevision(value => value + 1)}>Try again</button></p>}
        {state === "ready" && reviews.length === 0 && <p>Be the first to review HKFitness.</p>}
        {reviews.map(review => <article key={review.id}>
          <strong>{review.display_name}</strong> <span aria-label={review.rating + " out of 5 stars"}>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</span>
          <p>{review.body}</p>
        </article>)}
        {more && <button type="button" onClick={() => setLimit(value => value + 6)}>Show more reviews</button>}
      </div>
      <div><h3>Write a review</h3>
        {signedIn ? <form onSubmit={submit}>
          <label>Public display name<input name="name" required maxLength={50} /></label>
          <label>Your rating<select name="rating" required defaultValue=""><option value="" disabled>Select a rating</option>
            {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>)}</select></label>
          <label>Your review<textarea name="body" required maxLength={1000} rows={3} /></label>
          <button type="submit" disabled={saving || state !== "ready"}>{saving ? "Publishing…" : "Publish review"}</button>
        </form> : <Link href="/account">Sign in to write a review</Link>}
        <p role="status">{message}</p>
      </div>
    </div>
  </section>;
}
