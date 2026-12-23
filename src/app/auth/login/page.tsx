"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/Logo";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

const supabase = createClient();

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const rememberedEmail = window.localStorage.getItem("vaultguard_remembered_email");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRemember(true);
    }
    if (new URLSearchParams(window.location.search).get("verified") === "1") {
      setStatus("Email verified successfully. You can now sign in.");
    }
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    setLoading(true);
    if (!supabase) {
      setStatus("Supabase is not configured yet. Add the environment variables to continue.");
      setLoading(false);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setStatus(error ? error.message : "Signed in successfully.");
    setLoading(false);
    if (!error) {
      if (remember) window.localStorage.setItem("vaultguard_remembered_email", email);
      else window.localStorage.removeItem("vaultguard_remembered_email");
      router.push("/dashboard");
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f7f9fc] lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-[#08152f] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1a5cff]/15 blur-3xl" />
        <Link href="/" className="relative z-10"><Logo className="[&_span:last-child]:text-white [&_span:last-child_span]:text-[#7da2ff]" /></Link>
        <div className="relative z-10 max-w-xl">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#1a5cff]"><LockKeyhole size={26}/></div>
          <h1 className="mt-8 text-5xl font-bold leading-tight">Your finances, protected and within reach.</h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-slate-300">Sign in securely to review balances, cards and account activity.</p>
        </div>
        <p className="relative z-10 text-sm text-slate-400">VaultGuard secure account access</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Link href="/"><Logo /></Link></div>
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-950"><ArrowLeft size={16}/> Back to home</Link>
          <h2 className="text-4xl font-bold tracking-tight text-slate-950">Welcome back</h2>
          <p className="mt-3 text-slate-500">Enter your credentials to access your account.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-bold text-slate-700">Email address</label>
              <input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="hello@example.com" className="h-14 w-full rounded-xl border border-slate-200 bg-white px-4 outline-none transition focus:border-[#1a5cff] focus:ring-4 focus:ring-[#1a5cff]/10" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="text-sm font-bold text-slate-700">Password</label><Link href="/auth/forgot-password" className="text-sm font-bold text-[#1a5cff]">Forgot password?</Link></div>
              <div className="relative"><input id="password" type={showPassword ? "text" : "password"} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" className="h-14 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 outline-none transition focus:border-[#1a5cff] focus:ring-4 focus:ring-[#1a5cff]/10"/><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div>
            </div>
            <label className="flex items-center gap-3 text-sm text-slate-600"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 accent-[#1a5cff]"/> Remember me</label>
            {status && <p className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-slate-700">{status}</p>}
            <button type="submit" disabled={loading} className="h-14 w-full rounded-xl bg-[#1a5cff] text-sm font-bold text-white transition hover:bg-[#1452df] disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">Don't have an account? <Link href="/auth/signup" className="font-bold text-[#1a5cff]">Create one now</Link></p>
        </div>
      </section>
    </main>
  );
}
