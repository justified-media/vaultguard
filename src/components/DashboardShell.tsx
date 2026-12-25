"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, CreditCard, Grid2X2, Landmark, LayoutGrid, LogOut, Settings,
  Send, Users, WalletCards,
} from "lucide-react";
import { Logo } from "./Logo";
import { createClient } from "@/lib/supabase-browser";
import { useEffect, useState } from "react";

const nav = [
  { label: "Dashboard", href: "/dashboard", icon: Grid2X2 },
  { label: "Transactions", href: "/dashboard/transactions", icon: Send },
  { label: "Cards", href: "/dashboard/cards", icon: CreditCard },
  { label: "Loans", href: "/dashboard/loans", icon: Landmark },
  { label: "Accounts", href: "/dashboard/accounts", icon: WalletCards },
];

export function DashboardShell({
  children,
  name = "Account Holder",
  accounts = [],
}: {
  children: React.ReactNode;
  name?: string;
  accounts?: Array<{id:string;name:string;currency:string;available_balance:number|string}>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{id:string;title:string;message:string;read:boolean}>>([]);
  const [loggingOut, setLoggingOut] = useState(false);
  const [accountBalances, setAccountBalances] = useState(accounts);

  async function logout() {
    setLoggingOut(true);
    await createClient().auth.signOut();
    router.replace("/auth/login");
    router.refresh();
  }

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data } = await supabase
        .from("notifications")
        .select("id,title,message,read")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8);
      setNotifications(data || []);
    });
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const loadAccounts = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("accounts")
        .select("id,name,currency,available_balance")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });
      if (active) setAccountBalances(data || []);
    };
    loadAccounts();
    window.addEventListener("vaultguard:accounts-updated", loadAccounts);
    return () => {
      active = false;
      window.removeEventListener("vaultguard:accounts-updated", loadAccounts);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#f4f3fb] text-slate-950">
      <header className="fixed left-0 right-0 top-0 z-40 h-[68px] bg-[#9d94d9] px-4 lg:px-6">
        <div className="mx-auto flex h-full max-w-[1500px] items-center gap-5">
          <Link href="/dashboard" className="flex min-w-[210px] items-center">
            <Logo className="[&_span:last-child]:text-white [&_span:last-child_span]:text-[#dbe2ff]" />
          </Link>
          <nav className="hidden flex-1 items-center gap-2 md:flex">
            {nav.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className={`flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold ${pathname === href ? "bg-white/25 text-white shadow-sm" : "text-white/85 hover:bg-white/10"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Link href="/dashboard/settings" className="ml-auto grid h-10 w-10 place-items-center rounded-full text-white/90" aria-label="Settings"><Settings size={19}/></Link>
          <div className="relative">
            <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="relative grid h-10 w-10 place-items-center rounded-full text-white/90" aria-label="Notifications"><Bell size={19}/>{notifications.some((item) => !item.read) && <span className="absolute right-2 top-1 h-2 w-2 rounded-full border border-[#9d94d9] bg-amber-400"/>}</button>
            {notificationsOpen && <div className="absolute right-0 top-12 w-[320px] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl"><div className="mb-2 flex items-center justify-between px-2"><b className="text-sm">Notifications</b><button onClick={async () => { const supabase=createClient(); await supabase.from("notifications").update({read:true}).neq("read",true); setNotifications((items)=>items.map((item)=>({...item,read:true}))); }} className="text-xs font-bold text-[#7467bd]">Mark all read</button></div>{notifications.length ? notifications.map((item)=><div key={item.id} className={`rounded-xl p-3 ${item.read ? "" : "bg-[#f4f2ff]"}`}><p className="text-sm font-bold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.message}</p></div>) : <p className="p-4 text-center text-sm text-slate-400">No notifications</p>}</div>}
          </div>
          <Link href="/dashboard/settings" className="flex items-center gap-2 text-white"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#6853a8] text-sm font-bold">{initials}</span><span className="hidden text-sm font-bold lg:block">{name}</span></Link>
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-[68px] z-30 hidden w-[72px] flex-col items-center border-r border-slate-200 bg-white py-5 lg:flex">
        <Link href="/dashboard" className="grid h-10 w-10 place-items-center rounded-lg text-slate-500"><LayoutGrid size={18}/></Link>
        <div className="mt-5 flex flex-col gap-5">
          {accountBalances.slice(0, 3).map((account) => {
            const symbol = account.currency === "AED" ? "د.إ" : account.currency === "ALL" ? "L" : "$";
            const amount = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(Number(account.available_balance) || 0);
            return (
              <Link
                key={account.id}
                href="/dashboard/accounts"
                title={`${account.name} balance: ${symbol}${Number(account.available_balance).toFixed(2)} ${account.currency}`}
                aria-label={`${account.name} balance ${symbol}${Number(account.available_balance).toFixed(2)} ${account.currency}`}
                className={`grid h-11 w-11 place-items-center rounded-full border text-[10px] font-bold transition ${pathname === "/dashboard/accounts" ? "border-2 border-[#7f73d9] bg-[#091d50] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-[#7f73d9]"}`}
              >
                <span>{symbol}{amount}</span>
              </Link>
            );
          })}
          <Link href="/dashboard/accounts" className="grid h-10 w-10 place-items-center rounded-full border border-dashed border-slate-300 text-slate-400" aria-label="Add account">+</Link>
        </div>
        <button onClick={logout} disabled={loggingOut} className="mt-auto grid h-10 w-10 place-items-center rounded-lg text-red-400 disabled:opacity-50" aria-label="Sign out">{loggingOut ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500"/> : <LogOut size={18}/>}</button>
      </aside>

      <div className="pt-[68px] lg:pl-[72px]">
        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-slate-200 bg-white md:hidden">
        {nav.slice(0, 5).map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-1 text-[10px] font-bold ${pathname === href ? "text-[#6557bd]" : "text-slate-400"}`}><Icon size={18}/>{label}</Link>
        ))}
      </nav>
    </main>
  );
}
