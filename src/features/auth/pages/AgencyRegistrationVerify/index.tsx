import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock3, KeyRound, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import {
  useResendAgencyRegistrationOtpMutation,
  useVerifyAgencyRegistrationEmailMutation,
} from "@/api/agencyRegistrationApi";
import { normalizeApiError } from "@/api/apiError";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";

const OTP_LENGTH = 4;
const RESEND_COOLDOWN_SECONDS = 60;
const EMAIL_STORAGE_KEY = "agency-registration-email";
const NAME_STORAGE_KEY = "agency-registration-name";

function getStoredEmail(locationState: unknown): string {
  if (
    typeof locationState === "object" &&
    locationState !== null &&
    "email" in locationState &&
    typeof locationState.email === "string"
  ) {
    return locationState.email.trim().toLowerCase();
  }
  return sessionStorage.getItem(EMAIL_STORAGE_KEY)?.trim().toLowerCase() ?? "";
}

function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  const visible = name.length > 2 ? name.slice(0, 2) : name.slice(0, 1);
  return `${visible}${"*".repeat(Math.max(3, name.length - visible.length))}@${domain}`;
}

export const AgencyRegistrationVerifyPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [verifyEmail, { isLoading: isVerifying }] = useVerifyAgencyRegistrationEmailMutation();
  const [resendOtp, { isLoading: isResending }] = useResendAgencyRegistrationOtpMutation();
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN_SECONDS);
  const [otpExpired, setOtpExpired] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const email = getStoredEmail(location.state);

  useEffect(() => {
    if (email) sessionStorage.setItem(EMAIL_STORAGE_KEY, email);
    inputRefs.current[0]?.focus();
  }, [email]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timerId = window.setTimeout(() => {
      setResendTimer((remaining) => Math.max(0, remaining - 1));
    }, 1000);
    return () => window.clearTimeout(timerId);
  }, [resendTimer]);

  const goToSuccess = (agencyName?: string) => {
    if (agencyName) sessionStorage.setItem(NAME_STORAGE_KEY, agencyName);
    else sessionStorage.removeItem(NAME_STORAGE_KEY);
    navigate(ROUTES.AGENCY_PENDING, {
      replace: true,
      state: { email, agencyName },
    });
  };

  const handleVerify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const oneTimeCode = otp.join("");
    if (!email || oneTimeCode.length !== OTP_LENGTH) {
      toast.error("Enter the complete 4-digit verification code.");
      return;
    }

    try {
      const response = await verifyEmail({ email, oneTimeCode }).unwrap();
      sessionStorage.setItem(EMAIL_STORAGE_KEY, email);
      sessionStorage.setItem(NAME_STORAGE_KEY, response.data.name);
      toast.success("Email verified. Your application is ready for admin review.");
      goToSuccess(response.data.name);
    } catch (requestError) {
      const normalized = normalizeApiError(requestError);
      const errorType = normalized.errorType;
      if (errorType === "OTP_INVALID") {
        toast.error("That code is incorrect. Check the email and try again.");
        setOtp(Array(OTP_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
      } else if (errorType === "OTP_EXPIRED") {
        setOtpExpired(true);
        toast.error("This code has expired. Request a new code to continue.");
      } else if (errorType === "AGENCY_REGISTRATION_NOT_FOUND") {
        toast.error("No pending registration was found for this email.");
        navigate(ROUTES.APPLY, { replace: true });
      } else if (errorType === "AGENCY_EMAIL_ALREADY_VERIFIED") {
        toast.success("This email is already verified.");
        goToSuccess();
      } else if (normalized.status === 429) {
        toast.error("Too many verification attempts. Please wait and try again.");
      } else {
        toast.error(normalized.message);
      }
    }
  };

  const handleResend = async () => {
    if (!email || resendTimer > 0 || isResending) return;

    try {
      const response = await resendOtp({ email }).unwrap();
      const nextEmail = response.data.email.trim().toLowerCase();
      sessionStorage.setItem(EMAIL_STORAGE_KEY, nextEmail);
      setOtp(Array(OTP_LENGTH).fill(""));
      setOtpExpired(false);
      setResendTimer(RESEND_COOLDOWN_SECONDS);
      toast.success("A new verification code was sent.");
      inputRefs.current[0]?.focus();
    } catch (requestError) {
      const normalized = normalizeApiError(requestError);
      if (normalized.errorType === "AGENCY_REGISTRATION_NOT_FOUND") {
        toast.error("No pending registration was found for this email.");
        navigate(ROUTES.APPLY, { replace: true });
      } else if (normalized.errorType === "AGENCY_EMAIL_ALREADY_VERIFIED") {
        toast.success("This email is already verified.");
        goToSuccess();
      } else if (normalized.status === 429) {
        toast.error("Too many requests. Please try again in 15 minutes.");
      } else {
        toast.error(normalized.message);
      }
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      setOtp((current) => current.map((digit, position) => (position === index ? "" : digit)));
      return;
    }
    if (digits.length > 1) {
      const nextOtp = Array(OTP_LENGTH).fill("");
      digits.slice(0, OTP_LENGTH).split("").forEach((digit, position) => {
        nextOtp[position] = digit;
      });
      setOtp(nextOtp);
      inputRefs.current[Math.min(digits.length, OTP_LENGTH) - 1]?.focus();
      return;
    }

    setOtp((current) => current.map((digit, position) => (position === index ? digits : digit)));
    if (index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  };

  if (!email) {
    return (
      <div className="space-y-5 text-center">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div>
          <h1 className="text-xl font-bold text-white">Registration not found</h1>
          <p className="mt-2 text-sm text-slate-400">
            Start by submitting your agency details and email address.
          </p>
        </div>
        <Link
          to={ROUTES.APPLY}
          className="inline-flex w-full items-center justify-center rounded-xl bg-[#6DF8FB] px-5 py-3 text-sm font-bold text-[#130538]"
        >
          Register your agency
        </Link>
      </div>
    );
  }

  const isComplete = otp.every(Boolean);

  return (
    <div className="space-y-6">
      <header className="flex flex-col items-center text-center">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div className="pt-3">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
            <MailCheck className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Verify your email</h1>
          <p className="mt-1 text-xs text-slate-400">Enter the 4-digit code sent to</p>
          <div className="mt-2 inline-flex max-w-full items-center gap-2 rounded-full border border-[#362168] bg-[#130538]/80 px-3 py-1.5 text-xs font-medium text-[#6DF8FB]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span className="truncate">{maskEmail(email)}</span>
          </div>
        </div>
      </header>

      {otpExpired && (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-3 py-2.5 text-xs text-amber-100"
        >
          Your code expired. Resend a new code to verify this email.
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex justify-center gap-3 sm:gap-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputRefs.current[index] = node;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              pattern="[0-9]*"
              maxLength={OTP_LENGTH}
              value={digit}
              disabled={isVerifying}
              onChange={(event) => handleDigitChange(index, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !digit && index > 0) {
                  inputRefs.current[index - 1]?.focus();
                }
                if (event.key === "ArrowLeft" && index > 0) inputRefs.current[index - 1]?.focus();
                if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
                  inputRefs.current[index + 1]?.focus();
                }
              }}
              onFocus={(event) => event.currentTarget.select()}
              aria-label={`Verification digit ${index + 1}`}
              className={`h-14 w-14 rounded-2xl border text-center text-2xl font-bold text-white outline-none transition focus:border-[#6DF8FB] focus:ring-2 focus:ring-[#6DF8FB]/20 sm:h-16 sm:w-16 ${
                digit
                  ? "border-[#6DF8FB] bg-[#1F1142] text-[#6DF8FB]"
                  : "border-[#362168] bg-[#130538]/90"
              }`}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={!isComplete || isVerifying}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-6 py-3 text-sm font-bold text-[#130538] transition hover:bg-[#86fbfe] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isVerifying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <KeyRound className="h-4 w-4" />
              Verify email
            </>
          )}
        </button>
      </form>

      <div className="flex flex-col items-center gap-4 text-xs">
        {resendTimer > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#362168] bg-[#130538]/70 px-3 py-1.5 text-slate-400">
            <Clock3 className="h-3.5 w-3.5 text-slate-500" />
            Resend code in{" "}
            <strong className="font-mono text-white">00:{String(resendTimer).padStart(2, "0")}</strong>
          </span>
        ) : (
          <p className="text-slate-400">
            Didn&apos;t receive it?{" "}
            <button
              type="button"
              onClick={() => void handleResend()}
              disabled={isResending}
              className={`font-bold underline underline-offset-2 disabled:opacity-50 ${
                otpExpired ? "text-amber-300" : "text-[#6DF8FB]"
              }`}
            >
              {isResending ? "Sending..." : "Resend code"}
            </button>
          </p>
        )}
        <Link
          to={ROUTES.APPLY}
          className="inline-flex items-center gap-1.5 font-medium text-slate-400 transition hover:text-[#6DF8FB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Wrong email? Edit application
        </Link>
      </div>
    </div>
  );
};

export default AgencyRegistrationVerifyPage;
