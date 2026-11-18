import React, { useEffect, useRef, useState } from "react";
import { Wallet, X } from "lucide-react";
import { toast } from "sonner";
import {
  CHANNEL_LABEL,
  PaymentChannel,
  formatBdt,
} from "@/features/withdrawals/types/withdrawal.types";
import { MIN_WITHDRAW_BDT } from "../ledger";

const METHODS: { id: PaymentChannel; label: string; logo: string }[] = [
  { id: "BKASH", label: "bKash", logo: "/images/mfs-logos/bkash.png" },
  { id: "NAGAD", label: "Nagad", logo: "/images/mfs-logos/nagad.png" },
  { id: "ROCKET", label: "Rocket", logo: "/images/mfs-logos/rocket.png" },
  { id: "UPAY", label: "Upay", logo: "/images/mfs-logos/upay.png" },
];

const OTP_LENGTH = 4;
const WALLET_PATTERN = /^01[3-9]\d{8}$/;

interface WithdrawDraft {
  amountBdt: number;
  channel: PaymentChannel;
  accountNumber: string;
}

interface WithdrawModalProps {
  email: string;
  available: number;
  onClose: () => void;
  onConfirm: (draft: WithdrawDraft) => void;
}

function createCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  email,
  available,
  onClose,
  onConfirm,
}) => {
  const [channel, setChannel] = useState<PaymentChannel>("BKASH");
  const [amount, setAmount] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<"form" | "otp">("form");
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [draft, setDraft] = useState<WithdrawDraft | null>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const submitted = useRef(false);

  useEffect(() => {
    if (step === "otp") inputs.current[0]?.focus();
  }, [step]);

  const continueToCode = () => {
    const amountBdt = Number(amount);
    if (!Number.isInteger(amountBdt) || amountBdt <= 0) {
      setError("Enter a whole taka amount.");
      return;
    }
    if (amountBdt < MIN_WITHDRAW_BDT) {
      setError(`Minimum withdraw is ${formatBdt(MIN_WITHDRAW_BDT)}.`);
      return;
    }
    if (amountBdt > available) {
      setError(`Available balance is ${formatBdt(available)}.`);
      return;
    }
    if (!WALLET_PATTERN.test(accountNumber)) {
      setError("Use an 11-digit Bangladesh wallet number, like 017XXXXXXXX.");
      return;
    }
    const next: WithdrawDraft = { amountBdt, channel, accountNumber };
    setDraft(next);
    setCode(createCode());
    setOtp(Array(OTP_LENGTH).fill(""));
    submitted.current = false;
    setError("");
    setStep("otp");
  };

  const confirmCode = (value: string) => {
    if (submitted.current || !draft) return;
    if (value !== code) {
      submitted.current = false;
      setOtp(Array(OTP_LENGTH).fill(""));
      toast.error("That code does not match. Try again.");
      inputs.current[0]?.focus();
      return;
    }
    submitted.current = true;
    onConfirm(draft);
  };

  const writeDigit = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
    const full = next.join("");
    if (full.length === OTP_LENGTH && !next.includes("")) confirmCode(full);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-[#2A1A50] hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#6DF8FB]/30 bg-[#6DF8FB]/10 text-[#6DF8FB]">
            <Wallet className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-white">Withdraw</h3>
          <p className="mt-1 text-xs text-slate-400">
            {step === "form"
              ? "This request goes to admin. They pay the wallet."
              : `Enter the 4-digit code sent to ${email}`}
          </p>
        </div>

        {step === "form" ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-[#362168] bg-[#130538] px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">Available for withdraw</span>
                <span className="text-lg font-bold text-white">{formatBdt(available)}</span>
              </div>
              <p className="mt-1 text-[11px] font-semibold text-rose-300">
                Minimum withdraw is {formatBdt(MIN_WITHDRAW_BDT)}.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-white">Select payment method</p>
              <div className="grid grid-cols-4 gap-2">
                {METHODS.map((method) => {
                  const selected = channel === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setChannel(method.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 ${
                        selected
                          ? "border-[#6DF8FB] bg-[#6DF8FB]/10"
                          : "border-[#362168] bg-[#130538]"
                      }`}
                    >
                      <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl">
                        <img src={method.logo} alt="" className="h-9 w-9 object-contain" />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-200">{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-white">Withdraw amount</span>
              <input
                inputMode="numeric"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                placeholder="1000"
                className="w-full rounded-full border border-[#362168] bg-[#130538] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#6DF8FB] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-white">Your {CHANNEL_LABEL[channel]} number</span>
              <input
                inputMode="numeric"
                value={accountNumber}
                onChange={(event) => {
                  setAccountNumber(event.target.value.replace(/\D/g, "").slice(0, 11));
                  setError("");
                }}
                placeholder={`Your personal ${CHANNEL_LABEL[channel]} number`}
                className="w-full rounded-full border border-[#362168] bg-[#130538] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#6DF8FB] focus:outline-none"
              />
            </label>

            {error && <p className="text-xs text-rose-300">{error}</p>}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#362168] bg-[#2A1A50] px-6 py-2.5 text-sm font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={continueToCode}
                disabled={available < MIN_WITHDRAW_BDT}
                className="rounded-full bg-[#6DF8FB] px-6 py-2.5 text-sm font-bold text-[#130538] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Send code
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="flex justify-center gap-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(node) => {
                    inputs.current[index] = node;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  aria-label={`Digit ${index + 1}`}
                  onChange={(event) => writeDigit(index, event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && !otp[index] && index > 0) {
                      inputs.current[index - 1]?.focus();
                    }
                  }}
                  onPaste={(event) => {
                    event.preventDefault();
                    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
                    if (!pasted) return;
                    const next = Array(OTP_LENGTH).fill("");
                    pasted.split("").forEach((char, charIndex) => {
                      next[charIndex] = char;
                    });
                    setOtp(next);
                    if (pasted.length === OTP_LENGTH) confirmCode(pasted);
                  }}
                  onFocus={(event) => event.target.select()}
                  className={`h-14 w-12 rounded-2xl text-center text-2xl font-bold outline-none ${
                    digit
                      ? "border-2 border-[#6DF8FB] bg-[#130538] text-[#6DF8FB]"
                      : "border border-[#362168] bg-[#130538] text-white focus:border-[#6DF8FB]"
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-[11px] text-slate-500">
              Demo inbox code: <span className="font-semibold text-slate-300">{code}</span>
            </p>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  submitted.current = false;
                }}
                className="text-xs font-semibold text-slate-300"
              >
                Edit amount
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode(createCode());
                  setOtp(Array(OTP_LENGTH).fill(""));
                  submitted.current = false;
                  toast.success("A new 4-digit code was sent.");
                  inputs.current[0]?.focus();
                }}
                className="text-xs font-semibold text-[#6DF8FB]"
              >
                Resend code
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
