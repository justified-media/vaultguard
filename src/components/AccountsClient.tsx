"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Plus, RefreshCw, Trash2, Wallet, X } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { Toast } from "./Toast";

type Account = {
  id: string;
  name: string;
  currency: string;
  account_number: string;
  available_balance: number | string;
  status: string;
};

const DEFAULT_CURRENCIES = ["USD", "AED", "ALL"];

function currencySymbol(currency: string) {
  if (currency === "AED") return "د.إ";
  if (currency === "ALL") return "L";
  return "$";
}

export function AccountsClient() {
  const supabase = useMemo(() => createClient(), []);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw new Error(`Could not verify your session: ${authError.message}`);
      if (!user) throw new Error("You are not signed in. Sign in again, then reload this page.");

      const { data, error } = await supabase
        .from("accounts")
        .select("id,name,currency,account_number,available_balance,status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (error) throw new Error(error.message);
      setAccounts(data ?? []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load your accounts.");
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void load();
  }, [load]);

  const missingCurrencies = DEFAULT_CURRENCIES.filter(
    (currencyCode) => !accounts.some((account) => account.currency === currencyCode),
  );

  async function addAccount() {
    if (!name.trim()) {
      setToast({ message: "Enter an account name.", type: "error" });
      return;
    }

    setSaving(true);
    const { error } = await supabase.rpc("add_account", {
      p_name: name.trim(),
      p_currency: currency,
    });
    setSaving(false);

    if (error) {
      setToast({ message: error.message, type: "error" });
      return;
    }

    setToast({ message: "Account created.", type: "success" });
    setOpen(false);
    setName("");
    await load();
    window.dispatchEvent(new Event("vaultguard:accounts-updated"));
  }

  async function removeAccount(account: Account) {
    if (Number(account.available_balance) !== 0) {
      setToast({ message: "Only zero-balance accounts can be removed.", type: "error" });
      return;
    }
    if (!window.confirm(`Remove ${account.name}?`)) return;

    const { error } = await supabase.rpc("delete_account", { p_account_id: account.id });
    if (error) {
      setToast({ message: error.message, type: "error" });
      return;
    }

    setToast({ message: "Account removed.", type: "success" });
    await load();
    window.dispatchEvent(new Event("vaultguard:accounts-updated"));
  }

  async function copyNumber(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setToast({ message: "Account number copied.", type: "success" });
    } catch {
      setToast({ message: "Could not copy the account number. Select and copy it manually.", type: "error" });
    }
  }

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7467bd]">Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold">Your Accounts</h1>
          <p className="mt-2 text-sm text-slate-500">Manage your checking, business, and savings accounts.</p>
        </div>
        <button onClick={() => setOpen(true)} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#a06ff0] px-5 text-sm font-bold text-white">
          <Plus size={16} /> Add Account
        </button>
      </div>

      {loadError && (
        <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
          <p className="font-bold">Accounts could not be loaded from Supabase.</p>
          <p className="mt-2 break-words">{loadError}</p>
          <p className="mt-3">Check that all three SQL migrations completed successfully in the same Supabase project configured in Vercel, then reload.</p>
          <button onClick={() => void load()} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 font-bold text-red-900 ring-1 ring-red-200">
            <RefreshCw size={15} /> Try again
          </button>
        </div>
      )}

      {!loading && !loadError && accounts.length > 0 && missingCurrencies.length > 0 && (
        <div role="status" className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Some default accounts are missing ({missingCurrencies.join(", ")}). Run the third migration, <strong>202612250001_three_default_accounts.sql</strong>, in the correct Supabase project, then reload.
          <button onClick={() => void load()} className="ml-3 font-bold underline">Reload accounts</button>
        </div>
      )}

      {loading ? (
        <div className="grid min-h-[300px] place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#7467bd]" /></div>
      ) : accounts.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account) => (
            <article key={account.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-slate-50 text-slate-400"><Wallet /></span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">● {account.status}</span>
              </div>
              <p className="mt-5 text-lg font-bold">{account.name}</p>
              <p className="mt-1 text-sm text-slate-500">{account.currency} Wallet</p>
              <p className="mt-7 text-xs font-bold uppercase text-slate-400">Available balance</p>
              <p className="mt-2 text-3xl font-bold">{currencySymbol(account.currency)}{Number(account.available_balance).toFixed(2)}</p>
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-xs text-slate-400">Account Number</p>
                <div className="mt-1 flex items-center justify-between">
                  <b className="text-sm">{account.account_number}</b>
                  <div className="flex gap-3 text-slate-400">
                    <button onClick={() => void copyNumber(account.account_number)} aria-label="Copy account number"><Copy size={16} /></button>
                    <button onClick={() => void removeAccount(account)} aria-label="Delete account"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : !loadError ? (
        <div className="grid min-h-[300px] place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div>
            <Wallet className="mx-auto text-slate-300" size={40} />
            <h2 className="mt-4 text-lg font-bold">No accounts found for this user</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              The page is connected and queried Supabase successfully, but returned zero rows for the signed-in user. Run the third migration to backfill existing users. If it has run, verify the SQL Editor is using the same Supabase project and that the accounts belong to the email you signed in with.
            </p>
            <button onClick={() => void load()} className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-bold">
              <RefreshCw size={15} /> Reload accounts
            </button>
          </div>
        </div>
      ) : null}

      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="flex justify-between"><h2 className="text-xl font-bold">Add account</h2><button onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button></div>
            <div className="mt-6 space-y-4">
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Account name" className="h-12 w-full rounded-xl border border-slate-200 px-4" />
              <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 px-4"><option>USD</option><option>AED</option><option>GBP</option><option>EUR</option><option>ALL</option></select>
              <button onClick={() => void addAccount()} disabled={saving || !name.trim()} className="h-12 w-full rounded-xl bg-[#091d50] text-sm font-bold text-white disabled:opacity-50">{saving ? "Creating..." : "Create account"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
