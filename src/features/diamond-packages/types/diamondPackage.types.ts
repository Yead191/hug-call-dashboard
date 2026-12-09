export type PackageStatus = "active" | "inactive";
export type DiscountType = "NONE" | "PERCENT" | "FLAT";
export type PackageListTab = "ALL" | "ACTIVE" | "INACTIVE" | "DISCOUNTED";
export type PackageSort = "store_order" | "diamonds" | "price" | "discount";

export type CoinPackageStatusFilter = "all" | "active" | "hidden";

export interface CoinPackage {
  _id: string;
  quantity: number;
  price: number;
  disCountPercentage?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CoinPackageInput = Pick<CoinPackage, "quantity" | "price" | "isActive"> & {
  disCountPercentage?: number;
};

export interface CoinPackagePage {
  data: CoinPackage[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface CoinPackageQuery {
  page: number;
  limit: number;
  sort: string;
  isActive?: boolean;
}

export interface DiamondPackage {
  id: string;
  code: string;
  name: string;
  diamonds: number;
  priceBdt: number;
  discountType: DiscountType;
  discountValue: number;
  status: PackageStatus;
  displayOrder: number;
  diamondsSold: number;
  updatedAt: string;
}

export interface PackageFormData {
  name: string;
  diamonds: number;
  priceBdt: number;
  discountType: DiscountType;
  discountValue: number;
  status: PackageStatus;
  displayOrder: number;
}

export interface PackageFilterState {
  search: string;
  tab: PackageListTab;
  sortBy: PackageSort;
  page: number;
  pageSize: number;
}

export interface PackageColumnVisibility {
  package: boolean;
  diamonds: boolean;
  price: boolean;
  discount: boolean;
  order: boolean;
  status: boolean;
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatCoinPackagePrice(amount: number): string {
  return `৳${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount)}`;
}

export function hasStandardDiamondRate(priceBdt: number, diamonds: number): boolean {
  return (
    Number.isFinite(priceBdt) &&
    Number.isFinite(diamonds) &&
    priceBdt > 0 &&
    diamonds >= 1 &&
    Math.abs(diamonds - priceBdt * 100) < 0.000001
  );
}

export function getSalePriceBdt(
  priceBdt: number,
  discountType: DiscountType,
  discountValue: number
): number {
  if (discountType === "PERCENT" && discountValue > 0) {
    return Math.max(0, Math.round(priceBdt * (1 - discountValue / 100)));
  }
  if (discountType === "FLAT" && discountValue > 0) {
    return Math.max(0, priceBdt - Math.round(discountValue));
  }
  return priceBdt;
}

export function getSavingsBdt(
  priceBdt: number,
  discountType: DiscountType,
  discountValue: number
): number {
  return Math.max(0, priceBdt - getSalePriceBdt(priceBdt, discountType, discountValue));
}

export function hasDiscount(pkg: Pick<DiamondPackage, "discountType" | "discountValue">): boolean {
  return pkg.discountType !== "NONE" && pkg.discountValue > 0;
}

export function discountLabel(pkg: Pick<DiamondPackage, "discountType" | "discountValue">): string {
  if (!hasDiscount(pkg)) return "Full price";
  if (pkg.discountType === "PERCENT") return `${pkg.discountValue}% off`;
  return `${formatBdt(pkg.discountValue)} off`;
}

export function ratePerHundredDiamonds(salePriceBdt: number, diamonds: number): string {
  if (diamonds <= 0) return "—";
  const rate = (salePriceBdt / diamonds) * 100;
  const rounded = rate >= 10 ? rate.toFixed(0) : rate.toFixed(1).replace(/\.0$/, "");
  return `৳${rounded} / 100`;
}
