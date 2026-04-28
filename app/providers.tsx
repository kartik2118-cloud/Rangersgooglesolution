"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import {
  mockDatabaseStorageKey,
  type MockDatabase,
  type HandoffRecord,
  type PackageRecord,
  seedDatabase,
} from "@/lib/mock-db";

interface CreateHandoffInput {
  packageId: string;
  courierName: string;
  recipientName: string;
  location: string;
  coordinates: string;
  biometricStatus: HandoffRecord["biometricStatus"];
  notes: string;
  timestamp?: string;
}

interface MockDatabaseContextValue extends MockDatabase {
  createHandoff: (input: CreateHandoffInput) => void;
}

const MockDatabaseContext = createContext<MockDatabaseContextValue | null>(null);
const listeners = new Set<() => void>();
let cachedStorageValue: null | string = null;
let cachedSnapshot: MockDatabase = seedDatabase;

function parseStoredDatabase(value: string | null): MockDatabase {
  if (!value) {
    return seedDatabase;
  }

  try {
    const parsed = JSON.parse(value) as MockDatabase;

    if (!Array.isArray(parsed.packages) || !Array.isArray(parsed.handoffs)) {
      return seedDatabase;
    }

    return {
      packages: parsed.packages,
      handoffs: parsed.handoffs.map((handoff) => ({
        ...handoff,
        coordinates:
          "coordinates" in handoff && typeof handoff.coordinates === "string"
            ? handoff.coordinates
            : typeof handoff.location === "string"
              ? handoff.location
              : "Coordinates unavailable",
        biometricStatus:
          "biometricStatus" in handoff &&
          handoff.biometricStatus === "Verification Pending"
            ? "Verification Pending"
            : "Identity Verified",
      })),
    };
  } catch {
    return seedDatabase;
  }
}

function getServerSnapshot() {
  return seedDatabase;
}

function getDatabaseSnapshot() {
  if (typeof window === "undefined") {
    return seedDatabase;
  }

  const storedValue = window.localStorage.getItem(mockDatabaseStorageKey);

  if (storedValue === cachedStorageValue) {
    return cachedSnapshot;
  }

  cachedStorageValue = storedValue;
  cachedSnapshot = parseStoredDatabase(storedValue);

  return cachedSnapshot;
}

function writeDatabaseSnapshot(database: MockDatabase) {
  const serializedDatabase = JSON.stringify(database);
  cachedStorageValue = serializedDatabase;
  cachedSnapshot = database;
  window.localStorage.setItem(mockDatabaseStorageKey, serializedDatabase);
}

function emitDatabaseChange() {
  listeners.forEach((listener) => listener());
}

function subscribeToDatabase(listener: () => void) {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  function handleStorage(event: StorageEvent) {
    if (event.key === mockDatabaseStorageKey) {
      listener();
    }
  }

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function Providers({ children }: { children: React.ReactNode }) {
  const database = useSyncExternalStore(
    subscribeToDatabase,
    getDatabaseSnapshot,
    getServerSnapshot,
  );

  function createHandoff(input: CreateHandoffInput) {
    const currentDatabase = getDatabaseSnapshot();
    const comparablePackageId = input.packageId.trim().toLowerCase();
    const selectedPackage = currentDatabase.packages.find(
      (item) => item.id.toLowerCase() === comparablePackageId,
    );

    const timestamp = input.timestamp ?? new Date().toISOString();
    const packageLabel = input.packageId.trim().toUpperCase();
    const nextHandoff: HandoffRecord = {
      id: `handoff-${Date.now()}`,
      packageId: selectedPackage?.id ?? comparablePackageId,
      packageLabel: selectedPackage?.label ?? packageLabel,
      courierName: input.courierName,
      recipientName: input.recipientName,
      location: input.location,
      coordinates: input.coordinates,
      biometricStatus: input.biometricStatus,
      notes: input.notes,
      timestamp,
    };

    const updatedExistingPackages = currentDatabase.packages.map<PackageRecord>((item) =>
      item.id === selectedPackage?.id
        ? {
            ...item,
            status: "In Transit",
            currentHolder: input.recipientName,
            lastCheckpoint: input.location,
            updatedAt: timestamp,
          }
        : item,
    );

    const newPackage: PackageRecord = {
      id: comparablePackageId,
      label: packageLabel,
      destination: "Newly Scanned Route",
      priority: "Standard",
      status: "In Transit",
      currentHolder: input.recipientName,
      lastCheckpoint: input.location,
      updatedAt: timestamp,
    };

    const nextPackages = selectedPackage
      ? updatedExistingPackages
      : [newPackage, ...updatedExistingPackages];

    writeDatabaseSnapshot({
      packages: nextPackages,
      handoffs: [nextHandoff, ...currentDatabase.handoffs],
    });
    emitDatabaseChange();
  }

  return (
    <MockDatabaseContext.Provider
      value={{
        ...database,
        createHandoff,
      }}
    >
      {children}
    </MockDatabaseContext.Provider>
  );
}

export function useMockDatabase() {
  const context = useContext(MockDatabaseContext);

  if (!context) {
    throw new Error("useMockDatabase must be used within Providers");
  }

  return context;
}
