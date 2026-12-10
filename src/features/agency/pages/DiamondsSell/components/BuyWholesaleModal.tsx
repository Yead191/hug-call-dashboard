import React, { useState } from "react";
import {
  X,
  Coins,
  Copy,
  Check,
  AlertCircle,
  ArrowRight,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  getDiamondPackages,
  getSalePriceBdt,
  hasDiscount,
  discountLabel,
  ratePerHundredDiamonds,
  formatBdt,
} from "@/features/diamond-packages";
import {
  PAYMENT_CHANNEL_LABEL,
  type PaymentChannel,
} from "../types/diamondSales.types";
import { getWholesalePaymentDetails } from "../mock/mockWholesalePaymentDetails";
import { buyWholesaleDiamonds } from "../mock/mockAgencyDiamonds";

const CHANNELS: { id: PaymentChannel; label: string; logo: string }[] = [
  { id: "BKASH", label: "bKash", logo: "/images/mfs-logos/bkash.png" },
  { id: "NAGAD", label: "Nagad", logo: "/images/mfs-logos/nagad.png" },
  { id: "ROCKET", label: "Rocket", logo: "/images/mfs-logos/rocket.png" },
  { id: "UPAY", label: "Upay", logo: "/images/mfs-logos/upay.png" },
];

const WALLET_REGEX = /^01[3-9]\d{8}$/;

interface BuyWholesaleModalProps {
  agencyId: string;
  agencyName: string;
  agencyCode: string;
  isOpen: boolean;
  preselectedPackageId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const BuyWholesaleModal: React.FC<BuyWholesaleModalProps> = ({
  agencyId,
  agencyName,
  agencyCode,
  isOpen,
  preselectedPackageId,
  onClose,
  onSuccess,
}) => {
  const activePackages = getDiamondPackages().filter((p) => p.status === "active");
  const paymentDetails = getWholesalePaymentDetails();

  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    preselectedPackageId || activePackages[0]?.id || ""
  );
  const [channel, setChannel] = useState<PaymentChannel>("BKASH");
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [instantCredit, setInstantCredit] = useState(true);
  const [step, setStep] = useState<"package" | "payment">("package");
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const selectedPkg = activePackages.find((p) => p.id === selectedPkgId) || activePackages[0];
  const salePrice = selectedPkg
    ? getSalePriceBdt(selectedPkg.priceBdt, selectedPkg.discountType, selectedPkg.discountValue)
    : 0;

  const currentChannelDetail = paymentDetails.find((d) => d.channel === channel);
  const receiverNumber = currentChannelDetail?.receiveNumber || "01743689691";

