import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { DashboardShell } from "@/components/DashboardShell";

export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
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

  return <DashboardShell name={profile?.full_name || user.email?.split("@")[0] || "Account Holder"} accounts={accounts || []}>{children}</DashboardShell>;
}
