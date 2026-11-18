import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";
import { findAgencyAccount, resendAgencyCode, verifyAgencyEmail } from "../../mock/agencyAccounts";

const OTP_LENGTH = 4;
const RESEND_COOLDOWN_SECONDS = 60;

export const VerifyEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email?.trim().toLowerCase() || "";
  const account = email ? findAgencyAccount(email) : undefined;

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN_SECONDS);
  const [isVerifying, setIsVerifying] = useState(false);
  const [inboxCode, setInboxCode] = useState(account?.verificationCode ?? "");

  const canResend = resendTimer <= 0;
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = window.setInterval(() => {
      setResendTimer((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [resendTimer]);

  const executeVerify = useCallback(
    (code: string) => {
      if (!email || code.length !== OTP_LENGTH || hasSubmittedRef.current || isVerifying) return;

      hasSubmittedRef.current = true;
      setIsVerifying(true);

      try {
        const verified = verifyAgencyEmail(email, code);
        toast.success("Email verified.");
        if (verified.status === "ACTIVE") {
          navigate(ROUTES.LOGIN, { replace: true });
          return;
        }
        navigate(ROUTES.AGENCY_PENDING, {
          replace: true,
          state: { email, agencyName: verified.agencyName },
        });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "That code does not match.");
        hasSubmittedRef.current = false;
        setOtp(Array(OTP_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
      } finally {
        setIsVerifying(false);
      }
    },
    [email, isVerifying, navigate]
  );

  const handleChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = event.target.value.replace(/\D/g, "");

    if (!digitsOnly) {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      return;
    }

    const singleDigit = digitsOnly.slice(-1);
    const updated = [...otp];
    updated[index] = singleDigit;
    setOtp(updated);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      inputRefs.current[index + 1]?.select();
    }

    const fullCode = updated.join("");
    if (fullCode.length === OTP_LENGTH && !updated.includes("")) {
      inputRefs.current[index]?.blur();
      executeVerify(fullCode);
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      !/^\d$/.test(event.key) &&
      !["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"].includes(event.key) &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      event.preventDefault();
      return;
    }

    if (event.key === "Backspace") {
      const updated = [...otp];
      if (!otp[index] && index > 0) {
        updated[index - 1] = "";
        setOtp(updated);
        inputRefs.current[index - 1]?.focus();
      } else {
        updated[index] = "";
        setOtp(updated);
      }
      event.preventDefault();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      inputRefs.current[index - 1]?.select();
      return;
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
      inputRefs.current[index + 1]?.select();
      return;
    }

    if (/^\d$/.test(event.key) && otp[index]) {
      const updated = [...otp];
      updated[index] = event.key;
      setOtp(updated);
      event.preventDefault();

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

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;

    const updated = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });
    setOtp(updated);

    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();

    if (pasted.length >= OTP_LENGTH) {
      executeVerify(updated.join(""));
    }
  };

  const handleResend = () => {
    if (!canResend || !email) return;
    try {
      const refreshed = resendAgencyCode(email);
      setInboxCode(refreshed.verificationCode);
      setOtp(Array(OTP_LENGTH).fill(""));
      setResendTimer(RESEND_COOLDOWN_SECONDS);
      hasSubmittedRef.current = false;
      toast.success("A new 4-digit code was sent.");
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send a new code.");
    }
  };

  if (!email || !account) {
    return (
      <div className="space-y-4 text-center">
        <h2 className="text-xl font-bold text-white">Start from the application</h2>
        <p className="text-xs text-slate-400">The verification code is tied to an agency email.</p>
        <Link to={ROUTES.APPLY} className="text-sm text-[#6DF8FB] hover:underline">
          Apply as an agency
        </Link>
      </div>
    );
  }

  const isComplete = otp.every((digit) => digit !== "");

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center text-center space-y-1.5 pb-1">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div className="pt-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Verify your email</h2>
          <p className="text-xs text-slate-400 mt-1">Enter the 4-digit code sent to</p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#130538] border border-[#362168] text-xs font-semibold text-[#6DF8FB] mt-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate max-w-[260px]">{email}</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!isComplete) {
            toast.error("Enter the complete 4-digit code.");
            return;
          }
          executeVerify(otp.join(""));
        }}
        className="space-y-6"
      >
        <div className="flex items-center justify-center gap-3 sm:gap-4 py-2">
          {otp.map((digit, index) => {
            const isFilled = digit !== "";
            return (
              <input
                key={index}
                ref={(node) => {
                  inputRefs.current[index] = node;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={1}
                disabled={isVerifying}
                value={digit}
                onChange={(event) => handleChange(index, event)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={handlePaste}
                onFocus={(event) => event.target.select()}
                className={`w-14 h-16 sm:w-16 text-center text-2xl sm:text-3xl font-bold rounded-2xl transition-all shadow-inner outline-none select-none disabled:opacity-50 ${
                  isFilled
                    ? "border-2 border-[#6DF8FB] bg-[#1F1142] text-[#6DF8FB] shadow-[0_0_15px_rgba(109,248,251,0.2)]"
                    : "border border-[#362168] bg-[#130538]/90 text-white focus:border-[#6DF8FB] focus:bg-[#2A1A50] focus:ring-4 focus:ring-[#6DF8FB]/20"
                }`}
                aria-label={`Digit ${index + 1}`}
              />
            );
          })}
        </div>

        <p className="text-center text-[11px] text-slate-500">
          Demo inbox code: <span className="font-semibold text-slate-300">{inboxCode || "used"}</span>
        </p>

        <div className="flex items-center justify-center text-xs">
          {canResend ? (
            <p className="text-slate-400">
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                className="text-[#6DF8FB] hover:underline font-bold cursor-pointer"
              >
                Resend code
              </button>
            </p>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#130538]/70 border border-[#362168] text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>
                Resend code in{" "}
                <strong className="text-white font-mono">00:{String(resendTimer).padStart(2, "0")}</strong>
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!isComplete || isVerifying}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#6DF8FB] hover:bg-[#86fbfe] text-[#130538] font-bold text-sm shadow-[0_0_20px_rgba(109,248,251,0.3)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isVerifying ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#130538]" />
          ) : (
            <span className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Verify email
            </span>
          )}
        </button>

        <div className="text-center pt-1">
          <Link
            to={ROUTES.APPLY}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6DF8FB] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Change email address
          </Link>
        </div>
      </form>
    </div>
  );
};

export default VerifyEmailPage;
