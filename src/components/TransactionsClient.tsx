"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Search } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { Toast } from "./Toast";
import { TransferWizard } from "./TransferWizard";

type Transaction = { id: string; reference: string; description: string; method: string; status: string; amount: number | string; created_at: string; beneficiary_id?: string | null; transfer_type?: string };

export function TransactionsClient() {
  const supabase = useMemo(() => createClient(), []);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setError(authError?.message || "Please sign in again to view transactions.");
      setLoading(false);
      return;
    }
    const { data, error: queryError } = await supabase
      .from("transactions")
      .select("id,reference,description,method,status,amount,created_at,beneficiary_id,transfer_type")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setTransactions(data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void load();
    window.addEventListener("vaultguard:transactions-updated", load);
    return () => window.removeEventListener("vaultguard:transactions-updated", load);
  }, [load]);

  const filtered = transactions.filter((item) =>
    (status === "All" || item.status.toLowerCase() === status.toLowerCase()) &&
    `${item.description} ${item.reference} ${item.method}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Transaction History</h1><p className="mt-2 text-sm text-slate-500">View and manage all your transfer requests.</p></div>
        <TransferWizard triggerLabel="New Transfer" triggerClassName="inline-flex h-12 items-center gap-2 rounded-xl bg-[#091d50] px-5 text-sm font-bold text-white" />
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-slate-400"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full outline-none" placeholder="Search by name or reference..."/></label>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm"><option>All</option><option>Pending</option><option>Completed</option><option>Failed</option></select>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load transactions: {error}</p>}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[110px_1.5fr_1fr_1fr_1fr_1fr] gap-4 border-b border-slate-100 px-6 py-4 text-xs font-bold uppercase text-slate-400 md:grid"><span>Reference</span><span>Transaction</span><span>Method</span><span>Date</span><span>Status</span><span className="text-right">Amount</span></div>
        {loading ? <div className="grid min-h-[400px] place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#7467bd]"/></div> : filtered.length ? <div>{filtered.map((item) => <div key={item.id} className="grid gap-3 border-b border-slate-100 px-6 py-5 text-sm md:grid-cols-[110px_1.5fr_1fr_1fr_1fr_1fr] md:items-center"><span className="font-mono text-xs text-slate-400">{item.reference.slice(0, 8)}</span><b>{item.description}</b><span>{item.method}</span><span>{new Date(item.created_at).toLocaleDateString()}</span><span className={`font-bold capitalize ${item.status.toLowerCase() === "pending" ? "text-amber-600" : item.status.toLowerCase() === "completed" ? "text-emerald-600" : "text-slate-600"}`}>{item.status}</span><b className="text-right">${Number(item.amount).toFixed(2)}</b></div>)}</div> : <div className="grid min-h-[400px] place-items-center text-center"><div><ArrowLeftRight className="mx-auto text-slate-300"/><p className="mt-5 font-bold">No transactions found</p><p className="mt-2 text-sm text-slate-400">Try a different search/filter or submit a transfer request.</p></div></div>}
      </div>
    </div>
  );
}
