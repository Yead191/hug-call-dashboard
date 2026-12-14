import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Check, ClipboardCheck, MailCheck, ShieldCheck } from "lucide-react";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";

const EMAIL_STORAGE_KEY = "agency-registration-email";
const NAME_STORAGE_KEY = "agency-registration-name";

export const AgencyRegistrationSuccessPage: React.FC = () => {
  const location = useLocation();
  const state =
    typeof location.state === "object" && location.state !== null
      ? (location.state as { email?: string; agencyName?: string })
      : {};
  const email = state.email ?? sessionStorage.getItem(EMAIL_STORAGE_KEY);
  const agencyName = state.agencyName ?? sessionStorage.getItem(NAME_STORAGE_KEY);

  if (!email) {
    return (
      <div className="space-y-5 text-center">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <p className="text-sm text-slate-300">No verified agency registration was found.</p>
        <Link to={ROUTES.APPLY} className="font-semibold text-[#6DF8FB] hover:underline">
          Register your agency
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-center">
      <header className="flex flex-col items-center">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div className="mt-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 shadow-[0_0_30px_rgba(52,211,153,0.12)]">
          <Check className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-white sm:text-2xl">Application submitted</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
          {agencyName ? `${agencyName} is` : "Your agency application is"} waiting for admin review.
        </p>
      </header>

      <div className="rounded-2xl border border-[#362168] bg-[#130538]/60 p-4 text-left">
        <div className="flex items-start gap-3">
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white">Email verified</p>
            <p className="mt-1 break-all text-xs text-slate-400">{email}</p>
          </div>
        </div>
        <div className="my-4 h-px bg-white/[0.06]" />
        <div className="flex items-start gap-3">
          <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6DF8FB]" />
          <p className="text-xs leading-relaxed text-slate-300">
            We&apos;ll email your dashboard password if the application is approved.
          </p>
        </div>
        <div className="my-4 h-px bg-white/[0.06]" />
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
          <p className="text-xs leading-relaxed text-slate-300">
            You can sign in after approval using the password sent to this email.
          </p>
        </div>
      </div>

      <Link
        to={ROUTES.LOGIN}
        className="inline-flex w-full items-center justify-center rounded-xl bg-[#6DF8FB] px-6 py-3 text-sm font-bold text-[#130538] transition hover:bg-[#86fbfe]"
      >
        Back to sign in
      </Link>
    </div>
  );
};

export default AgencyRegistrationSuccessPage;
