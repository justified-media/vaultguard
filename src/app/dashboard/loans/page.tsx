import { FileText, Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export default async function LoansPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const loansResult = await supabase.from("loans").select("*").eq("user_id", user!.id);
  const loans = loansResult.data ?? [];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Loans Management</h1><p className="mt-2 text-sm text-slate-500">Apply for and manage your loan applications.</p></div><button className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#a06ff0] px-5 text-sm font-bold text-white"><Plus size={16}/>Apply for Loan</button></div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr] gap-4 border-b border-slate-100 px-6 py-4 text-xs font-bold uppercase text-slate-400 md:grid"><span>Loan ID</span><span>Destination Account</span><span>Amount</span><span>Interest Rate</span><span>Due Date</span><span>Status</span></div>
        {loans.length ? <div>{loans.map((loan) => <div key={loan.id} className="grid gap-3 border-b border-slate-100 px-6 py-5 text-sm md:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr]"><span>{loan.loan_number}</span><span>{loan.destination_account_id || "—"}</span><b>${Number(loan.amount).toFixed(2)}</b><span>{loan.interest_rate}%</span><span>{loan.due_date || "—"}</span><b className="text-amber-600">{loan.status}</b></div>)}</div> : <div className="grid min-h-[400px] place-items-center text-center"><div><FileText className="mx-auto text-slate-300" size={38}/><p className="mt-5 font-bold">No loans found</p><p className="mt-2 text-sm text-slate-400">Apply for a new loan to get started.</p></div></div>}
      </div>
    </div>
  );
}
