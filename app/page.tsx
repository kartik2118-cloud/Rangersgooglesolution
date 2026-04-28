"use client";

import Link from "next/link";
import { useMockDatabase } from "./providers";

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function DashboardPage() {
  const { handoffs, packages } = useMockDatabase();
  const priorityCount = packages.filter((item) => item.priority === "Priority").length;
  const inTransitCount = packages.filter((item) => item.status === "In Transit").length;
  const recentHandoffs = handoffs.slice(0, 3);

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="grid gap-8 rounded-[2rem] bg-slate-950 px-8 py-10 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] lg:grid-cols-[1.35fr_0.95fr] lg:px-10">
        <div className="space-y-5">
          <p className="text-sm uppercase tracking-[0.24em] text-amber-300">
            Operations Dashboard
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Keep every parcel handoff visible from intake to sign-off.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            The mock database is powered by a shared React Context and stored in
            localStorage, so route changes and refreshes keep your package and
            ledger state intact.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/handoff"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-amber-400 px-7 text-base font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Initiate Handoff
            </Link>
            <Link
              href="/ledger"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-white/10 px-7 text-base font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/16"
            >
              View Audit Ledger
            </Link>
          </div>
        </div>

        <div className="grid gap-4 rounded-[1.75rem] bg-white/8 p-5">
          <div className="grid grid-cols-2 gap-4">
            <article className="rounded-3xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">Tracked Packages</p>
              <p className="mt-3 text-3xl font-semibold">{packages.length}</p>
            </article>
            <article className="rounded-3xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">Total Handoffs</p>
              <p className="mt-3 text-3xl font-semibold">{handoffs.length}</p>
            </article>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <article className="rounded-3xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">Priority Queue</p>
              <p className="mt-3 text-3xl font-semibold">{priorityCount}</p>
            </article>
            <article className="rounded-3xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">In Transit</p>
              <p className="mt-3 text-3xl font-semibold">{inTransitCount}</p>
            </article>
          </div>
          <p className="rounded-3xl border border-white/10 px-4 py-3 text-sm text-slate-300">
            Records persist in browser localStorage across route changes and
            refreshes.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
                Package Queue
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Current package state
              </h2>
            </div>
            <Link
              href="/handoff"
              className="text-sm font-semibold text-teal-800 transition hover:text-teal-700"
            >
              Route a new transfer
            </Link>
          </div>

          <div className="grid gap-4">
            {packages.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 rounded-[1.6rem] border border-black/8 bg-white/85 p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)] sm:grid-cols-[1fr_auto]"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-slate-950">
                      {item.label}
                    </h3>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-800">
                      {item.priority}
                    </span>
                  </div>
                  <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <p>Destination: {item.destination}</p>
                    <p>Holder: {item.currentHolder}</p>
                    <p>Checkpoint: {item.lastCheckpoint}</p>
                    <p>Updated: {formatTimestamp(item.updatedAt)}</p>
                  </div>
                </div>
                <div className="flex items-start sm:justify-end">
                  <span className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                    {item.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-[1.75rem] border border-black/8 bg-white/75 p-6 shadow-[0_16px_48px_rgba(15,23,42,0.08)]">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
              Recent Ledger Activity
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Latest recorded handoffs
            </h2>
          </div>

          <div className="space-y-4">
            {recentHandoffs.map((item) => (
              <article
                key={item.id}
                className="rounded-[1.4rem] bg-slate-50 px-5 py-4 ring-1 ring-black/6"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-950">{item.packageLabel}</p>
                  <p className="text-sm text-slate-500">
                    {formatTimestamp(item.timestamp)}
                  </p>
                </div>
                <p className="mt-2 text-sm text-slate-700">
                  {item.courierName} handed off to {item.recipientName} at{" "}
                  {item.location}.
                </p>
                <p className="mt-2 text-sm text-slate-500">{item.notes}</p>
              </article>
            ))}
          </div>

          <Link
            href="/ledger"
            className="inline-flex rounded-full bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            Open full ledger
          </Link>
        </div>
      </section>
    </div>
  );
}
