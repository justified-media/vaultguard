"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { TransferWizard } from "./TransferWizard";

type Beneficiary = { id: string; name: string; bank_name: string; account_number: string };

export function DashboardQuickSend({ balance }: { balance: number }) {
  const supabase = useMemo(() => createClient(), []);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);

  useEffect(() => {
    let active = true;
    async function loadBeneficiaries() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("beneficiaries")
        .select("id,name,bank_name,account_number")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);
      if (active) setBeneficiaries(data || []);
    }
    void loadBeneficiaries();
    window.addEventListener("vaultguard:beneficiaries-updated", loadBeneficiaries);
    return () => {
      active = false;
      window.removeEventListener("vaultguard:beneficiaries-updated", loadBeneficiaries);
    };
  }, [supabase]);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <b>Quick Send</b>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-500"><Users size={14}/>Transfer to your beneficiaries</p>
        </div>
        <Link href="/dashboard/transactions" className="text-xs font-bold text-[#9c68e8]">View all</Link>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-3xl font-bold text-slate-800">${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        <TransferWizard triggerLabel="Transfer" triggerClassName="inline-flex h-11 items-center gap-2 rounded-xl bg-[#f0e8ff] px-4 text-sm font-bold text-[#8748d6] transition hover:bg-[#e8dcfb]" />
      </div>
      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between"><span className="text-xs text-slate-500">Recent beneficiaries</span><Link href="/dashboard/transactions" className="text-xs font-bold text-[#9c68e8]">See all</Link></div>
        <div className="flex items-center gap-3">
          {beneficiaries.map((beneficiary) => (
            <div key={beneficiary.id} title={`${beneficiary.name} · ${beneficiary.bank_name}`} className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#ff5791] to-[#e52d73] text-xs font-bold text-white">
              {beneficiary.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
            </div>
          ))}
          <TransferWizard triggerLabel="" triggerClassName="grid h-10 w-10 place-items-center rounded-full border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-[#9c68e8] hover:text-[#9c68e8]" />
          {beneficiaries.length === 0 && <span className="text-xs text-slate-400">No beneficiaries yet</span>}
        </div>
      </div>
    </article>
  );
}
