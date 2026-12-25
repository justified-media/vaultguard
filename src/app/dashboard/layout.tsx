import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { DashboardShell } from "@/components/DashboardShell";

export const instant = false;

function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#f4f3fb]">
      <div className="h-[68px] bg-[#9d94d9]" />
      <div className="grid min-h-[calc(100vh-68px)] place-items-center text-sm font-medium text-slate-500">
        Loading your secure dashboard…
      </div>
    </div>
  );
}

async function AuthenticatedDashboard({ children }: { children: React.ReactNode }) {
  await connection();
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const { data: accounts } = await supabase
    .from("accounts")
    .select("id,name,currency,available_balance")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <DashboardShell
      name={profile?.full_name || user.email?.split("@")[0] || "Account Holder"}
      accounts={accounts || []}
    >
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
