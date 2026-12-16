"use client";

import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import ArrowIcon from "@/components/ArrowIcon";
import ProductMedia from "@/components/ProductMedia";
import { apparelProducts } from "@/data/apparel";
import { supabase } from "@/lib/supabase-browser";
import styles from "./page.module.css";

const actions = {
  login: "Sign in",
  signup: "Create account",
  reset: "Send reset link",
  resend: "Resend confirmation",
  update: "Change password",
  name: "Save name",
};
type Mode = keyof typeof actions;

export default function AccountPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const name = typeof user?.user_metadata.full_name === "string" ? user.user_metadata.full_name : "";
  const profile = Boolean(user && mode !== "update" && mode !== "name");

  useEffect(() => {
    const subscription = supabase?.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === "PASSWORD_RECOVERY") setMode("update");
      if (event === "SIGNED_OUT") setMode("login");
    }).data.subscription;
    return () => subscription?.unsubscribe();
  }, []);

  const [staffId, setStaffId] = useState<string | null>(null);
  const userId = user?.id;
  useEffect(() => {
    let active = true;
    if (userId) void supabase?.rpc("hk_is_staff").then(({ data }) => {
      if (active) setStaffId(data === true ? userId : null);
    });
    return () => { active = false; };
  }, [userId]);

  function changeMode(next: Mode) {
    setMode(next);
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const fullName = String(data.get("name") ?? "").trim();
    const redirectTo = window.location.origin + "/account";
    setBusy(true);
    setMessage("");
    try {
      if ((mode === "signup" || mode === "name") && !fullName) throw new Error("Enter your name.");
      switch (mode) {
        case "login": {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
          break;
        }
        case "signup": {
          const { data: result, error } = await supabase.auth.signUp({
            email, password, options: { data: { full_name: fullName }, emailRedirectTo: redirectTo },
          });
          if (error) throw error;
          setMessage(result.session ? "Your account is ready." : "Check your email to confirm your account.");
          if (!result.session) setMode("login");
          break;
        }
        case "reset": {
          const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
          if (error) throw error;
          setMessage("If an account exists for this email, a password reset link is on its way.");
          break;
        }
        case "resend": {
          const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: redirectTo } });
          if (error) throw error;
          setMessage("If this account is awaiting confirmation, check your inbox for a new link.");
          break;
        }
        case "name":
        case "update": {
          if (mode === "update" && password !== data.get("confirm")) throw new Error("Enter the same password in both fields.");
          const updates = mode === "name" ? { data: { full_name: fullName } } : { password };
          const { data: result, error } = await supabase.auth.updateUser(updates);
          if (error) throw error;
          setUser(result.user);
          setMessage(mode === "name" ? "Your name has been updated." : "Your password has been updated.");
          setMode("login");
          break;
        }
      }
      form.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (!supabase || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      setUser(null);
      setMode("login");
      setMessage("You’re signed out.");
    } catch {
      setMessage("Unable to sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className={styles.page}>
    <div className={styles.visual}>
      <ProductMedia src={apparelProducts.find(p => p.slug === "mens-lightweight-two-piece-athletic-set")?.images[0]} alt="The HK Fitness Zip-Up Set" eager sizes="(max-width: 700px) 100vw, 50vw" />
      <div><p className="eyebrow">HKFitness apparel</p><h2>Performance<br /><em>in every thread</em></h2></div>
    </div>
    <section className={styles.panel}>
      <p className="eyebrow">HKFitness / My account</p>
      <h1>{profile ? "My account" : mode === "name" ? "Edit your name" : actions[mode]}</h1>
      {loading ? <p role="status">Loading your account…</p> : profile ? <>
        <dl className={styles.profile}>
          <div><dt>Name</dt><dd>{name || "Add your name"} <button onClick={() => changeMode("name")}>Edit name</button></dd></div>
          <div><dt>Email</dt><dd>{user?.email}</dd></div>
          <div><dt>Password</dt><dd><span aria-label="Password hidden">••••••••</span> <button onClick={() => changeMode("update")}>Change password</button></dd></div>
        </dl>
        <div className={styles.accountLinks}>
          {userId && staffId === userId && <Link href="/admin">Store dashboard <ArrowIcon /></Link>}
          <Link href="/#reviews">Write a store review <ArrowIcon /></Link>
          <Link href="/cart">View your shopping bag <ArrowIcon /></Link>
          <Link href="/apparel">Explore the collection <ArrowIcon /></Link>
          <Link href="/contact">Contact customer care <ArrowIcon /></Link>
        </div>
        <button type="button" disabled={busy} onClick={logout}>Sign out</button>
      </> : <>
        {mode === "signup" && <p>We’ll send a confirmation link to your email address.</p>}
        {!supabase && <p role="status">Customer accounts are temporarily unavailable.</p>}
        <form key={mode} onSubmit={submit}>
          {(mode === "signup" || mode === "name") && <div className="form-field">
            <label htmlFor="account-name">Name</label>
            <input id="account-name" name="name" autoComplete="name" defaultValue={name} required maxLength={100} />
          </div>}
          {mode !== "update" && mode !== "name" && <div className="form-field">
            <label htmlFor="account-email">Email address</label>
            <input id="account-email" type="email" name="email" autoComplete="email" required maxLength={254} />
          </div>}
          {["login", "signup", "update"].includes(mode) && <div className="form-field">
            <label htmlFor="account-password">{mode === "update" ? "New password" : "Password"}</label>
            <input id="account-password" type="password" name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 8} maxLength={128} required />
            {mode !== "login" && <small>At least 8 characters.</small>}
          </div>}
          {mode === "update" && <div className="form-field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <input id="confirm-password" name="confirm" type="password" autoComplete="new-password" required />
          </div>}
          {mode === "login" && <button type="button" className={styles.forgot} onClick={() => changeMode("reset")}>Forgot password?</button>}
          <button className="button" disabled={busy || !supabase}>{busy ? "Please wait…" : actions[mode]} <ArrowIcon direction="right" /></button>
        </form>
        <div className={styles.switch}>
          {mode === "login" ? <>
            <button onClick={() => changeMode("signup")}>Create an account</button>
            <button onClick={() => changeMode("resend")}>Resend confirmation email</button>
          </> : <button disabled={busy} onClick={() => changeMode("login")}>{user ? "Back to my account" : "Back to sign in"}</button>}
        </div>
      </>}
      <p className="form-status" role="status">{message}</p>
    </section>
  </main>;
}
