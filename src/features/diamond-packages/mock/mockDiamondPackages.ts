import {
  DiamondPackage,
  PackageFormData,
  PackageStatus,
} from "../types/diamondPackage.types";

const INITIAL_PACKAGES: DiamondPackage[] = [
  {
    id: "pkg-01",
    code: "DP-1001",
    name: "Spark",
    diamonds: 100,
    priceBdt: 49,
    discountType: "NONE",
    discountValue: 0,
    status: "active",
    displayOrder: 1,
    diamondsSold: 842000,
    updatedAt: "2026-10-02T08:00:00Z",
  },
  {
    id: "pkg-02",
    code: "DP-1002",
    name: "Pulse",
    diamonds: 300,
    priceBdt: 129,
    discountType: "NONE",
    discountValue: 0,
    status: "active",
    displayOrder: 2,
    diamondsSold: 1260000,
    updatedAt: "2026-10-02T08:10:00Z",
  },
  {
    id: "pkg-03",
    code: "DP-1003",
    name: "Glow",
    diamonds: 700,
    priceBdt: 299,
    discountType: "PERCENT",
    discountValue: 10,
    status: "active",
    displayOrder: 3,
    diamondsSold: 1890000,
    updatedAt: "2026-11-01T12:00:00Z",
  },
  {
    id: "pkg-04",
    code: "DP-1004",
    name: "Wave",
    diamonds: 1500,
    priceBdt: 599,
    discountType: "NONE",
    discountValue: 0,
    status: "active",
    displayOrder: 4,
    diamondsSold: 2400000,
    updatedAt: "2026-10-12T09:30:00Z",
  },
  {
    id: "pkg-05",
    code: "DP-1005",
    name: "Nova",
    diamonds: 3500,
    priceBdt: 1299,
    discountType: "FLAT",
    discountValue: 200,
    status: "active",
    displayOrder: 5,
    diamondsSold: 3150000,
    updatedAt: "2026-11-08T15:20:00Z",
  },
  {
    id: "pkg-06",
    code: "DP-1006",
    name: "Orbit",
    diamonds: 8000,
    priceBdt: 2799,
    discountType: "PERCENT",
    discountValue: 15,
    status: "active",
    displayOrder: 6,
    diamondsSold: 4800000,
    updatedAt: "2026-11-10T11:05:00Z",
  },
  {
    id: "pkg-07",
    code: "DP-1007",
    name: "Crown",
    diamonds: 18000,
    priceBdt: 5999,
    discountType: "PERCENT",
    discountValue: 20,
    status: "active",
    displayOrder: 7,
    diamondsSold: 5400000,
    updatedAt: "2026-11-12T16:40:00Z",
  },
  {
    id: "pkg-08",
    code: "DP-1008",
    name: "Vault",
    diamonds: 40000,
    priceBdt: 11999,
    discountType: "FLAT",
    discountValue: 2000,
    status: "active",
    displayOrder: 8,
    diamondsSold: 3200000,
    updatedAt: "2026-11-14T10:15:00Z",
  },
  {
    id: "pkg-09",
    code: "DP-1009",
    name: "Legend",
    diamonds: 80000,
    priceBdt: 21999,
    discountType: "NONE",
    discountValue: 0,
    status: "inactive",
    displayOrder: 9,
    diamondsSold: 1600000,
    updatedAt: "2026-09-18T07:00:00Z",
  },
  {
    id: "pkg-10",
    code: "DP-1010",
    name: "Eid Spark",
    diamonds: 2000,
    priceBdt: 799,
    discountType: "PERCENT",
    discountValue: 25,
    status: "inactive",
    displayOrder: 10,
    diamondsSold: 960000,
    updatedAt: "2026-04-12T18:00:00Z",
  },
  {
    id: "pkg-11",
    code: "DP-1011",
    name: "Mini",
    diamonds: 50,
    priceBdt: 29,
    discountType: "NONE",
    discountValue: 0,
    status: "active",
    displayOrder: 11,
    diamondsSold: 410000,
    updatedAt: "2026-10-20T13:25:00Z",
  },
  {
    id: "pkg-12",
    code: "DP-1012",
    name: "Prime",
    diamonds: 12000,
    priceBdt: 3999,
    discountType: "PERCENT",
    discountValue: 10,
    status: "active",
    displayOrder: 12,
    diamondsSold: 2160000,
    updatedAt: "2026-11-15T09:50:00Z",
  },
];

let packages: DiamondPackage[] = INITIAL_PACKAGES.map((pkg) => ({ ...pkg }));

function nextCode(): string {
  const max = packages.reduce((highest, pkg) => {
    const value = Number(pkg.code.replace("DP-", ""));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 1000);
  return `DP-${max + 1}`;
}

export function getDiamondPackages(): DiamondPackage[] {
  return packages.map((pkg) => ({ ...pkg }));
}

export function recordPackageSale(packageId: string, diamonds: number): void {
  packages = packages.map((pkg) =>
    pkg.id === packageId ? { ...pkg, diamondsSold: pkg.diamondsSold + diamonds } : pkg
  );
}

export function createDiamondPackage(input: PackageFormData): DiamondPackage {
  const created: DiamondPackage = {
    id: `pkg-${Date.now()}`,
    code: nextCode(),
    ...input,
    diamondsSold: 0,
    updatedAt: new Date().toISOString(),
  };
  packages = [...packages, created];
  return { ...created };
}

export function updateDiamondPackage(id: string, input: PackageFormData): DiamondPackage {
  const current = packages.find((pkg) => pkg.id === id);
  if (!current) throw new Error("Package not found.");

  const updated: DiamondPackage = {
    ...current,
    ...input,
    updatedAt: new Date().toISOString(),
  };
  packages = packages.map((pkg) => (pkg.id === id ? updated : pkg));
  return { ...updated };
}

export function setDiamondPackageStatus(id: string, status: PackageStatus): DiamondPackage {
  const current = packages.find((pkg) => pkg.id === id);
  if (!current) throw new Error("Package not found.");

  const updated: DiamondPackage = {
    ...current,
    status,
    updatedAt: new Date().toISOString(),
  };
  packages = packages.map((pkg) => (pkg.id === id ? updated : pkg));
  return { ...updated };
}
