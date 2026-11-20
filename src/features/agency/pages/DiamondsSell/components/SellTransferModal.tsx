import React, { useState, useMemo } from "react";
import {
  X,
  Send,
  User,
  Users,
  Search,
  CheckCircle,
  Coins,
  TrendingUp,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  RecipientType,
  SalePaymentMethod,
  PAYMENT_METHOD_LABEL,
} from "../types/diamondSales.types";
import { getHostsByAgencyId } from "@/features/shared/mock/mockData";
import { getUsers } from "@/features/users/mock/mockUsers";
import { executeDiamondTransfer } from "../mock/mockAgencyDiamonds";
import { formatBdt } from "@/features/diamond-packages";

interface SellTransferModalProps {
  agencyId: string;
  agencyName: string;
  availableStock: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const QUICK_AMOUNTS = [1000, 5000, 10000, 25000, 50000, 100000];
const RATE_PRESETS = [52, 55, 58, 60];
const BENCHMARK_WHOLESALE_RATE = 48.5; // BDT per 100 diamonds

export const SellTransferModal: React.FC<SellTransferModalProps> = ({
  agencyId,
  agencyName,
  availableStock,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const hosts = useMemo(() => getHostsByAgencyId(agencyId), [agencyId]);
  const allUsers = useMemo(() => getUsers(), []);

  const [recipientType, setRecipientType] = useState<RecipientType>("HOST");
  const [selectedHostId, setSelectedHostId] = useState<string>(hosts[0]?.id || "");
  const [userQuery, setUserQuery] = useState("");
  const [diamondAmount, setDiamondAmount] = useState<string>("10000");
  const [sellingRate, setSellingRate] = useState<number>(55); // BDT per 100 diamonds
  const [paymentMethod, setPaymentMethod] = useState<SalePaymentMethod>("BKASH");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active recipient resolution (must be called before any early return)
  const activeHost = hosts.find((h) => h.id === selectedHostId) || hosts[0];

  const matchedUser = useMemo(() => {
    if (!userQuery.trim()) {
      return allUsers[0];
    }
    const q = userQuery.trim().toLowerCase();
    return allUsers.find(
      (u) =>
        u.id.toLowerCase() === q ||
        u.userCode.toLowerCase() === q ||
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q)
    );
  }, [allUsers, userQuery]);

  const activeRecipient = recipientType === "HOST" ? activeHost : matchedUser;

  // Financial calculations
  const parsedDiamonds = Number(diamondAmount) || 0;
  const isGift = paymentMethod === "INCENTIVE_GIFT";
  const wholesaleCost = Math.round((parsedDiamonds / 100) * BENCHMARK_WHOLESALE_RATE);
  const retailRevenue = isGift ? wholesaleCost : Math.round((parsedDiamonds / 100) * sellingRate);
  const estimatedProfit = isGift ? 0 : Math.max(0, retailRevenue - wholesaleCost);

  const isExceedingStock = parsedDiamonds > availableStock;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedDiamonds <= 0) {
      toast.error("Please enter a valid diamond amount.");
      return;
    }
    if (isExceedingStock) {
      toast.error(
        `Insufficient stock. You have ${availableStock.toLocaleString()} 💎 available.`
      );
      return;
    }
    if (!activeRecipient) {
      toast.error("Please select a valid recipient.");
      return;
    }

