export type PackageStatus = "Ready for Transfer" | "In Transit" | "Awaiting Signature";

export interface PackageRecord {
  id: string;
  label: string;
  destination: string;
  priority: "Priority" | "Standard";
  status: PackageStatus;
  currentHolder: string;
  lastCheckpoint: string;
  updatedAt: string;
}

export interface HandoffRecord {
  id: string;
  packageId: string;
  packageLabel: string;
  courierName: string;
  recipientName: string;
  location: string;
  coordinates: string;
  biometricStatus: "Identity Verified" | "Verification Pending";
  notes: string;
  timestamp: string;
}

export interface MockDatabase {
  packages: PackageRecord[];
  handoffs: HandoffRecord[];
}

export const mockDatabaseStorageKey = "parcel-handoff-console";

export const seedDatabase: MockDatabase = {
  packages: [
    {
      id: "pkg-1001",
      label: "PKG-1001",
      destination: "Bengaluru Hub",
      priority: "Priority",
      status: "Ready for Transfer",
      currentHolder: "Intake Desk",
      lastCheckpoint: "North Gate",
      updatedAt: "2026-04-28T08:30:00.000Z",
    },
    {
      id: "pkg-1002",
      label: "PKG-1002",
      destination: "Hyderabad Dispatch",
      priority: "Standard",
      status: "In Transit",
      currentHolder: "Courier Ravi",
      lastCheckpoint: "Dock 3",
      updatedAt: "2026-04-28T07:50:00.000Z",
    },
    {
      id: "pkg-1003",
      label: "PKG-1003",
      destination: "Chennai Archive",
      priority: "Priority",
      status: "Awaiting Signature",
      currentHolder: "Security Hold",
      lastCheckpoint: "South Office",
      updatedAt: "2026-04-28T06:40:00.000Z",
    },
  ],
  handoffs: [
    {
      id: "handoff-3001",
      packageId: "pkg-1002",
      packageLabel: "PKG-1002",
      courierName: "Dispatch Lead Meera",
      recipientName: "Courier Ravi",
      location: "Dock 3",
      coordinates: "Lat 12.971900, Lng 77.594200",
      biometricStatus: "Identity Verified",
      notes: "Transfer cleared for city route.",
      timestamp: "2026-04-28T07:50:00.000Z",
    },
    {
      id: "handoff-3002",
      packageId: "pkg-1003",
      packageLabel: "PKG-1003",
      courierName: "Courier Nikhil",
      recipientName: "Security Hold",
      location: "South Office",
      coordinates: "Lat 13.082700, Lng 80.270700",
      biometricStatus: "Identity Verified",
      notes: "Awaiting signed collection window.",
      timestamp: "2026-04-28T06:40:00.000Z",
    },
  ],
};
