"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/Logo";
import { createClient } from "@/lib/supabase-browser";

const supabase = createClient();

const steps = ["Personal", "Address", "Account", "Security", "Review"];

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", dob: "", gender: "", phone: "", employment: "",
    country: "", region: "", address: "", apartment: "",
    accountType: "Personal", password: "", confirmPassword: "", accepted: false,
  });

  function update(field: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    if (form.password !== form.confirmPassword) {
      setStatus("Passwords do not match.");
      setStep(4);
      return;
    }
    if (!supabase) {
      setStatus("Supabase is not configured yet. Add the environment variables to continue.");
      return;
    }
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://vaultguard-git-main-justified-medias-projects.vercel.app")
      .replace(/\/$/, "");

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${siteUrl}/auth/callback`,
        data: {
        full_name: form.name, date_of_birth: form.dob, gender: form.gender,
        phone: form.phone, employment_status: form.employment, country: form.country,
        region: form.region, address: form.address, apartment: form.apartment,
        account_type: form.accountType,
      } },
    });
    setStatus(error ? error.message : "Account created. Check your email to confirm your address.");
  }

  function next(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    if (step < 5) setStep(step + 1);
  }

  const input = "h-14 w-full rounded-xl border border-slate-200 bg-white px-4 outline-none transition focus:border-[#1a5cff] focus:ring-4 focus:ring-[#1a5cff]/10";
  const label = "mb-2 block text-sm font-bold text-slate-700";

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-4 py-8 sm:px-6">
      <div className="mx-auto mb-8 flex max-w-5xl items-center justify-between">
        <Link href="/"><Logo /></Link>
        <Link href="/auth/login" className="text-sm font-bold text-slate-500">Log in</Link>
      </div>

      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 lg:grid-cols-[280px_1fr]">
        <aside className="bg-[#08152f] p-6 text-white sm:p-8">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm text-slate-300"><ArrowLeft size={16}/> Back to home</Link>
          <h1 className="text-3xl font-bold">Create account</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">Complete your profile to begin.</p>
          <div className="mt-8 space-y-5">
            {steps.map((name, index) => {
              const number = index + 1;
              return <div key={name} className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${number < step ? "bg-emerald-400 text-[#08152f]" : number === step ? "bg-[#1a5cff] text-white" : "border border-white/20 text-slate-400"}`}>{number < step ? <Check size={14}/> : number}</span><span className={`text-sm ${number === step ? "font-bold text-white" : "text-slate-400"}`}>{name}</span></div>;
            })}
          </div>
        </aside>

        <form onSubmit={step === 5 ? submit : next} className="min-h-[650px] p-6 sm:p-10 lg:p-12">
          {step === 1 && <div><h2 className="text-3xl font-bold text-slate-950">Personal information</h2><p className="mt-2 text-slate-500">Please provide your details below.</p><div className="mt-8 grid gap-5 sm:grid-cols-2"><div className="sm:col-span-2"><label className={label}>Full name</label><input required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="John Doe" className={input}/></div><div className="sm:col-span-2"><label className={label}>Email address</label><input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="hello@example.com" className={input}/></div><div><label className={label}>Date of birth</label><input required type="date" value={form.dob} onChange={(e) => update("dob", e.target.value)} className={input}/></div><div><label className={label}>Gender</label><select required value={form.gender} onChange={(e) => update("gender", e.target.value)} className={input}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></div><div><label className={label}>Phone number</label><input required type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+1 234 567 890" className={input}/></div><div><label className={label}>Employment status</label><select required value={form.employment} onChange={(e) => update("employment", e.target.value)} className={input}><option value="">Select status</option><option>Employed</option><option>Self Employed</option><option>Unemployed</option><option>Student</option><option>Retired</option></select></div></div></div>}

          {step === 2 && <div><h2 className="text-3xl font-bold text-slate-950">Contact details</h2><p className="mt-2 text-slate-500">Tell us where you currently live.</p><div className="mt-8 grid gap-5 sm:grid-cols-2"><div><label className={label}>Country</label><input required value={form.country} onChange={(e) => update("country", e.target.value)} placeholder="United States" className={input}/></div><div><label className={label}>Region / state</label><input required value={form.region} onChange={(e) => update("region", e.target.value)} placeholder="California" className={input}/></div><div className="sm:col-span-2"><label className={label}>Residential address</label><input required value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="123 Main Street" className={input}/></div><div className="sm:col-span-2"><label className={label}>Apartment number <span className="font-normal text-slate-400">(optional)</span></label><input value={form.apartment} onChange={(e) => update("apartment", e.target.value)} placeholder="Apt 4B" className={input}/></div></div></div>}

          {step === 3 && <div><h2 className="text-3xl font-bold text-slate-950">Choose account</h2><p className="mt-2 text-slate-500">Select the account that fits your needs.</p><div className="mt-8 grid gap-4 sm:grid-cols-2">{["Personal","Business"].map((type) => <button type="button" key={type} onClick={() => update("accountType", type)} className={`rounded-2xl border p-6 text-left transition ${form.accountType === type ? "border-[#1a5cff] bg-[#edf2ff] ring-4 ring-[#1a5cff]/10" : "border-slate-200 hover:border-slate-300"}`}><span className="font-bold text-slate-950">{type} account</span><p className="mt-2 text-sm leading-6 text-slate-500">{type === "Personal" ? "Everyday banking, cards and savings." : "Payments and financial tools for your company."}</p></button>)}</div></div>}

          {step === 4 && <div><h2 className="text-3xl font-bold text-slate-950">Account security</h2><p className="mt-2 text-slate-500">Create a strong password for your account.</p><div className="mt-8 max-w-md space-y-5"><div><label className={label}>Password</label><div className="relative"><input required minLength={8} type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 8 characters" className={`${input} pr-12`}/><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div></div><div><label className={label}>Confirm password</label><input required minLength={8} type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} placeholder="Repeat password" className={input}/></div></div></div>}

          {step === 5 && <div><h2 className="text-3xl font-bold text-slate-950">Review and submit</h2><p className="mt-2 text-slate-500">Confirm that your information is correct.</p><div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6"><dl className="grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-slate-400">Full name</dt><dd className="mt-1 font-bold">{form.name}</dd></div><div><dt className="text-slate-400">Email</dt><dd className="mt-1 font-bold">{form.email}</dd></div><div><dt className="text-slate-400">Phone</dt><dd className="mt-1 font-bold">{form.phone}</dd></div><div><dt className="text-slate-400">Account</dt><dd className="mt-1 font-bold">{form.accountType}</dd></div></dl></div><label className="mt-6 flex items-start gap-3 text-sm leading-6 text-slate-600"><input required type="checkbox" checked={form.accepted} onChange={(e) => update("accepted", e.target.checked)} className="mt-1 h-4 w-4 accent-[#1a5cff]"/>I confirm that the information provided is accurate and agree to the account terms.</label>{status && <p className="mt-5 rounded-lg bg-blue-50 px-4 py-3 text-sm text-slate-700">{status}</p>}</div>}

          <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-6"><button type="button" disabled={step === 1} onClick={() => setStep(step - 1)} className="rounded-xl px-5 py-3 text-sm font-bold text-slate-500 disabled:opacity-30">Back</button><button type="submit" className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1a5cff] px-6 text-sm font-bold text-white transition hover:bg-[#1452df]">{step === 5 ? "Create account" : "Continue"}<ArrowRight size={17}/></button></div>
        </form>
      </div>
    </main>
  );
}
