import { ArrowLeftRight, Search } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export default async function TransactionsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const transactionsResult = await supabase.from("transactions").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
  const transactions = transactionsResult.data ?? [];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Transaction History</h1><p className="mt-2 text-sm text-slate-500">View and manage all your past transactions.</p></div>
        <div className="flex gap-3"><label className="hidden h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-slate-400 sm:flex"><Search size={16}/><input className="w-44 outline-none" placeholder="Search by name or ref..."/></label><button className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm">All Types</button><button className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm">All Status</button></div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[110px_1.5fr_1fr_1fr_1fr_1fr] gap-4 border-b border-slate-100 px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-400 md:grid"><span>Transaction ID</span><span>Transaction</span><span>Method</span><span>Date</span><span>Status</span><span className="text-right">Amount</span></div>
        {transactions.length ? <div>{transactions.map((item) => <div key={item.id} className="grid gap-3 border-b border-slate-100 px-6 py-5 text-sm md:grid-cols-[110px_1.5fr_1fr_1fr_1fr_1fr] md:items-center"><span className="font-mono text-xs text-slate-400">{item.reference.slice(0,8)}</span><b>{item.description}</b><span>{item.method}</span><span>{new Date(item.created_at).toLocaleDateString()}</span><span className="font-bold text-emerald-600">{item.status}</span><b className="text-right">${Number(item.amount).toFixed(2)}</b></div>)}</div> : <div className="grid min-h-[400px] place-items-center text-center"><div><ArrowLeftRight className="mx-auto text-slate-300" size={38}/><p className="mt-5 font-bold">No transactions found</p><p className="mt-2 text-sm text-slate-400">Adjust your filters or make a new transfer.</p></div></div>}
      </div>
    </div>
  );
}
