"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/handoff", label: "Initiate Handoff" },
  { href: "/ledger", label: "Audit Ledger" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <header className="border-b border-black/10 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-5 lg:px-10">
        <div>
          <Link href="/" className="text-lg font-semibold tracking-tight text-slate-950">
            Parcel Handoff Console
          </Link>
          <p className="text-sm text-slate-600">
            Live package flow with client-side audit persistence
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-2">
          {links.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-slate-950 text-white"
                    : "bg-white text-slate-700 ring-1 ring-black/10 hover:bg-amber-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
