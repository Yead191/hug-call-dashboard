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
  ArrowRight,
  ArrowLeft,
  Check,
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
import { HostEntity } from "@/features/shared/types";
import { UserEntity } from "@/features/users/types/user.types";

interface SellTransferModalProps {
  agencyId: string;
  agencyName: string;
  availableStock: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const QUICK_AMOUNTS = [5000, 10000, 25000, 50000];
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

  // Wizard Step: 1 = Recipient, 2 = Amount & Confirm
  const [step, setStep] = useState<1 | 2>(1);

  // Recipient selection (BY DEFAULT: NONE SELECTED)
  const [recipientType, setRecipientType] = useState<RecipientType>("HOST");
  const [selectedHost, setSelectedHost] = useState<HostEntity | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserEntity | null>(null);

  // Filters for Step 1
  const [hostSearch, setHostSearch] = useState("");
  const [userQuery, setUserQuery] = useState("");

  // Step 2 Form States
  const [diamondAmount, setDiamondAmount] = useState<string>("10000");
  const [sellingRate, setSellingRate] = useState<number>(55);
  const [paymentMethod, setPaymentMethod] = useState<SalePaymentMethod>("BKASH");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filtered hosts list
  const filteredHosts = useMemo(() => {
    if (!hostSearch.trim()) return hosts;
    const q = hostSearch.trim().toLowerCase();
    return hosts.filter(
      (h) =>
        h.fullName.toLowerCase().includes(q) ||
        h.username.toLowerCase().includes(q) ||
        h.hostCode.toLowerCase().includes(q)
    );
  }, [hosts, hostSearch]);

  // Live user search match
  const matchedUser = useMemo(() => {
    if (!userQuery.trim()) return null;
    const q = userQuery.trim().toLowerCase();
    return (
      allUsers.find(
        (u) =>
          u.userCode.toLowerCase() === q ||
          u.id.toLowerCase() === q ||
          u.username.toLowerCase() === q ||
          u.fullName.toLowerCase().includes(q)
      ) || null
    );
  }, [allUsers, userQuery]);

  // Active chosen recipient
  const activeRecipient = recipientType === "HOST" ? selectedHost : selectedUser;

  // Financial calculations
  const parsedDiamonds = Number(diamondAmount) || 0;
  const isGift = paymentMethod === "INCENTIVE_GIFT";
  const wholesaleCost = Math.round((parsedDiamonds / 100) * BENCHMARK_WHOLESALE_RATE);
  const retailRevenue = isGift ? wholesaleCost : Math.round((parsedDiamonds / 100) * sellingRate);
  const estimatedProfit = isGift ? 0 : Math.max(0, retailRevenue - wholesaleCost);
  const isExceedingStock = parsedDiamonds > availableStock;

  if (!isOpen) return null;

  const handleReset = () => {
    setStep(1);
    setSelectedHost(null);
    setSelectedUser(null);
    setHostSearch("");
    setUserQuery("");
    setDiamondAmount("10000");
    setNote("");
    onClose();
  };

