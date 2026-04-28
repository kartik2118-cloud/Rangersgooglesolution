"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMockDatabase } from "../providers";

const standardWeightKg = 100;

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function wait(durationMs: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, durationMs);
  });
}

function getCurrentPosition() {
  return new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not available in this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  });
}

async function resolveCapturedLocation() {
  const timestamp = new Date().toISOString();

  try {
    const position = await getCurrentPosition();
    const latitude = position.coords.latitude.toFixed(6);
    const longitude = position.coords.longitude.toFixed(6);
    const accuracy = Math.round(position.coords.accuracy);

    return {
      timestamp,
      location: `Gate Capture ${latitude}/${longitude}`,
      coordinates: `Lat ${latitude}, Lng ${longitude}`,
      notes: `Biometric check passed. Browser geolocation captured with ${accuracy}m accuracy.`,
    };
  } catch {
    return {
      timestamp,
      location: "Offline Capture Fallback",
      coordinates: "Lat 12.971599, Lng 77.594563",
      notes:
        "Biometric check passed. Browser geolocation was unavailable, so a local demo fallback coordinate was recorded.",
    };
  }
}

export default function HandoffPage() {
  const router = useRouter();
  const { createHandoff, handoffs, packages } = useMockDatabase();
  const [packageId, setPackageId] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [biometricState, setBiometricState] = useState<
    "idle" | "checking" | "verified"
  >("idle");
  const [simulateOfflineMode, setSimulateOfflineMode] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const biometricVerified = biometricState === "verified";
  const numericWeight = Number(weightKg);
  const hasWeight = weightKg.trim().length > 0 && Number.isFinite(numericWeight);
  const weightDeviationPercent = hasWeight
    ? (Math.abs(numericWeight - standardWeightKg) / standardWeightKg) * 100
    : 0;
  const showTamperWarning = hasWeight && weightDeviationPercent > 2;

  function handlePackageIdChange(value: string) {
    setPackageId(value);
    setBiometricState("idle");
    setStatusMessage("");
  }

  function clearForm() {
    setPackageId("");
    setWeightKg("");
    setBiometricState("idle");
    setSimulateOfflineMode(false);
    setStatusMessage("");
  }

  function showToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((currentMessage) =>
        currentMessage === message ? "" : currentMessage,
      );
    }, 3200);
  }

  function handleMockScan() {
    const dummyId = `PKG-${Math.floor(1000 + Math.random() * 9000)}`;
    setPackageId(dummyId);
    setBiometricState("idle");
    setStatusMessage("Mock QR scan complete. Run biometric check to continue.");
  }

  async function handleBiometricCheck() {
    if (!packageId.trim()) {
      setStatusMessage("Enter or scan a package ID before running biometric check.");
      return;
    }

    setBiometricState("checking");
    setStatusMessage("Biometric check is running against the live camera feed.");
    await wait(2000);
    setBiometricState("verified");
    setStatusMessage("Identity verified. You can confirm the handoff now.");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!packageId.trim()) {
      setStatusMessage("Package ID is required before confirming the handoff.");
      return;
    }

    if (!hasWeight) {
      setStatusMessage("Enter the package weight before confirming the handoff.");
      return;
    }

    if (!biometricVerified) {
      setStatusMessage("Run biometric verification before confirming the handoff.");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("Capturing browser geolocation and finalizing the handoff.");

    try {
      const capture = await resolveCapturedLocation();

      createHandoff({
        packageId: packageId.trim(),
        courierName: "Biometric Gate",
        recipientName: "Verified Receiver",
        location: capture.location,
        coordinates: capture.coordinates,
        biometricStatus: "Identity Verified",
        notes: capture.notes,
        timestamp: capture.timestamp,
      });

      if (simulateOfflineMode) {
        clearForm();
        showToast("Saved Offline. Waiting for connection...");
        setStatusMessage("Offline handoff stored locally for later sync.");
      } else {
        setStatusMessage(
          `Handoff confirmed at ${formatTimestamp(capture.timestamp)}.`,
        );
        router.push("/ledger");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="rounded-[1.9rem] border border-black/8 bg-white/85 p-7 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
            Transfer Workflow
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            Initiate a new handoff
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Scan a package, run a biometric check, then capture live location and
            timestamp data before routing the completed handoff to the ledger.
          </p>
        </div>

        <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-3">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Package ID</span>
              <input
                value={packageId}
                onChange={(event) => handlePackageIdChange(event.target.value)}
                className="min-h-13 rounded-2xl border border-black/10 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-amber-400"
                placeholder="Enter or scan a package identifier"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleMockScan}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-amber-400 px-5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Scan QR
              </button>
              <p className="text-sm text-slate-500">
                Mock scan fills a dummy package ID for testing.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">
                Weight Input
              </span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                className="min-h-13 rounded-2xl border border-black/10 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-amber-400"
                placeholder="Enter measured weight in kg"
              />
            </label>
            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600 ring-1 ring-black/6">
              Standard weight: {standardWeightKg}kg
            </div>
          </div>

          {showTamperWarning ? (
            <div className="rounded-[1.4rem] border border-red-200 bg-red-50 px-4 py-4 text-sm font-medium text-red-700">
              Warning: Possible Tampering. Measured weight deviates by more than
              2% from the standard 100kg reference.
            </div>
          ) : null}

          <div className="flex items-center justify-between rounded-[1.5rem] border border-black/8 bg-slate-50 px-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Simulate Offline Mode
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Save locally and stay on this page instead of routing to the
                provenance ledger.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={simulateOfflineMode}
              onClick={() => setSimulateOfflineMode((currentValue) => !currentValue)}
              className={`relative inline-flex h-8 w-15 items-center rounded-full transition ${
                simulateOfflineMode ? "bg-amber-400" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 rounded-full bg-white shadow transition ${
                  simulateOfflineMode ? "translate-x-8" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="overflow-hidden rounded-[1.7rem] border border-black/8 bg-slate-950">
            <div className="relative">
              <video
                className="aspect-video w-full object-cover opacity-70"
                autoPlay
                muted
                loop
                playsInline
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.14),transparent_45%),linear-gradient(135deg,rgba(15,23,42,0.25),rgba(15,23,42,0.78))]" />
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-black/45 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(74,222,128,0.9)]" />
                Live Camera Feed
              </div>
              <div className="absolute inset-x-0 bottom-0 grid gap-2 p-5 text-white">
                <p className="text-lg font-semibold">Identity checkpoint framing</p>
                <p className="max-w-xl text-sm text-slate-200">
                  Front-facing capture is mocked here with a video surface so the
                  verification flow behaves like a real live intake station.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleBiometricCheck}
              className="inline-flex min-h-13 items-center justify-center rounded-full bg-emerald-600 px-6 text-base font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
              disabled={biometricState === "checking"}
            >
              {biometricState === "checking" ? (
                <span className="flex items-center gap-3">
                  <span className="h-5 w-5 rounded-full border-2 border-white/35 border-t-white animate-spin" />
                  Checking Identity...
                </span>
              ) : (
                "Run Biometric Check"
              )}
            </button>
            {biometricVerified ? (
              <span className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-100 px-4 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                Identity Verified
              </span>
            ) : (
              <span className="inline-flex min-h-11 items-center justify-center rounded-full bg-slate-100 px-4 text-sm font-medium text-slate-600 ring-1 ring-black/8">
                Verification pending
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-black/8 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              className="inline-flex min-h-13 items-center justify-center rounded-full bg-slate-950 px-6 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              disabled={
                !biometricVerified || isSubmitting || !packageId.trim() || !hasWeight
              }
            >
              {isSubmitting
                ? "Confirming..."
                : simulateOfflineMode
                  ? "Save Offline Handoff"
                  : "Confirm Handoff"}
            </button>
            <p className="max-w-xl text-sm text-slate-600">{statusMessage}</p>
          </div>
        </form>
      </section>

      <section className="space-y-4 rounded-[1.9rem] border border-black/8 bg-white/75 p-7 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
            Recent Audit Trail
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
            Latest handoffs
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Known package records: {packages.length}
          </p>
        </div>

        <div className="space-y-4">
          {handoffs.slice(0, 4).map((item) => (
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
                {item.courierName} to {item.recipientName}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {item.coordinates} | {item.biometricStatus}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {item.location} | {item.notes}
              </p>
            </article>
          ))}
        </div>
      </section>

      {toastMessage ? (
        <div className="pointer-events-none fixed right-6 top-24 z-50 max-w-sm rounded-[1.25rem] bg-slate-950 px-5 py-4 text-sm font-medium text-white shadow-[0_20px_60px_rgba(15,23,42,0.28)]">
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