  const handleCopyReceiver = () => {
    navigator.clipboard.writeText(receiverNumber);
    setCopiedNumber(true);
    toast.success(`Copied ${PAYMENT_CHANNEL_LABEL[channel]} receiver number: ${receiverNumber}`);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleProceedToPayment = () => {
    if (!selectedPkg) {
      toast.error("Please select a diamond package.");
      return;
    }
    setStep("payment");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!WALLET_REGEX.test(senderNumber.trim())) {
      toast.error("Please enter a valid 11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).");
      return;
    }
    if (!transactionId.trim() || transactionId.trim().length < 6) {
      toast.error("Please enter a valid Transaction ID (TrxID).");
      return;
    }

    setIsSubmitting(true);
    try {
      const { purchaseOrder, autoCredited } = buyWholesaleDiamonds(
        agencyId,
        agencyName,
        agencyCode,
        {
          packageId: selectedPkg.id,
          channel,
          senderNumber: senderNumber.trim(),
          transactionId: transactionId.trim().toUpperCase(),
          instantCreditDemo: instantCredit,
        }
      );

      if (autoCredited) {
        toast.success(
          `Order ${purchaseOrder.reference} approved! +${selectedPkg.diamonds.toLocaleString()} 💎 added to your wholesale stock.`
        );
      } else {
        toast.success(
          `Order ${purchaseOrder.reference} submitted! Waiting for Admin verification in Central Buy Requests.`
        );
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to process diamond order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#130538] border border-[#362168] shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Buy Wholesale Diamonds from Admin
              </h3>
              <p className="text-xs text-slate-400">
                Official packages with wholesale discounts & MFS verification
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

        {/* Stepper Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-bold text-center">
          <button
            type="button"
            onClick={() => setStep("package")}
            className={`py-2 rounded-lg transition-colors ${
              step === "package"
                ? "bg-[#6DF8FB] text-[#130538] shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            1. Select Package
          </button>
          <button
            type="button"
            onClick={handleProceedToPayment}
            className={`py-2 rounded-lg transition-colors ${
              step === "payment"
                ? "bg-[#6DF8FB] text-[#130538] shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            2. Payment & Transfer
          </button>
        </div>

        {/* STEP 1: Select Package */}
        {step === "package" && (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-300">
              Choose an active wholesale diamond package:
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {activePackages.map((pkg) => {
                const pkgSalePrice = getSalePriceBdt(
                  pkg.priceBdt,
                  pkg.discountType,
                  pkg.discountValue
                );
                const isSelected = selectedPkgId === pkg.id;

                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all relative ${
                      isSelected
                        ? "bg-[#1F1142] border-[#6DF8FB] ring-1 ring-[#6DF8FB]/40 shadow-lg"
                        : "bg-[#1F1142]/60 border-[#362168] hover:border-[#6DF8FB]/40"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-white text-sm">
                        {pkg.name}
                      </span>
                      {hasDiscount(pkg) && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {discountLabel(pkg)}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-lg font-black text-white">
                        {pkg.diamonds.toLocaleString()}
                      </span>
                      <span className="text-xs text-[#6DF8FB]">💎</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs pt-2 border-t border-[#362168]/70">
                      <div>
                        <span className="font-bold text-white">
                          {formatBdt(pkgSalePrice)}
                        </span>
                        {hasDiscount(pkg) && (
                          <span className="text-[10px] text-slate-500 line-through ml-1.5">
                            {formatBdt(pkg.priceBdt)}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {ratePerHundredDiamonds(pkgSalePrice, pkg.diamonds)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#362168]">
              <div className="text-xs text-slate-400">
                Selected:{" "}
                <strong className="text-white">
                  {selectedPkg?.name} ({selectedPkg?.diamonds.toLocaleString()} 💎)
                </strong>{" "}
                for <strong className="text-[#6DF8FB]">{formatBdt(salePrice)}</strong>
              </div>
              <button
                type="button"
                onClick={handleProceedToPayment}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] font-bold text-xs shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Payment Details */}
        {step === "payment" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Selected Package Banner */}
            <div className="p-3.5 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Selected Wholesale Package:</span>
                <span className="font-bold text-white text-sm">
                  {selectedPkg.name} ({selectedPkg.diamonds.toLocaleString()} 💎)
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[11px]">Total Payable:</span>
                <span className="font-black text-[#6DF8FB] text-base">
                  {formatBdt(salePrice)}
                </span>
              </div>
            </div>

            {/* Gateway Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Select Official Payment Gateway:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CHANNELS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setChannel(ch.id)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                      channel === ch.id
                        ? "bg-[#1F1142] border-[#6DF8FB] ring-1 ring-[#6DF8FB]/30 shadow"
                        : "bg-[#1F1142]/60 border-[#362168] hover:border-slate-500"
                    }`}
                  >
                    <img
                      src={ch.logo}
                      alt={ch.label}
                      className="h-6 w-auto object-contain"
                    />
                    <span className="text-xs font-bold text-white">
                      {ch.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Official Receiver Number Box */}
            <div className="p-3.5 rounded-xl bg-[#1F1142] border border-amber-500/30 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-amber-400 font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Send Money to Official {PAYMENT_CHANNEL_LABEL[channel]} Number:</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyReceiver}
                  className="flex items-center gap-1 text-[11px] font-bold text-[#6DF8FB] hover:underline"
                >
                  {copiedNumber ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedNumber ? "Copied!" : "Copy Number"}</span>
                </button>
              </div>

              <div className="font-mono text-base font-bold text-white bg-[#130538] px-3 py-2 rounded-lg border border-[#362168] flex items-center justify-between">
                <span>{receiverNumber}</span>
                <span className="text-[11px] font-sans font-normal text-slate-400">
                  (Personal / Merchant)
                </span>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Send exactly <strong className="text-white">{formatBdt(salePrice)}</strong> to this number via Send Money. Then provide your sender number and transaction ID below.
              </p>
            </div>

            {/* Form Inputs: Sender Mobile & TrxID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Your Sender Mobile Number <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="e.g. 01711000222"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Transaction ID (TrxID) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. BKH8F2K9A1C"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white font-mono uppercase placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>
            </div>

            {/* Instant Sandbox Demo Mode Toggle */}
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" />
                <div>
                  <span className="font-bold text-white block">
                    Instant Sandbox Approval (Demo Mode)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Immediately add diamonds to your stock for testing without waiting for Admin review
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={instantCredit}
                onChange={(e) => setInstantCredit(e.target.checked)}
                className="w-4 h-4 rounded text-[#6DF8FB] bg-[#1F1142] border-[#362168] cursor-pointer"
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-[#362168]">
              <button
                type="button"
                onClick={() => setStep("package")}
                className="px-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white"
              >
                Back to Packages
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] font-bold text-xs shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-50"
              >
                <Coins className="w-4 h-4" />
                <span>{isSubmitting ? "Submitting..." : "Confirm & Submit Purchase Order"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
