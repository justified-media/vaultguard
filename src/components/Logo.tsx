import type { SVGProps } from "react";

export function Logo({ className = "", iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="h-10 w-10 shrink-0"
        fill="none"
      >
        <rect width="48" height="48" rx="14" fill="#1A5CFF" />
        <path
          d="M14 23.5v-5.2C14 14.3 17.8 11 24 11s10 3.3 10 7.3v5.2"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="11.5" y="21" width="25" height="17" rx="5" fill="white" />
        <circle cx="24" cy="29" r="3.25" fill="#1A5CFF" />
        <path d="M24 32v3" stroke="#1A5CFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {!iconOnly && (
        <span className="text-xl font-bold tracking-tight text-slate-950">
          Vault<span className="text-[#1A5CFF]">Guard</span>
        </span>
      )}
    </span>
  );
}
