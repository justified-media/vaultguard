import { Copy, Plus, Trash2, Wallet } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export default async function AccountsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const accountsResult = await supabase.from("accounts").select("*").eq("user_id", user!.id);
  const accounts = accountsResult.data ?? [];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Your Accounts</h1><p className="mt-2 text-sm text-slate-500">Manage your checking, savings, and investment accounts.</p></div><button className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#a06ff0] px-5 text-sm font-bold text-white"><Plus size={16}/>Add Account</button></div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {accounts.map((account) => <article key={account.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl bg-slate-50 text-slate-400"><Wallet/></span><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">● Active</span></div><p className="mt-5 text-lg font-bold">{account.name}</p><p className="mt-1 text-sm text-slate-500">{account.currency} Wallet</p><p className="mt-7 text-xs font-bold uppercase text-slate-400">Available balance</p><p className="mt-2 text-3xl font-bold">{account.currency === "AED" ? "د.إ" : "$"}{Number(account.available_balance).toFixed(2)}</p><div className="mt-6 border-t border-slate-100 pt-5"><p className="text-xs text-slate-400">Account Number</p><div className="mt-1 flex items-center justify-between"><b className="text-sm">{account.account_number}</b><div className="flex gap-3 text-slate-400"><button aria-label="Copy account number"><Copy size={16}/></button><button aria-label="Delete account"><Trash2 size={16}/></button></div></div></div></article>)}
      </div>
    </div>
  );
}
