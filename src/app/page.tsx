import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Building2, CreditCard, Globe2,
  Landmark, ShieldCheck, Sparkles, WalletCards,
} from "lucide-react";
import { Logo } from "@/components/Logo";

const benefits = [
  { icon: Sparkles, title: "Convenience", text: "Manage accounts, transfer funds and pay bills securely from any device." },
  { icon: ShieldCheck, title: "Security", text: "Protected sessions, encrypted data and account alerts help keep you in control." },
  { icon: BadgeCheck, title: "Innovation", text: "Modern financial tools designed to make everyday banking faster and simpler." },
];

const services = [
  { icon: WalletCards, title: "Personal Banking", text: "Flexible accounts and everyday tools built around your financial goals." },
  { icon: Globe2, title: "Global Transfers", text: "Send money securely with clear status updates from start to finish." },
  { icon: Landmark, title: "Personal Loans", text: "Explore manageable options for major purchases or unexpected expenses." },
  { icon: CreditCard, title: "Virtual Cards", text: "Create protected card details for safer online purchases and subscriptions." },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#f7f9fc]">
      <section className="hero-grid relative overflow-hidden bg-[#08152f] text-white">
        <div className="absolute left-[58%] top-[-220px] h-[580px] w-[580px] rounded-full bg-[#1a5cff]/15 blur-3xl" />
        <nav className="relative z-20 mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/"><Logo className="[&_span:last-child]:text-white [&_span:last-child_span]:text-[#7da2ff]" /></Link>
          <div className="hidden items-center gap-8 text-sm font-medium text-slate-200 md:flex">
            <Link className="transition hover:text-white" href="#about">About</Link>
            <Link className="transition hover:text-white" href="#services">Services</Link>
            <Link className="transition hover:text-white" href="#testimonials">Testimonials</Link>
            <Link className="rounded-lg border border-white/20 px-5 py-2.5 transition hover:bg-white/10" href="/auth/login">Sign in</Link>
          </div>
        </nav>

        <div className="relative z-10 mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#789cff]/25 bg-[#1a5cff]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#a9c0ff]">
              <ShieldCheck size={15} /> Simple, swift & secured
            </div>
            <h1 className="text-balance max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[72px]">
              Banking that moves at your <span className="text-[#82a3ff]">speed.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Transfer, save and manage your money with a secure digital banking experience built around you.
            </p>
            <ul className="mt-8 space-y-3 text-sm font-medium text-slate-200">
              {["Virtual card services", "Personal and business banking", "Flexible loan services"].map((item) => (
                <li key={item} className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#1a5cff]"><BadgeCheck size={13} /></span>{item}</li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/auth/login" className="inline-flex items-center gap-2 rounded-lg bg-[#1a5cff] px-6 py-4 text-sm font-bold shadow-lg shadow-blue-950/30 transition hover:bg-[#2a67ff]">
                Account login <ArrowRight size={17} />
              </Link>
              <Link href="/auth/signup" className="inline-flex items-center rounded-lg border border-white/20 px-6 py-4 text-sm font-bold transition hover:bg-white/10">Open an account</Link>
            </div>
          </div>

          <div className="float-soft relative mx-auto w-full max-w-[520px] lg:mx-0">
            <div className="dashboard-shadow overflow-hidden rounded-2xl border border-white/10 bg-white text-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-red-400"/><span className="h-3 w-3 rounded-full bg-amber-400"/><span className="h-3 w-3 rounded-full bg-emerald-400"/></div>
                <span className="text-xs font-bold text-slate-400">VaultGuard Dashboard</span>
              </div>
              <div className="grid grid-cols-[130px_1fr]">
                <aside className="border-r border-slate-100 bg-slate-50 p-4">
                  <div className="mb-6 flex items-center gap-2 text-xs font-bold"><Landmark size={16} className="text-[#1a5cff]"/>Overview</div>
                  {["Accounts","Transfers","Cards","Activity"].map((item) => <div key={item} className="mb-4 text-xs text-slate-400">{item}</div>)}
                </aside>
                <div className="p-5">
                  <p className="text-xs font-semibold text-slate-400">Total balance</p>
                  <p className="mt-1 text-3xl font-bold">$24,860.40</p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#1a5cff] p-4 text-white"><p className="text-[10px] opacity-75">Checking</p><p className="mt-2 text-lg font-bold">•• 4821</p></div>
                    <div className="rounded-xl border border-slate-200 p-4"><p className="text-[10px] text-slate-400">Savings</p><p className="mt-2 text-lg font-bold">$8,400</p></div>
                  </div>
                  <div className="mt-5 rounded-xl border border-slate-100 p-4">
                    <div className="mb-4 flex justify-between text-xs"><span className="font-bold">Recent activity</span><span className="text-[#1a5cff]">View all</span></div>
                    {[["Apple Store","-$129.00"],["Salary deposit","+$4,250.00"],["Global transfer","-$680.00"]].map(([name, amount]) => <div key={name} className="mb-3 flex justify-between text-xs"><span className="text-slate-500">{name}</span><b>{amount}</b></div>)}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-8 -left-5 hidden rounded-xl border border-white/10 bg-[#13264a] p-4 text-white shadow-xl sm:block"><p className="text-[10px] text-slate-400">Transfer status</p><p className="mt-1 flex items-center gap-2 text-sm font-bold"><span className="h-2 w-2 rounded-full bg-emerald-400"/>Delivered</p></div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1a5cff]">Who we are</p><h2 className="mt-4 text-balance text-4xl font-bold leading-tight text-slate-950 md:text-5xl">Experience digital banking like never before.</h2></div>
          <div><p className="leading-8 text-slate-600">VaultGuard brings accounts, payments and financial tools together in one clear, protected place—whether you are at home or on the move.</p><Link href="/auth/signup" className="mt-6 inline-flex items-center gap-2 font-bold text-[#1a5cff]">Open an account <ArrowRight size={17}/></Link></div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-slate-950 md:text-4xl">Why choose VaultGuard?</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {benefits.map(({icon: Icon, title, text}) => <article key={title} className="group rounded-2xl border border-slate-200 p-7 transition hover:-translate-y-1 hover:border-[#1a5cff]/30 hover:shadow-xl hover:shadow-slate-200/60"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#edf2ff] text-[#1a5cff]"><Icon size={23}/></div><h3 className="mt-6 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-slate-600">{text}</p></article>)}
          </div>
        </div>
      </section>

      <section id="services" className="bg-[#08152f] py-24 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#82a3ff]">Services we offer</p><h2 className="mt-4 text-4xl font-bold">Everything you need, in one account.</h2></div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2">
            {services.map(({icon: Icon, title, text}) => <article key={title} className="bg-[#0b1a38] p-7 md:p-9"><Icon className="text-[#82a3ff]" size={28}/><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-3 max-w-md leading-7 text-slate-300">{text}</p></article>)}
          </div>
        </div>
      </section>

      <section id="testimonials" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1a5cff]">Testimonials</p><h2 className="mt-4 text-4xl font-bold">Built around real needs.</h2></div>
          <div className="flex gap-10"><div><p className="text-3xl font-bold text-[#1a5cff]">95%</p><p className="mt-1 text-sm text-slate-500">Member satisfaction</p></div><div><p className="text-3xl font-bold text-[#1a5cff]">24/7</p><p className="mt-1 text-sm text-slate-500">Account access</p></div></div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[{q:"VaultGuard makes keeping track of my accounts feel simple, clear and secure.",n:"Sarah J."},{q:"The account experience is polished, responsive and easy to understand.",n:"Mike T."},{q:"I like having my cards and transfers organized in one place.",n:"Amanda T."}].map((item) => <blockquote key={item.n} className="rounded-2xl border border-slate-200 bg-white p-7"><p className="leading-7 text-slate-700">“{item.q}”</p><footer className="mt-6 text-sm font-bold">{item.n}</footer></blockquote>)}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <Logo />
          <p className="text-sm text-slate-500">Copyright © 2026 VaultGuard. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
