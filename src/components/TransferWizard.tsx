"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, LoaderCircle, Plus, Send, UserRound, X } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { Toast } from "./Toast";

type Account = { id: string; name: string; currency: string; account_number: string; available_balance: number | string };
type Beneficiary = { id: string; name: string; bank_name: string; account_number: string };
type WizardStep = "beneficiary" | "transfer" | "confirm";

export function TransferWizard({ triggerLabel = "Transfer", triggerClassName }: { triggerLabel?: string; triggerClassName?: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<WizardStep>("beneficiary");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
  const [sourceAccount, setSourceAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [transferType, setTransferType] = useState<"local" | "international">("local");
  const [beneficiaryForm, setBeneficiaryForm] = useState({ name: "", bank: "", account: "" });
  const [loadingData, setLoadingData] = useState(false);
  const [savingBeneficiary, setSavingBeneficiary] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const selectedAccount = accounts.find((account) => account.id === sourceAccount);
  const recipient = beneficiaries.find((beneficiary) => beneficiary.id === selectedBeneficiary);
  const numericAmount = Number(amount);
  const available = Number(selectedAccount?.available_balance || 0);

  async function loadData() {
    setLoadingData(true);
    setError("");
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setError(authError?.message || "Please sign in again to make a transfer.");
      setLoadingData(false);
      return;
    }
    const [accountResult, beneficiaryResult] = await Promise.all([
      supabase.from("accounts").select("id,name,currency,account_number,available_balance").eq("user_id", user.id).order("created_at"),
      supabase.from("beneficiaries").select("id,name,bank_name,account_number").eq("user_id", user.id).order("created_at", { ascending: false }),
    ]);
    if (accountResult.error) setError(accountResult.error.message);
    else setAccounts(accountResult.data || []);
    if (beneficiaryResult.error) setError(beneficiaryResult.error.message);
    else setBeneficiaries(beneficiaryResult.data || []);
    if (!sourceAccount && accountResult.data?.[0]) setSourceAccount(accountResult.data[0].id);
    setLoadingData(false);
  }

  useEffect(() => {
    if (open) void loadData();
  // Reload data when the modal opens; source selection is managed by the user thereafter.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function reset() {
    setStep("beneficiary");
    setBeneficiaryForm({ name: "", bank: "", account: "" });
    setSelectedBeneficiary("");
    setAmount("");
    setDescription("");
    setError("");
  }

  function close() {
    if (submitting || savingBeneficiary) return;
    setOpen(false);
    reset();
  }

  async function saveBeneficiary(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const name = beneficiaryForm.name.trim();
    const bank = beneficiaryForm.bank.trim();
    const account = beneficiaryForm.account.trim();
    if (!name || !bank || !account) {
      setError("Enter the beneficiary name, bank name, and account number.");
      return;
    }

    setSavingBeneficiary(true);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setError(authError?.message || "Please sign in again.");
      setSavingBeneficiary(false);
      return;
    }
    const { data, error: insertError } = await supabase
      .from("beneficiaries")
      .insert({ user_id: user.id, name, bank_name: bank, account_number: account })
      .select("id,name,bank_name,account_number")
      .single();
    setSavingBeneficiary(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setBeneficiaries((items) => [data, ...items]);
    setSelectedBeneficiary(data.id);
    setStep("transfer");
    window.dispatchEvent(new Event("vaultguard:beneficiaries-updated"));
  }

  function reviewTransfer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!recipient) {
      setError("Choose a beneficiary before continuing.");
      return;
    }
    if (!selectedAccount) {
      setError("Choose a source account.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || Math.round(numericAmount * 100) !== numericAmount * 100) {
      setError("Enter a valid amount with no more than two decimal places.");
      return;
    }
    if (numericAmount > available) {
      setError("The transfer amount exceeds this account's available balance.");
      return;
    }
    setStep("confirm");
  }

  async function submitTransfer() {
    if (!recipient || !selectedAccount) return;
    setSubmitting(true);
    setError("");
    const { error: rpcError } = await supabase.rpc("request_beneficiary_transfer", {
      p_source_account_id: selectedAccount.id,
      p_beneficiary_id: recipient.id,
      p_amount: numericAmount,
      p_description: description.trim() || `Transfer to ${recipient.name}`,
      p_transfer_type: transferType,
    });
    setSubmitting(false);
    if (rpcError) {
      setStep("transfer");
      setError(rpcError.message);
      return;
    }

    setOpen(false);
    reset();
    setToast({ message: "Transfer submitted and is pending review.", type: "success" });
    window.dispatchEvent(new Event("vaultguard:transactions-updated"));
    window.dispatchEvent(new Event("vaultguard:accounts-updated"));
  }

  function currencySymbol(currency: string) {
    if (currency === "AED") return "د.إ";
    if (currency === "ALL") return "L";
    return "$";
  }

  const inputClass = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#9c68e8] focus:ring-4 focus:ring-[#9c68e8]/10";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <button onClick={() => setOpen(true)} className={triggerClassName || "inline-flex h-12 items-center gap-2 rounded-xl bg-[#a06ff0] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#925be5]"}>
        <Send size={16} />{triggerLabel}
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-slate-950/45 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="transfer-title" className="my-auto w-full max-w-[760px] rounded-3xl bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9c68e8]">VaultGuard transfers</p>
                <h2 id="transfer-title" className="mt-1 text-2xl font-bold text-slate-950">{step === "beneficiary" ? "Add Beneficiary" : step === "transfer" ? "New Transfer" : "Confirm Transfer"}</h2>
                <p className="mt-1 text-sm text-slate-500">{step === "beneficiary" ? "Save who you’re sending money to." : step === "transfer" ? "Review the transfer details before proceeding." : "Review and confirm your transfer request."}</p>
              </div>
              <button onClick={close} disabled={savingBeneficiary || submitting} aria-label="Close transfer" className="rounded-full p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40"><X size={20}/></button>
            </div>

            <div className="mt-6 flex items-center gap-2" aria-label="Transfer progress">
              {["Beneficiary", "Details", "Confirm"].map((label, index) => {
                const activeIndex = step === "beneficiary" ? 0 : step === "transfer" ? 1 : 2;
                return <div key={label} className="flex flex-1 items-center gap-2"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${index <= activeIndex ? "bg-[#9c68e8] text-white" : "bg-slate-100 text-slate-400"}`}>{index < activeIndex ? <Check size={14}/> : index + 1}</span><span className={`hidden text-xs font-semibold sm:block ${index <= activeIndex ? "text-slate-800" : "text-slate-400"}`}>{label}</span>{index < 2 && <span className="h-px flex-1 bg-slate-200"/>}</div>;
              })}
            </div>

            {loadingData ? (
              <div className="grid min-h-56 place-items-center"><LoaderCircle className="animate-spin text-[#9c68e8]" size={30}/></div>
            ) : step === "beneficiary" ? (
              <form onSubmit={saveBeneficiary} className="mt-6 space-y-4">
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <label className={labelClass}>Beneficiary Name<input required autoComplete="name" value={beneficiaryForm.name} onChange={(event) => setBeneficiaryForm({ ...beneficiaryForm, name: event.target.value })} placeholder="e.g. John Doe" className={`${inputClass} mt-2`}/></label>
                <label className={labelClass}>Bank Name<input required value={beneficiaryForm.bank} onChange={(event) => setBeneficiaryForm({ ...beneficiaryForm, bank: event.target.value })} placeholder="e.g. Example Bank" className={`${inputClass} mt-2`}/></label>
                <label className={labelClass}>Account Number<input required inputMode="numeric" value={beneficiaryForm.account} onChange={(event) => setBeneficiaryForm({ ...beneficiaryForm, account: event.target.value.replace(/\s/g, "") })} placeholder="Account number" className={`${inputClass} mt-2`}/></label>
                <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                  <button type="button" onClick={close} className="h-12 rounded-xl px-5 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                  <button disabled={savingBeneficiary || !beneficiaryForm.name.trim() || !beneficiaryForm.bank.trim() || !beneficiaryForm.account.trim()} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#9c68e8] px-6 text-sm font-bold text-white disabled:opacity-50">{savingBeneficiary ? <><LoaderCircle className="animate-spin" size={16}/>Saving beneficiary...</> : <><Plus size={16}/>Save beneficiary</>}</button>
                </div>
              </form>
            ) : step === "transfer" ? (
              <form onSubmit={reviewTransfer} className="mt-6 space-y-4">
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-bold">
                  <button type="button" onClick={() => setTransferType("local")} className={`h-10 rounded-lg ${transferType === "local" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Local</button>
                  <button type="button" onClick={() => setTransferType("international")} className={`h-10 rounded-lg ${transferType === "international" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>International</button>
                </div>
                <label className={labelClass}>Recipient Type<select value={selectedBeneficiary} onChange={(event) => setSelectedBeneficiary(event.target.value)} className={inputClass}><option value="">Select beneficiary</option>{beneficiaries.map((beneficiary) => <option key={beneficiary.id} value={beneficiary.id}>{beneficiary.name} · {beneficiary.bank_name} · {beneficiary.account_number}</option>)}</select></label>
                <div className="grid gap-4 sm:grid-cols-[.65fr_1.35fr]">
                  <label className={labelClass}>Amount<input required type="number" min="0.01" step="0.01" max={available} value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" className={inputClass}/></label>
                  <label className={labelClass}>From Account<select value={sourceAccount} onChange={(event) => setSourceAccount(event.target.value)} className={inputClass}><option value="">Select source account</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.currency} · {account.name} · {currencySymbol(account.currency)}{Number(account.available_balance).toFixed(2)}</option>)}</select><span className="mt-1 block text-xs font-normal text-slate-400">Available: {selectedAccount ? `${currencySymbol(selectedAccount.currency)}${available.toFixed(2)} ${selectedAccount.currency}` : "Select an account"}</span></label>
                </div>
                <label className={labelClass}>Description <span className="font-normal text-slate-400">(Optional)</span><input maxLength={120} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is this transfer for?" className={`${inputClass} mt-2`}/></label>
                {recipient && <div className="flex items-center gap-3 rounded-xl bg-[#f7f3fd] p-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#eadcfb] text-[#8053be]"><UserRound size={18}/></span><div className="min-w-0"><p className="truncate text-sm font-bold">{recipient.name}</p><p className="truncate text-xs text-slate-500">{recipient.bank_name} · {recipient.account_number}</p></div><button type="button" onClick={() => setStep("beneficiary")} className="ml-auto shrink-0 text-xs font-bold text-[#8053be]">Add another</button></div>}
                <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row"><button type="button" onClick={() => setStep("beneficiary")} className="h-12 rounded-xl px-5 text-sm font-bold text-slate-600 hover:bg-slate-50">Back</button><button disabled={!recipient || !selectedAccount || !amount || numericAmount <= 0} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#9c68e8] px-6 text-sm font-bold text-white disabled:opacity-50">Continue <ChevronRight size={17}/></button></div>
              </form>
            ) : (
              <div className="mt-6">
                {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <div className="rounded-2xl bg-[#f7f5fb] p-5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4"><div><p className="text-xs text-slate-500">Transfer amount</p><p className="mt-1 text-3xl font-bold">{currencySymbol(selectedAccount?.currency || "USD")}{numericAmount.toFixed(2)}</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold capitalize text-amber-800">Pending</span></div>
                  <dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">To beneficiary</dt><dd className="text-right font-bold">{recipient?.name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Bank</dt><dd className="text-right font-bold">{recipient?.bank_name}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Account number</dt><dd className="text-right font-bold">{recipient?.account_number}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">From account</dt><dd className="text-right font-bold">{selectedAccount?.name} · {selectedAccount?.currency}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Transfer type</dt><dd className="text-right font-bold capitalize">{transferType}</dd></div>{description.trim() && <div className="flex justify-between gap-4"><dt className="text-slate-500">Description</dt><dd className="max-w-[60%] text-right font-bold">{description.trim()}</dd></div>}</dl>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-500">This demo submits a pending transfer request. No external bank payment is sent.</p>
                <div className="mt-5 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row"><button disabled={submitting} onClick={() => { setError(""); setStep("transfer"); }} className="h-12 rounded-xl px-5 text-sm font-bold text-slate-600 hover:bg-slate-50">Back to details</button><button disabled={submitting} onClick={() => void submitTransfer()} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#9c68e8] px-6 text-sm font-bold text-white disabled:opacity-50">{submitting ? <><LoaderCircle className="animate-spin" size={16}/>Submitting...</> : <>Confirm Transfer <ChevronRight size={17}/></>}</button></div>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
