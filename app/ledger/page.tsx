"use client";

import { useDeferredValue, useState } from "react";
import { useMockDatabase } from "../providers";

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function LedgerPage() {
  const { handoffs, packages } = useMockDatabase();
  const [query, setQuery] = useState("");
  const [expandedPackageId, setExpandedPackageId] = useState<string | null>(
    packages[0]?.id ?? null,
  );
  const deferredQuery = useDeferredValue(query);

  const filteredHandoffs = handoffs.filter((item) => {
    const haystack = [
      item.packageLabel,
      item.courierName,
      item.recipientName,
      item.location,
      item.notes,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredQuery.trim().toLowerCase());
  });

  function getPackageHistory(packageId: string) {
    return [...handoffs]
      .filter((item) => item.packageId.toLowerCase() === packageId.toLowerCase())
      .sort(
        (leftItem, rightItem) =>
          new Date(leftItem.timestamp).getTime() -
          new Date(rightItem.timestamp).getTime(),
      );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="grid gap-5 rounded-[1.9rem] border border-black/8 bg-white/85 p-7 shadow-[0_18px_50px_rgba(15,23,42,0.08)] lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
            Audit Ledger
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            Search every recorded transfer
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            This route reads the same centralized store as the dashboard and
            handoff form, so every new record appears here immediately.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-3xl bg-slate-950 px-5 py-4 text-white">
            <p className="text-sm text-slate-300">Ledger Entries</p>
            <p className="mt-2 text-3xl font-semibold">{handoffs.length}</p>
          </article>
          <article className="rounded-3xl bg-amber-100 px-5 py-4 text-slate-950">
            <p className="text-sm text-slate-600">Tracked Packages</p>
            <p className="mt-2 text-3xl font-semibold">{packages.length}</p>
          </article>
        </div>
      </section>

      <section className="rounded-[1.9rem] border border-black/8 bg-white/82 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-3 border-b border-black/8 pb-5">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Provenance Timeline
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Every package opens into a full custody history with coordinates,
              biometric status, and recorded timestamps.
            </p>
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search package history"
            className="min-h-12 w-full rounded-full border border-black/10 bg-slate-50 px-5 text-slate-950 outline-none transition focus:border-amber-400 sm:max-w-sm"
          />
        </div>

        <div className="mt-6 grid gap-4">
          {packages.map((item) => {
            const history = getPackageHistory(item.id);
            const matchingHistory = history.filter((historyItem) => {
              const haystack = [
                item.label,
                item.destination,
                historyItem.coordinates,
                historyItem.biometricStatus,
                historyItem.notes,
              ]
                .join(" ")
                .toLowerCase();

              return haystack.includes(deferredQuery.trim().toLowerCase());
            });
            const isExpanded = expandedPackageId === item.id;

            if (
              deferredQuery.trim() &&
              !item.label.toLowerCase().includes(deferredQuery.trim().toLowerCase()) &&
              matchingHistory.length === 0
            ) {
              return null;
            }

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-[1.6rem] border border-black/8 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.06)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPackageId((currentValue) =>
                      currentValue === item.id ? null : item.id,
                    )
                  }
                  className="flex w-full flex-col gap-4 px-5 py-5 text-left transition hover:bg-amber-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                      Package
                    </span>
                    <h3 className="mt-3 text-xl font-semibold text-slate-950">
                      {item.label}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.destination} | {item.status} | Current holder:{" "}
                      {item.currentHolder}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 ring-1 ring-black/8">
                      {history.length} handoff{history.length === 1 ? "" : "s"}
                    </span>
                    <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800">
                      {isExpanded ? "Hide History" : "Open History"}
                    </span>
                  </div>
                </button>

                {isExpanded ? (
                  <div className="border-t border-black/8 bg-slate-50/80 px-5 py-5">
                    {history.length > 0 ? (
                      <div className="grid gap-4">
                        {history.map((historyItem, index) => (
                          <article
                            key={historyItem.id}
                            className="rounded-[1.35rem] bg-white px-4 py-4 ring-1 ring-black/6"
                          >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                  Step {index + 1}
                                </p>
                                <p className="mt-2 text-base font-semibold text-slate-950">
                                  {historyItem.courierName} to {historyItem.recipientName}
                                </p>
                              </div>
                              <p className="text-sm text-slate-500">
                                {formatTimestamp(historyItem.timestamp)}
                              </p>
                            </div>
                            <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
                              <p>Coordinates: {historyItem.coordinates}</p>
                              <p>Biometric: {historyItem.biometricStatus}</p>
                              <p>Checkpoint: {historyItem.location}</p>
                            </div>
                            <p className="mt-3 text-sm text-slate-500">
                              {historyItem.notes}
                            </p>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[1.3rem] bg-white px-4 py-5 text-sm text-slate-500 ring-1 ring-black/6">
                        No handoff history has been recorded for this package yet.
                      </div>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[1.9rem] border border-black/8 bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4 border-b border-black/8 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Flat Activity Log
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Search results across every recorded transfer entry.
            </p>
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ledger"
            className="min-h-12 w-full rounded-full border border-black/10 bg-slate-50 px-5 text-slate-950 outline-none transition focus:border-amber-400 sm:max-w-sm"
          />
        </div>

        <div className="mt-5 overflow-hidden rounded-[1.5rem] ring-1 ring-black/8">
          <div className="hidden grid-cols-[1fr_1fr_1fr_1fr] bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-600 md:grid">
            <p>Package</p>
            <p>Transfer</p>
            <p>Location</p>
            <p>Recorded</p>
          </div>

          <div className="divide-y divide-black/6 bg-white">
            {filteredHandoffs.map((item) => (
              <article
                key={item.id}
                className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_1fr_1fr_1fr] md:items-center"
              >
                <div>
                  <p className="font-semibold text-slate-950">{item.packageLabel}</p>
                  <p className="text-sm text-slate-500">{item.notes}</p>
                </div>
                <p className="text-sm text-slate-700">
                  {item.courierName} to {item.recipientName}
                </p>
                <div className="text-sm text-slate-700">
                  <p>{item.coordinates}</p>
                  <p className="text-slate-500">{item.biometricStatus}</p>
                </div>
                <p className="text-sm text-slate-500">
                  {formatTimestamp(item.timestamp)}
                </p>
              </article>
            ))}

            {filteredHandoffs.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                No ledger entries match the current search.
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
