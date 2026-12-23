import Link from "next/link";
import { ArrowRight, Plus, Send, WalletCards } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profileRes, accountsRes, cardsRes, transactionsRes] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.from("accounts").select("*").eq("user_id", user.id),
    supabase.from("cards").select("*").eq("user_id", user.id),
    supabase.from("transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
  ]);

  const profile = profileRes.data;
  const accounts = accountsRes.data || [];
  const cards = cardsRes.data || [];
  const transactions = transactionsRes.data || [];
  const balance = accounts.reduce((sum, account) => sum + Number(account.available_balance || 0), 0);
  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Welcome, {firstName}</h1></div>
        <Link href="/dashboard/transactions" className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#091d50] px-5 text-sm font-bold text-white shadow-lg shadow-slate-300"><Send size={16}/>New transfer</Link>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="min-h-[190px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#7467bd]">VaultGuard</p><h2 className="mt-3 text-2xl font-bold">All currencies,<br/><span className="text-[#7467bd]">in one place.</span></h2><p className="mt-3 text-sm text-slate-500">Manage your accounts seamlessly.</p><Link href="/dashboard/accounts" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#091d50] px-4 py-3 text-xs font-bold text-white">Manage accounts</Link>
          </article>
          <article className="min-h-[190px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex justify-between"><div><p className="text-sm font-bold">Balance</p><p className="mt-2 text-xs text-slate-400">Available funds</p></div><Link href="/dashboard/accounts" className="text-xs font-bold text-[#7467bd]">Details <ArrowRight className="inline" size={13}/></Link></div><p className="mt-5 text-4xl font-bold">${balance.toLocaleString(undefined,{minimumFractionDigits:2})}</p><div className="mt-7 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[38%] rounded-full bg-[#7664c9]"/></div>
          </article>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex justify-between text-sm"><b>Your cards</b><span className="font-bold text-slate-400">{cards.length}</span></div>
          {cards.length ? <div className="mt-5 space-y-3">{cards.slice(0,2).map((card) => <div key={card.id} className="rounded-xl bg-[#091d50] p-4 text-white"><p className="text-xs opacity-70">{card.name}</p><p className="mt-3 font-bold">•••• {card.card_number.slice(-4)}</p></div>)}</div> : <div className="mt-5 grid h-[180px] place-items-center rounded-xl border border-dashed border-slate-200 text-center"><div><WalletCards className="mx-auto text-slate-300"/><p className="mt-3 text-sm font-bold">No active cards</p></div></div>}
          <Link href="/dashboard/cards" className="mt-5 flex justify-end text-xs font-bold text-[#7467bd]">Manage cards <ArrowRight className="ml-1" size={13}/></Link>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex justify-between"><b>Quick send</b><Link href="/dashboard/transactions" className="text-xs font-bold text-[#7467bd]">View all</Link></div>
          <div className="mt-6 text-3xl font-bold text-slate-300">$0.00</div><button className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-[#7467bd]"><Send size={15}/>Transfer</button>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex justify-between"><b>Recent activity</b><Link href="/dashboard/transactions" className="text-xs font-bold text-[#7467bd]">See all</Link></div>
          {transactions.length ? <div className="mt-5 space-y-3">{transactions.map((item) => <div key={item.id} className="flex justify-between border-b border-slate-100 pb-3 text-sm"><span>{item.description}</span><b>${Number(item.amount).toFixed(2)}</b></div>)}</div> : <div className="mt-10 text-center text-sm text-slate-400"><Plus className="mx-auto mb-2"/>No activity yet</div>}
        </article>
      </div>
    </div>
  );
}
