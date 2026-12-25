"use client";

import { CheckCircle2, XCircle, X } from "lucide-react";

export function Toast({ message, type = "success", onClose }: { message: string; type?: "success" | "error"; onClose: () => void }) {
  if (!message) return null;
  return (
    <div className="fixed right-4 top-20 z-[100] flex max-w-sm items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xl">
      {type === "success" ? <CheckCircle2 className="shrink-0 text-emerald-500" size={20}/> : <XCircle className="shrink-0 text-red-500" size={20}/>} 
      <p className="text-sm font-semibold text-slate-700">{message}</p>
      <button onClick={onClose} className="ml-auto text-slate-400" aria-label="Close notification"><X size={16}/></button>
    </div>
  );
}
