"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Search, Send, X } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { Toast } from "./Toast";

export function TransactionsClient() {
  const supabase=createClient();
  const [transactions,setTransactions]=useState<any[]>([]);
  const [accounts,setAccounts]=useState<any[]>([]);
  const [search,setSearch]=useState(""); const [status,setStatus]=useState("All");
  const [open,setOpen]=useState(false); const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false);
  const [toast,setToast]=useState<{message:string,type:"success"|"error"}|null>(null);
  const [form,setForm]=useState({source:"",destination:"",amount:"",description:""});

  async function load(){
    setLoading(true); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
    const [tx,acc]=await Promise.all([
      supabase.from("transactions").select("*").eq("user_id",user.id).order("created_at",{ascending:false}),
      supabase.from("accounts").select("*").eq("user_id",user.id).order("created_at"),
    ]);
    setTransactions(tx.data||[]); setAccounts(acc.data||[]); setLoading(false);
  }
  useEffect(()=>{load()},[]);

  async function transfer(){
    setSaving(true); setToast(null);
    const amount=Number(form.amount);
    if(!form.source||!form.destination||amount<=0){setToast({message:"Complete every transfer field.",type:"error"});setSaving(false);return;}
    const {error}=await supabase.rpc("transfer_funds",{p_source_account_id:form.source,p_destination_account_number:form.destination,p_amount:amount,p_description:form.description});
    setSaving(false);
    if(error){setToast({message:error.message,type:"error"});return;}
    setToast({message:"Transfer completed successfully.",type:"success"}); setOpen(false); setForm({source:"",destination:"",amount:"",description:""}); await load(); window.dispatchEvent(new Event("vaultguard:accounts-updated"));
  }

  const filtered=transactions.filter((item)=>
    (status==="All"||item.status===status)&&(`${item.description} ${item.reference} ${item.method}`.toLowerCase().includes(search.toLowerCase()))
  );

  return <div>
    {toast&&<Toast {...toast} onClose={()=>setToast(null)}/>} 
    <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Transaction History</h1><p className="mt-2 text-sm text-slate-500">View and manage all your past transactions.</p></div><button onClick={()=>setOpen(true)} className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#091d50] px-5 text-sm font-bold text-white"><Send size={16}/>New Transfer</button></div>
    <div className="mb-4 flex flex-col gap-3 sm:flex-row"><label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-slate-400"><Search size={16}/><input value={search} onChange={(e)=>setSearch(e.target.value)} className="w-full outline-none" placeholder="Search by name or reference..."/></label><select value={status} onChange={(e)=>setStatus(e.target.value)} className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm"><option>All</option><option>Completed</option><option>Pending</option><option>Failed</option></select></div>
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="hidden grid-cols-[110px_1.5fr_1fr_1fr_1fr_1fr] gap-4 border-b border-slate-100 px-6 py-4 text-xs font-bold uppercase text-slate-400 md:grid"><span>Reference</span><span>Transaction</span><span>Method</span><span>Date</span><span>Status</span><span className="text-right">Amount</span></div>{loading?<div className="grid min-h-[400px] place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#7467bd]"/></div>:filtered.length?<div>{filtered.map((item)=><div key={item.id} className="grid gap-3 border-b border-slate-100 px-6 py-5 text-sm md:grid-cols-[110px_1.5fr_1fr_1fr_1fr_1fr] md:items-center"><span className="font-mono text-xs text-slate-400">{item.reference.slice(0,8)}</span><b>{item.description}</b><span>{item.method}</span><span>{new Date(item.created_at).toLocaleDateString()}</span><span className="font-bold text-emerald-600">{item.status}</span><b className="text-right">${Number(item.amount).toFixed(2)}</b></div>)}</div>:<div className="grid min-h-[400px] place-items-center text-center"><div><ArrowLeftRight className="mx-auto text-slate-300"/><p className="mt-5 font-bold">No transactions found</p></div></div>}</div>

    {open&&<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/40 p-4"><div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">New transfer</h2><button onClick={()=>setOpen(false)} aria-label="Close"><X size={18}/></button></div><div className="mt-6 space-y-4"><select value={form.source} onChange={(e)=>setForm({...form,source:e.target.value})} className="h-12 w-full rounded-xl border border-slate-200 px-4"><option value="">Select source account</option>{accounts.map((a)=><option key={a.id} value={a.id}>{a.name} — {a.account_number}</option>)}</select><input value={form.destination} onChange={(e)=>setForm({...form,destination:e.target.value})} placeholder="Destination account number" className="h-12 w-full rounded-xl border border-slate-200 px-4"/><input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e)=>setForm({...form,amount:e.target.value})} placeholder="Amount" className="h-12 w-full rounded-xl border border-slate-200 px-4"/><input value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} placeholder="Description (optional)" className="h-12 w-full rounded-xl border border-slate-200 px-4"/><button onClick={transfer} disabled={saving} className="h-12 w-full rounded-xl bg-[#091d50] text-sm font-bold text-white disabled:opacity-50">{saving?<span className="inline-flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"/>Processing...</span>:"Complete Transfer"}</button></div></div></div>}
  </div>;
}