    setIsSubmitting(true);
    try {
      const sale = executeDiamondTransfer(
        agencyId,
        {
          recipientType,
          recipientId: activeRecipient.id,
          diamonds: parsedDiamonds,
          sellingRatePer100: isGift ? BENCHMARK_WHOLESALE_RATE : sellingRate,
          paymentMethod,
          note,
        },
        agencyName
      );

      toast.success(
        `Transferred ${parsedDiamonds.toLocaleString()} 💎 to ${activeRecipient.fullName} (Ref: ${sale.reference})`
      );

      onSuccess();
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to execute diamond transfer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#130538] border border-[#362168] shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Sell / Distribute Diamonds
              </h3>
              <p className="text-xs text-slate-400">
                Transfer wholesale diamonds directly to contracted hosts or platform users
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1F1142] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Stock Banner */}
        <div className="p-3 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between text-xs">
          <span className="text-slate-400">Your Available Stock:</span>
          <span className="font-bold text-[#6DF8FB] flex items-center gap-1 text-sm">
            <Coins className="w-4 h-4" />
            <span>{availableStock.toLocaleString()} 💎</span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Recipient Type Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Select Recipient Destination:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRecipientType("HOST")}
                className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                  recipientType === "HOST"
                    ? "bg-[#6DF8FB] text-[#130538] border-[#6DF8FB] shadow-md shadow-[#6DF8FB]/20"
                    : "bg-[#1F1142] text-slate-300 border-[#362168] hover:border-slate-500"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Contracted Host (Roster)</span>
              </button>

              <button
                type="button"
                onClick={() => setRecipientType("USER")}
                className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                  recipientType === "USER"
                    ? "bg-[#6DF8FB] text-[#130538] border-[#6DF8FB] shadow-md shadow-[#6DF8FB]/20"
                    : "bg-[#1F1142] text-slate-300 border-[#362168] hover:border-slate-500"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Direct App User / Client</span>
              </button>
            </div>
          </div>

          {/* 2. Recipient Selector */}
          {recipientType === "HOST" ? (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Choose Host from Agency Roster:
              </label>
              {hosts.length === 0 ? (
                <p className="text-xs text-rose-400">No hosts on roster.</p>
              ) : (
                <div className="space-y-2">
                  <select
                    value={selectedHostId}
                    onChange={(e) => setSelectedHostId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white focus:outline-none focus:border-[#6DF8FB]"
                  >
                    {hosts.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.fullName} (@{h.username}) — Code: {h.hostCode} (Current: {h.totalEarningDiamonds.toLocaleString()} 💎)
                      </option>
                    ))}
                  </select>

                  {/* Host Card Preview */}
                  {activeHost && (
                    <div className="p-3 rounded-xl bg-[#1F1142]/80 border border-[#362168] flex items-center gap-3 text-xs">
                      <img
                        src={activeHost.avatarUrl}
                        alt=""
                        className="w-10 h-10 rounded-xl object-cover border border-[#362168]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white truncate">
                          {activeHost.fullName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          @{activeHost.username} • Level {activeHost.level}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Host Balance</span>
                        <span className="font-bold text-emerald-400">
                          {activeHost.totalEarningDiamonds.toLocaleString()} 💎
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Lookup User by Code, Username, or ID:
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Enter User Code (e.g. USR-1001) or username..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              {matchedUser ? (
                <div className="p-3 rounded-xl bg-[#1F1142]/80 border border-emerald-500/30 flex items-center gap-3 text-xs">
                  <img
                    src={matchedUser.avatarUrl}
                    alt=""
                    className="w-10 h-10 rounded-xl object-cover border border-[#362168]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white flex items-center gap-1.5 truncate">
                      <span>{matchedUser.fullName}</span>
                      <CheckCircle className="w-3.5 h-3.5 text-[#6DF8FB]" />
                    </div>
                    <div className="text-[11px] text-slate-400">
                      @{matchedUser.username} • Code: {matchedUser.userCode}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Wallet Balance</span>
                    <span className="font-bold text-[#6DF8FB]">
                      {matchedUser.availableDiamonds.toLocaleString()} 💎
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#1F1142]/50 border border-rose-500/30 text-rose-300 text-xs text-center">
                  No registered user found matching query "{userQuery}".
                </div>
              )}
            </div>
          )}

          {/* 3. Diamond Amount & Quick Chips */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Diamond Amount to Transfer:
              </label>
              {isExceedingStock && (
                <span className="text-xs text-rose-400 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Exceeds stock!</span>
                </span>
              )}
            </div>

            <input
              type="number"
              value={diamondAmount}
              onChange={(e) => setDiamondAmount(e.target.value)}
              placeholder="e.g. 20000"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[#1F1142] border text-sm font-bold text-white focus:outline-none ${
                isExceedingStock
                  ? "border-rose-500 focus:border-rose-500"
                  : "border-[#362168] focus:border-[#6DF8FB]"
              }`}
            />

            {/* Quick chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setDiamondAmount(String(amt))}
                  className="px-2.5 py-1 rounded-lg bg-[#1F1142] border border-[#362168] hover:border-[#6DF8FB]/50 text-[11px] font-semibold text-slate-300 transition-colors"
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setDiamondAmount(String(availableStock))}
                className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-bold"
              >
                Max ({availableStock.toLocaleString()})
              </button>
            </div>
          </div>

          {/* 4. Payment Method & Retail Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Payment Channel / Purpose:
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as SalePaymentMethod)}
                className="w-full px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white focus:outline-none focus:border-[#6DF8FB]"
              >
                {Object.entries(PAYMENT_METHOD_LABEL).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {!isGift ? (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Retail Selling Rate:
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={sellingRate}
                    onChange={(e) => setSellingRate(Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white focus:outline-none focus:border-[#6DF8FB]"
                  >
                    {RATE_PRESETS.map((rate) => (
                      <option key={rate} value={rate}>
                        ৳{rate} per 100 💎
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] text-slate-500 whitespace-nowrap">
                    (Cost: ৳48.5)
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
                <Sparkles className="w-4 h-4 mr-1.5 flex-shrink-0" />
                <span>Free grant incentive. Profit is ৳0.</span>
              </div>
            )}
          </div>

          {/* 5. Live Profit & Financial Summary Card */}
          <div className="p-3.5 rounded-xl bg-[#1F1142] border border-[#362168] space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span>Customer / Buyer Pays:</span>
              <span className="font-bold text-white">{formatBdt(retailRevenue)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Wholesale Stock Cost:</span>
              <span className="text-slate-300">{formatBdt(wholesaleCost)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#362168]/70 font-bold">
              <span className="text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Estimated Reseller Margin:</span>
              </span>
              <span className="text-[#22c55e] text-sm">
                +{formatBdt(estimatedProfit)}
              </span>
            </div>
          </div>

          {/* 6. Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Internal Ledger Note (Optional):
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Paid cash to Elena, stream battle reward..."
              className="w-full px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#362168]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isExceedingStock || parsedDiamonds <= 0}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] font-bold text-xs shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? "Transferring..."
                  : `Confirm & Transfer ${parsedDiamonds.toLocaleString()} 💎`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
