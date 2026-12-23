import Link from "next/link";
import { CreditCard, Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export default async function CardsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const cardsResult = await supabase.from("cards").select("*").eq("user_id", user!.id);
  const cards = cardsResult.data ?? [];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p><h1 className="mt-1 text-3xl font-bold">Virtual Cards</h1><p className="mt-2 text-sm text-slate-500">Manage your virtual debit and credit cards.</p></div><button className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#a06ff0] px-5 text-sm font-bold text-white"><Plus size={16}/>Issue New Card</button></div>
      <div className="min-h-[520px] rounded-2xl border border-dashed border-slate-200 bg-white">
        {cards.length ? <div className="grid gap-5 p-6 md:grid-cols-2 xl:grid-cols-3">{cards.map((card) => <article key={card.id} className="rounded-2xl bg-[#091d50] p-6 text-white"><div className="flex justify-between"><CreditCard/><span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs">{card.status}</span></div><p className="mt-12 text-sm opacity-70">{card.name}</p><p className="mt-3 font-mono text-xl">•••• •••• •••• {card.card_number.slice(-4)}</p></article>)}</div> : <div className="grid min-h-[520px] place-items-center text-center"><div><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-slate-50"><CreditCard className="text-slate-400" size={32}/></span><p className="mt-5 font-bold">No Cards Issued</p><p className="mt-2 text-sm text-slate-400">You haven't requested any virtual cards yet.</p><button className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#a06ff0] px-5 text-sm font-bold text-white"><Plus size={15}/>Issue a Virtual Card</button></div></div>}
      </div>
    </div>
  );
}