  const handleProceedToStep2 = () => {
    if (!activeRecipient) {
      toast.error(
        recipientType === "HOST"
          ? "Please select a host from the list."
          : "Please search and select a platform user."
      );
      return;
    }
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecipient) {
      toast.error("Please choose a recipient.");
      setStep(1);
      return;
    }
    if (parsedDiamonds <= 0) {
      toast.error("Please enter a valid diamond amount.");
      return;
    }
    if (isExceedingStock) {
      toast.error(
        `Insufficient wholesale stock. You have ${availableStock.toLocaleString()} 💎 available.`
      );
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
      handleReset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to execute diamond transfer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl bg-[#130538] border border-[#362168] shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#362168] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Transfer Diamonds</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F1142] border border-[#362168] text-[#6DF8FB]">
                Step {step} of 2
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {step === 1
                ? "Select a contracted host or search a platform user"
                : "Specify diamond amount, pricing & confirm transfer"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1F1142] border border-[#362168] text-xs">
              <Coins className="w-3.5 h-3.5 text-[#6DF8FB]" />
              <span className="text-slate-400 text-[11px]">Stock:</span>
              <span className="font-bold text-white text-xs">
                {availableStock.toLocaleString()}
              </span>
            </div>
            <button
              onClick={handleReset}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1F1142] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* STEP 1: Select Recipient */}
        {step === 1 && (
          <div className="space-y-4">
            {/* Recipient Type Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#1F1142] border border-[#362168]">
              <button
                type="button"
                onClick={() => {
                  setRecipientType("HOST");
                  setSelectedUser(null);
                }}
                className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                  recipientType === "HOST"
                    ? "bg-[#6DF8FB] text-[#130538] shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Agency Host ({hosts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRecipientType("USER");
                  setSelectedHost(null);
                }}
                className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                  recipientType === "USER"
                    ? "bg-[#6DF8FB] text-[#130538] shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Direct Platform User</span>
              </button>
            </div>

            {/* Recipient Content: HOST */}
            {recipientType === "HOST" && (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={hostSearch}
                    onChange={(e) => setHostSearch(e.target.value)}
                    placeholder="Search host by name, handle, or code..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                  />
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 divide-y divide-[#362168]/40">
                  {filteredHosts.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No contracted hosts match your search.
                    </div>
                  ) : (
                    filteredHosts.map((host) => {
                      const isSelected = selectedHost?.id === host.id;
                      return (
                        <div
                          key={host.id}
                          onClick={() => setSelectedHost(host)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isSelected
                              ? "bg-[#1F1142] border-[#6DF8FB] ring-1 ring-[#6DF8FB]/40"
                              : "bg-[#1F1142]/40 border-transparent hover:bg-[#1F1142] hover:border-[#362168]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={host.avatarUrl}
                              alt=""
                              className="w-9 h-9 rounded-xl object-cover border border-[#362168]"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-white text-xs truncate">
                                {host.fullName}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                @{host.username} · {host.hostCode}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 flex-shrink-0">
                            <div className="text-right">
                              <span className="text-[9px] text-slate-400 block">Balance</span>
                              <span className="text-xs font-bold text-emerald-400">
                                {host.totalEarningDiamonds.toLocaleString()} 💎
                              </span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                                isSelected
                                  ? "bg-[#6DF8FB] border-[#6DF8FB] text-[#130538]"
                                  : "border-slate-600 bg-transparent"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Recipient Content: USER */}
            {recipientType === "USER" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Lookup User Account:
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={userQuery}
                      onChange={(e) => {
                        setUserQuery(e.target.value);
                        setSelectedUser(null);
                      }}
                      placeholder="Type User Code (e.g. USR-1001) or username..."
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                    />
                  </div>
                </div>

                {/* Match Preview Card */}
                {matchedUser ? (
                  <div
                    onClick={() => setSelectedUser(matchedUser)}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      selectedUser?.id === matchedUser.id
                        ? "bg-[#1F1142] border-emerald-500 ring-1 ring-emerald-500/40"
                        : "bg-[#1F1142] border-[#362168] hover:border-emerald-500/50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={matchedUser.avatarUrl}
                        alt=""
                        className="w-10 h-10 rounded-xl object-cover border border-[#362168]"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-white text-xs flex items-center gap-1.5 truncate">
                          <span>{matchedUser.fullName}</span>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          @{matchedUser.username} · Code: {matchedUser.userCode}
                        </div>
                        <span className="inline-block mt-0.5 text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                          Verified User
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <span className="text-[9px] text-slate-400 block">Current Balance</span>
                        <span className="text-xs font-bold text-[#6DF8FB]">
                          {matchedUser.availableDiamonds.toLocaleString()} 💎
                        </span>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          selectedUser?.id === matchedUser.id
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-slate-600 bg-transparent"
                        }`}
                      >
                        {selectedUser?.id === matchedUser.id && (
                          <Check className="w-3 h-3 stroke-[3]" />
                        )}
                      </div>
                    </div>
                  </div>
                ) : userQuery.trim() ? (
                  <div className="p-4 rounded-xl bg-[#1F1142]/40 border border-rose-500/20 text-center text-xs text-rose-300">
                    No user found matching "{userQuery}". Try code like USR-1001 or USR-1008.
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#1F1142]/30 border border-[#362168] text-center text-xs text-slate-500">
                    Enter a User Code or username above to verify account details before sending.
                  </div>
                )}
              </div>
            )}

            {/* Step 1 Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-[#362168]">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!activeRecipient}
                onClick={handleProceedToStep2}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] font-bold text-xs shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Continue to Amount</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Amount, Pricing & Confirmation */}
        {step === 2 && activeRecipient && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Recipient Pill */}
            <div className="p-3 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={activeRecipient.avatarUrl}
                  alt=""
                  className="w-9 h-9 rounded-xl object-cover border border-[#362168]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-xs truncate">
                      {activeRecipient.fullName}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        recipientType === "HOST"
                          ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                          : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                      }`}
                    >
                      {recipientType}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    @{activeRecipient.username} · {(activeRecipient as any).hostCode || (activeRecipient as any).userCode}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-[11px] font-semibold text-[#6DF8FB] hover:underline"
              >
                Change
              </button>
            </div>

            {/* Diamond Amount Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-300">
                  Transfer Amount:
                </label>
                <span className="text-[11px] text-slate-400">
                  Stock: <strong className="text-white">{availableStock.toLocaleString()} 💎</strong>
                </span>
              </div>

              <div className="relative">
                <input
                  type="number"
                  value={diamondAmount}
                  onChange={(e) => setDiamondAmount(e.target.value)}
                  placeholder="Enter amount..."
                  className={`w-full px-4 py-2.5 rounded-xl bg-[#1F1142] border text-base font-black text-white focus:outline-none ${
                    isExceedingStock
                      ? "border-rose-500 focus:border-rose-500 text-rose-300"
                      : "border-[#362168] focus:border-[#6DF8FB]"
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#6DF8FB]">
                  DIAMONDS 💎
                </span>
              </div>

              {isExceedingStock && (
                <p className="text-[11px] text-rose-400 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" />
                  <span>Amount exceeds available wholesale stock!</span>
                </p>
              )}

              {/* Quick Increment Chips */}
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
                  Max All
                </button>
              </div>
            </div>

            {/* Purpose & Selling Rate Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Payment Purpose / Channel:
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
                  <select
                    value={sellingRate}
                    onChange={(e) => setSellingRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white focus:outline-none focus:border-[#6DF8FB]"
                  >
                    {RATE_PRESETS.map((rate) => (
                      <option key={rate} value={rate}>
                        ৳{rate} per 100 💎
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex items-center p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
                  <Sparkles className="w-4 h-4 mr-1.5 flex-shrink-0" />
                  <span>Free incentive gift. Margin is ৳0.</span>
                </div>
              )}
            </div>

            {/* Clean Receipt Breakdown */}
            <div className="p-3.5 rounded-xl bg-[#1F1142]/90 border border-[#362168] space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Customer Pays:</span>
                <span className="font-bold text-white text-sm">
                  {formatBdt(retailRevenue)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span>Wholesale Stock Cost (৳48.5/100):</span>
                <span>{formatBdt(wholesaleCost)}</span>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-[#362168] font-bold">
                <span className="text-emerald-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Net Reseller Margin:</span>
                </span>
                <span className="text-emerald-400 text-sm">
                  +{formatBdt(estimatedProfit)}
                </span>
              </div>
            </div>

            {/* Internal Note */}
            <div>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Internal memo / note (e.g. WhatsApp deal, cash received)..."
                className="w-full px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>

            {/* Step 2 Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-[#362168]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting || isExceedingStock || parsedDiamonds <= 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] font-bold text-xs shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSubmitting
                    ? "Transferring..."
                    : `Transfer ${parsedDiamonds.toLocaleString()} 💎 to ${activeRecipient.fullName.split(" ")[0]}`}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
