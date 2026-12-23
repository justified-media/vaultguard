"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { createClient } from "@/lib/supabase-browser";

const supabase = createClient();

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Verifying your email...");

  useEffect(() => {
    async function verify() {
      if (!supabase) {
        setStatus("Supabase is not configured.");
        return;
      }

      const search = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const params = [search, hash];

      const getParam = (name: string) =>
        params.map((values) => values.get(name)).find((value) => value !== null) || null;

      const errorDescription = getParam("error_description") || getParam("error");
      if (errorDescription) {
        setStatus(errorDescription);
        return;
      }

      const code = getParam("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setStatus(error.message);
          return;
        }
        router.replace("/auth/login?verified=1");
        return;
      }

      const tokenHash = getParam("token_hash");
      const type = getParam("type");
      if (tokenHash && type) {
        const allowedType = type === "signup" || type === "email" ? type : null;
        if (allowedType) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: allowedType,
          });
          if (error) {
            setStatus(error.message);
            return;
          }
          router.replace("/auth/login?verified=1");
          return;
        }
      }

      const accessToken = getParam("access_token");
      const refreshToken = getParam("refresh_token");
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (error) {
          setStatus(error.message);
          return;
        }
        router.replace("/auth/login?verified=1");
        return;
      }

      setStatus("This verification link is invalid or has expired.");
    }

    verify();
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f9fc] px-5">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/50">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#1a5cff]" />
        <p className="font-bold text-slate-800">{status}</p>
      </div>
    </main>
  );
}
