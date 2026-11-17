import React, { useState } from "react";
import { X, Gem } from "lucide-react";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DiamondPackage,
  DiscountType,
  PackageFormData,
  PackageStatus,
  discountLabel,
  formatBdt,
  getSalePriceBdt,
  getSavingsBdt,
  hasDiscount,
  ratePerHundredDiamonds,
} from "../types/diamondPackage.types";

interface PackageCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageToEdit: DiamondPackage | null;
  existingPackages: DiamondPackage[];
  onSubmit: (data: PackageFormData, isEdit: boolean) => void;
}

const inputClass =
  "w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]";

const PackageForm: React.FC<{
  packageToEdit: DiamondPackage | null;
  existingPackages: DiamondPackage[];
  onClose: () => void;
  onSubmit: (data: PackageFormData, isEdit: boolean) => void;
}> = ({ packageToEdit, existingPackages, onClose, onSubmit }) => {
  const isEdit = Boolean(packageToEdit);
  const nextOrder =
    existingPackages.reduce((max, pkg) => Math.max(max, pkg.displayOrder), 0) + 1;

  const [name, setName] = useState(packageToEdit?.name ?? "");
  const [diamonds, setDiamonds] = useState(packageToEdit ? String(packageToEdit.diamonds) : "");
  const [priceBdt, setPriceBdt] = useState(packageToEdit ? String(packageToEdit.priceBdt) : "");
  const [discountType, setDiscountType] = useState<DiscountType>(packageToEdit?.discountType ?? "NONE");
  const [discountValue, setDiscountValue] = useState(
    packageToEdit && packageToEdit.discountValue > 0 ? String(packageToEdit.discountValue) : ""
  );
  const [displayOrder, setDisplayOrder] = useState(
    packageToEdit ? String(packageToEdit.displayOrder) : String(nextOrder)
  );
  const [status, setStatus] = useState<PackageStatus>(packageToEdit?.status ?? "active");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const diamondCount = Number(diamonds);
  const listPrice = Number(priceBdt);
  const discountAmount = discountType === "NONE" ? 0 : Number(discountValue);
  const previewReady =
    Number.isFinite(diamondCount) &&
    diamondCount > 0 &&
    Number.isFinite(listPrice) &&
    listPrice > 0 &&
    (discountType === "NONE" || (Number.isFinite(discountAmount) && discountAmount > 0));
  const salePrice = previewReady
    ? getSalePriceBdt(listPrice, discountType, discountAmount || 0)
    : 0;
  const savings = previewReady ? getSavingsBdt(listPrice, discountType, discountAmount || 0) : 0;

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const parsedDiamonds = Number(diamonds);
    const parsedPrice = Number(priceBdt);
    const parsedDiscount = discountType === "NONE" ? 0 : Number(discountValue);
    const parsedOrder = Number(displayOrder);

    if (trimmedName.length < 2) nextErrors.name = "Name needs at least 2 characters.";
    if (trimmedName.length > 40) nextErrors.name = "Keep the name under 40 characters.";

    const duplicateName = existingPackages.some(
      (pkg) =>
        pkg.id !== packageToEdit?.id && pkg.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicateName) nextErrors.name = "A package with this name already exists.";

    if (!Number.isInteger(parsedDiamonds) || parsedDiamonds < 1) {
      nextErrors.diamonds = "Enter a whole number of diamonds.";
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice < 1) {
      nextErrors.priceBdt = "Enter a list price in whole taka.";
    }
    if (discountType === "PERCENT") {
      if (!Number.isInteger(parsedDiscount) || parsedDiscount < 1 || parsedDiscount > 90) {
        nextErrors.discountValue = "Percent discount must be between 1 and 90.";
      }
    }
    if (discountType === "FLAT") {
      if (!Number.isInteger(parsedDiscount) || parsedDiscount < 1) {
        nextErrors.discountValue = "Enter a discount amount in whole taka.";
      } else if (Number.isInteger(parsedPrice) && parsedDiscount >= parsedPrice) {
        nextErrors.discountValue = "Flat discount must be lower than the list price.";
      }
    }
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
      nextErrors.displayOrder = "Store order starts at 1.";
    } else {
      const orderTaken = existingPackages.some(
        (pkg) => pkg.id !== packageToEdit?.id && pkg.displayOrder === parsedOrder
      );
      if (orderTaken) nextErrors.displayOrder = "That store position is already used.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit(
      {
        name: name.trim(),
        diamonds: Number(diamonds),
        priceBdt: Number(priceBdt),
        discountType,
        discountValue: discountType === "NONE" ? 0 : Number(discountValue),
        status,
        displayOrder: Number(displayOrder),
      },
      isEdit
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 z-10">
        <div className="flex items-center justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
              <Gem className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {isEdit ? "Edit package" : "New package"}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit
                  ? `${packageToEdit?.code} · users pay the sale price in BDT`
                  : "Add a diamond pack to the in-app store. Prices are in BDT."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">
                Package name <span className="text-rose-400">*</span>
              </label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Crown"
                className={inputClass}
              />
              {errors.name && <p className="text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Diamonds <span className="text-rose-400">*</span>
                </label>
                <input
                  inputMode="numeric"
                  value={diamonds}
                  onChange={(event) => setDiamonds(event.target.value.replace(/[^\d]/g, ""))}
                  placeholder="3500"
                  className={inputClass}
                />
                {errors.diamonds && <p className="text-xs text-rose-400">{errors.diamonds}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  List price (BDT) <span className="text-rose-400">*</span>
                </label>
                <input
                  inputMode="numeric"
                  value={priceBdt}
                  onChange={(event) => setPriceBdt(event.target.value.replace(/[^\d]/g, ""))}
                  placeholder="1299"
                  className={inputClass}
                />
                {errors.priceBdt && <p className="text-xs text-rose-400">{errors.priceBdt}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Discount</label>
                <Select
                  value={discountType}
                  onValueChange={(value) => {
                    setDiscountType(value as DiscountType);
                    if (value === "NONE") setDiscountValue("");
                  }}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">No discount</SelectItem>
                    <SelectItem value="PERCENT">Percent off</SelectItem>
                    <SelectItem value="FLAT">Flat taka off</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  {discountType === "PERCENT" ? "Percent" : "Amount off (BDT)"}
                </label>
                <input
                  inputMode="numeric"
                  disabled={discountType === "NONE"}
                  value={discountType === "NONE" ? "" : discountValue}
                  onChange={(event) => setDiscountValue(event.target.value.replace(/[^\d]/g, ""))}
                  placeholder={discountType === "PERCENT" ? "10" : "200"}
                  className={`${inputClass} disabled:opacity-40`}
                />
                {errors.discountValue && (
                  <p className="text-xs text-rose-400">{errors.discountValue}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Store order <span className="text-rose-400">*</span>
                </label>
                <input
                  inputMode="numeric"
                  value={displayOrder}
                  onChange={(event) => setDisplayOrder(event.target.value.replace(/[^\d]/g, ""))}
                  className={inputClass}
                />
                <p className="text-[11px] text-slate-500">Lower numbers appear first in the app.</p>
                {errors.displayOrder && <p className="text-xs text-rose-400">{errors.displayOrder}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Store visibility</label>
                <div className="grid grid-cols-2 gap-2">
                  {(["active", "inactive"] as PackageStatus[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setStatus(option)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        status === option
                          ? "bg-[#6DF8FB] text-[#130538] border-[#6DF8FB]"
                          : "bg-[#130538] text-slate-300 border-[#362168] hover:text-white"
                      }`}
                    >
                      {option === "active" ? "Live" : "Hidden"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-[#130538] border border-[#362168] p-5 h-full flex flex-col">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                What users pay
              </span>
              <div className="mt-4">
                <DiamondAmount
                  amount={previewReady ? diamondCount : 0}
                  size="lg"
                  showExact
                />
              </div>
              <div className="mt-4 text-2xl font-bold text-white">
                {previewReady ? formatBdt(salePrice) : "৳—"}
              </div>
              {previewReady && hasDiscount({ discountType, discountValue: discountAmount }) ? (
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <span className="text-slate-500 line-through">{formatBdt(listPrice)}</span>
                  <span className="text-amber-300 font-bold">
                    {discountLabel({ discountType, discountValue: discountAmount })}
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-xs text-slate-500">Charged at list price</p>
              )}
              <div className="mt-4 pt-4 border-t border-[#362168] space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Saving</span>
                  <span className="text-white font-semibold">
                    {previewReady ? formatBdt(savings) : "৳0"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Rate</span>
                  <span className="text-white font-semibold">
                    {previewReady ? ratePerHundredDiamonds(salePrice, diamondCount) : "—"}
                  </span>
                </div>
              </div>
              <p className="mt-auto pt-4 text-[11px] leading-relaxed text-slate-500">
                {status === "active"
                  ? "This pack will show in the app store."
                  : "Hidden packs stay in the catalog and stay off the store."}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-end gap-2 pt-2 border-t border-[#362168]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-full transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer"
            >
              {isEdit ? "Save package" : "Add package"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const PackageCreateEditModal: React.FC<PackageCreateEditModalProps> = ({
  isOpen,
  onClose,
  packageToEdit,
  existingPackages,
  onSubmit,
}) => {
  if (!isOpen) return null;
  return (
    <PackageForm
      key={packageToEdit?.id ?? "new"}
      packageToEdit={packageToEdit}
      existingPackages={existingPackages}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};
