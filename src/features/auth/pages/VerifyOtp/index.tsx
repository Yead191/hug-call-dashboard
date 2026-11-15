import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Loader2, KeyRound, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useVerifyOtpMutation, useForgotPasswordMutation } from "@/api";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";

const OTP_LENGTH = 4;
const RESEND_COOLDOWN_SECONDS = 60;

export const VerifyOtpPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = (location.state as { email?: string })?.email || "admin@hugcall.com";

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [resendTimer, setResendTimer] = useState<number>(RESEND_COOLDOWN_SECONDS);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const canResend = resendTimer <= 0;
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const hasSubmittedRef = useRef<boolean>(false);

  const [verifyOtp, { isLoading: isMutationLoading }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useForgotPasswordMutation();

  const isBusy = isVerifying || isMutationLoading;

  // Auto focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Resend Countdown Timer
  useEffect(() => {
    if (resendTimer <= 0) return;

    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [resendTimer]);

  // Core verification submit trigger
  const executeVerify = useCallback(
    async (code: string) => {
      if (code.length !== OTP_LENGTH || hasSubmittedRef.current || isBusy) return;

      hasSubmittedRef.current = true;
      setIsVerifying(true);

      try {
        await verifyOtp({ code }).unwrap();
        toast.success("Security code verified successfully.");
        navigate(ROUTES.RESET_PASSWORD, { state: { email, code } });
      } catch {
        toast.error("Invalid verification code. Please check and try again.");
        hasSubmittedRef.current = false;
        // Clear OTP on error and return focus to first box
        setOtp(Array(OTP_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
      } finally {
        setIsVerifying(false);
      }
    },
    [email, isBusy, navigate, verifyOtp]
  );

  // Input change handler
  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const digitsOnly = rawVal.replace(/\D/g, "");

    // If empty (e.g. user hit backspace or cut)
    if (!digitsOnly) {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      return;
    }

    // Single digit input
    const singleDigit = digitsOnly.slice(-1);
    const updated = [...otp];
    updated[index] = singleDigit;
    setOtp(updated);

    // Auto-advance to next box if not on the last box
    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      inputRefs.current[index + 1]?.select();
    }

    // Auto-submit condition: ALL digits filled
    const fullCode = updated.join("");
    if (fullCode.length === OTP_LENGTH && !updated.includes("")) {
      // Blur active input to prevent further typing
      inputRefs.current[index]?.blur();
      executeVerify(fullCode);
    }
  };

  // Keyboard navigation & strict boundaries
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Block non-numeric characters (allow control keys)
    if (
      !/^\d$/.test(e.key) &&
      !["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"].includes(e.key) &&
      !e.ctrlKey &&
      !e.metaKey
    ) {
      e.preventDefault();
      return;
    }

    // Backspace handling
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        // Move to previous box and clear it
        const updated = [...otp];
        updated[index - 1] = "";
        setOtp(updated);
        inputRefs.current[index - 1]?.focus();
        e.preventDefault();
      } else {
        // Clear current box
        const updated = [...otp];
        updated[index] = "";
        setOtp(updated);
        e.preventDefault();
      }
      return;
    }

    // Left Arrow
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
      inputRefs.current[index - 1]?.select();
      return;
    }

    // Right Arrow
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
      inputRefs.current[index + 1]?.select();
      return;
    }

    // If slot is already filled and user types another digit:
    // If not selected, overwrite current digit or replace
    if (/^\d$/.test(e.key) && otp[index]) {
      const updated = [...otp];
      updated[index] = e.key;
      setOtp(updated);
      e.preventDefault();

      if (index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
        inputRefs.current[index + 1]?.select();
      }

      const fullCode = updated.join("");
      if (fullCode.length === OTP_LENGTH && !updated.includes("")) {
        inputRefs.current[index]?.blur();
        executeVerify(fullCode);
      }
    }
  };

  // Paste handling: distributes digits across boxes and auto-submits if complete
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    const digits = pasted.slice(0, OTP_LENGTH).split("");
    const updated = Array(OTP_LENGTH).fill("");
    digits.forEach((d, i) => {
      updated[i] = d;
    });
    setOtp(updated);

    // Focus appropriate box
    const focusIdx = Math.min(digits.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();

    // Auto submit if full 4 digits pasted
    if (digits.length >= OTP_LENGTH) {
      const fullCode = updated.join("");
      executeVerify(fullCode);
    }
  };

  // Manual submit fallback
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== OTP_LENGTH) {
      toast.error("Please enter the complete 4-digit code.");
      return;
    }
    executeVerify(code);
  };

  // Resend code handler
  const handleResend = async () => {
    if (!canResend || isResending) return;

    try {
      await resendOtp({ email }).unwrap();
      toast.success("New 4-digit verification code sent.");
      setOtp(Array(OTP_LENGTH).fill(""));
      setResendTimer(RESEND_COOLDOWN_SECONDS);
      hasSubmittedRef.current = false;
      inputRefs.current[0]?.focus();
    } catch {
      toast.error("Failed to resend code. Please try again.");
    }
  };

  const isComplete = otp.every((d) => d !== "");

  return (
    <div className="space-y-6">
      {/* Brand Logo (Vertical: Favicon top, HugCall text bottom) */}
      <div className="flex flex-col items-center justify-center text-center space-y-1.5 pb-1">
        <AppLogo
          size="lg"
          orientation="vertical"
          linkToDashboard={false}
        />
        <div className="pt-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Verify Security Code
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enter the 4-digit verification code dispatched to:
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#130538] border border-[#362168] text-xs font-semibold text-[#6DF8FB] mt-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate max-w-[260px]">{email}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleManualSubmit} className="space-y-6">
        {/* 4-Digit OTP Input Slot Row */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 py-2">
          {otp.map((digit, index) => {
            const isFilled = digit !== "";
            return (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={1}
                disabled={isBusy}
                value={digit}
                onChange={(e) => handleChange(index, e)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                onFocus={(e) => e.target.select()}
                className={`w-14 h-16 sm:w-16 sm:h-18 text-center text-2xl sm:text-3xl font-bold rounded-2xl transition-all shadow-inner outline-none select-none disabled:opacity-50 ${
                  isFilled
                    ? "border-2 border-[#6DF8FB] bg-[#1F1142] text-[#6DF8FB] shadow-[0_0_15px_rgba(109,248,251,0.2)]"
                    : "border border-[#362168] bg-[#130538]/90 text-white focus:border-[#6DF8FB] focus:bg-[#2A1A50] focus:ring-4 focus:ring-[#6DF8FB]/20"
                }`}
                aria-label={`Digit ${index + 1}`}
              />
            );
          })}
        </div>

        {/* Resend Code Section with Countdown */}
        <div className="flex items-center justify-center text-xs">
          {canResend ? (
            <p className="text-slate-400">
              Didn't receive code?{" "}
              <button
                type="button"
                disabled={isResending}
                onClick={handleResend}
                className="text-[#6DF8FB] hover:underline font-bold cursor-pointer disabled:opacity-50 transition-colors"
              >
                {isResending ? "Resending..." : "Resend Code"}
              </button>
            </p>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#130538]/70 border border-[#362168] text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>
                Resend code in{" "}
                <strong className="text-white font-mono">
                  00:{String(resendTimer).padStart(2, "0")}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Submit / Verification Button */}
        <button
          type="submit"
          disabled={!isComplete || isBusy}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#6DF8FB] hover:bg-[#86fbfe] text-[#130538] font-bold text-sm shadow-[0_0_20px_rgba(109,248,251,0.3)] hover:shadow-[0_0_30px_rgba(109,248,251,0.5)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isBusy ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#130538]" />
          ) : (
            <span className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Verify & Proceed
            </span>
          )}
        </button>

        {/* Back Link */}
        <div className="text-center pt-1">
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6DF8FB] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Change Email Address
          </Link>
        </div>
      </form>
    </div>
  );
};

export default VerifyOtpPage;
