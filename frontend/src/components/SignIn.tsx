"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { KanbanBoard } from "@/components/KanbanBoard";

export function SignIn() {
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authenticatedUser, setAuthenticatedUser] = useState<{ id: string; email: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) {
        setAuthenticatedUser({ id: data.user.id, email: data.user.email ?? "" });
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setAuthenticatedUser({ id: session.user.id, email: session.user.email ?? "" });
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  const [resending, setResending] = useState(false);

  const visibleError = error ?? (searchParams.get("auth") === "confirmation_expired"
    ? "That confirmation link expired. Enter your email and request a new one below."
    : null);

  async function resendConfirmation() {
    if (!email) {
      setError("Enter your email address first.");
      return;
    }
    setResending(true);
    setError(null);
    try {
      const { error: resendError } = await createClient().auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      setError(resendError ? resendError.message : "A new confirmation email has been sent. Check your inbox.");
    } catch {
      setError("Could not send the confirmation email. Try again.");
    } finally {
      setResending(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();
    try {
      const authRequest = isSignUp
        ? supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } })
        : supabase.auth.signInWithPassword({ email, password });
      const timeout = new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(new Error("The request timed out. Check your connection and try again.")), 15000);
      });
      const { data, error: authError } = await Promise.race([authRequest, timeout]);
      if (authError) {
        setError(authError.message);
        return;
      }
      if (!isSignUp || data.session) {
        if (data.user) {
          setAuthenticatedUser({ id: data.user.id, email: data.user.email ?? "" });
        } else {
          window.location.reload();
        }
        return;
      }
      setError("Check your email to confirm your account, then sign in.");
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Could not connect to Supabase. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (authenticatedUser) {
    return <KanbanBoard userId={authenticatedUser.id} userEmail={authenticatedUser.email} />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50 px-5 text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/40 dark:text-white">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-9 shadow-xl shadow-indigo-950/5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-7 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-lg font-bold text-white">C</div>
        <p className="mb-2 text-sm font-semibold text-indigo-600 dark:text-teal-300">CADENCE WORKSPACE</p>
        <h1 className="text-3xl font-semibold tracking-tight">{isSignUp ? "Create your account." : "Your work, in rhythm."}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Sign in to open your personal project board. Your cards and columns stay private to your account.</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Email
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Password
            <input type="password" autoComplete={isSignUp ? "new-password" : "current-password"} minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <button type="submit" disabled={busy} className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
            {busy ? "Please wait..." : isSignUp ? "Create account" : "Sign in with email"}
          </button>
        </form>
        {!isSignUp ? <button type="button" onClick={resendConfirmation} disabled={resending} className="mt-3 w-full text-sm font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-60 dark:text-teal-300">{resending ? "Sending..." : "Resend confirmation email"}</button> : null}
        {visibleError ? <p role="alert" className="mt-4 text-sm text-rose-600">{visibleError}</p> : null}
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {isSignUp ? "Already have an account? " : "New here? "}
          <button type="button" onClick={() => { setIsSignUp((value) => !value); setError(null); }} className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-teal-300">
            {isSignUp ? "Sign in" : "Create an account"}
          </button>
        </p>
      </section>
    </main>
  );
}
