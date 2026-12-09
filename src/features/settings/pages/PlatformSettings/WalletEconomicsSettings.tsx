import { useState } from "react";
import { LoaderCircle, RefreshCw, Save, Wallet } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useGetWalletSettingsQuery,
  useGetWithdrawalMinimumSettingsQuery,
  useUpdateWalletSettingsMutation,
  useUpdateWithdrawalMinimumSettingsMutation,
} from "@/api/walletApi";
import { formatDateTime } from "@/lib/date";

const fieldClass =
  "h-10 w-full rounded-xl border border-[#362168] bg-[#130538] px-3 text-sm text-white outline-none focus:border-[#6DF8FB]/60 disabled:opacity-50";

export function WalletEconomicsSettings() {
  const commissionQuery = useGetWalletSettingsQuery();
  const minimumQuery = useGetWithdrawalMinimumSettingsQuery();
  const [updateCommission, commissionState] = useUpdateWalletSettingsMutation();
  const [updateMinimum, minimumState] = useUpdateWithdrawalMinimumSettingsMutation();
  const [commissionDraft, setCommissionDraft] = useState<string | null>(null);
  const [minimumDraft, setMinimumDraft] = useState<string | null>(null);
  const commission =
    commissionDraft ??
    (commissionQuery.currentData ? String(commissionQuery.currentData.commissionPercent) : "");
  const minimum =
    minimumDraft ??
    (minimumQuery.currentData ? String(minimumQuery.currentData.minCoins) : "");

  const commissionValue = Number(commission);
  const minimumValue = Number(minimum);
  const commissionValid =
    commission.trim() !== "" &&
    Number.isInteger(commissionValue) &&
    commissionValue >= 0 &&
    commissionValue <= 100;
  const minimumValid =
    minimum.trim() !== "" && Number.isInteger(minimumValue) && minimumValue >= 1;
  const commissionUnchanged =
    commissionValue === commissionQuery.currentData?.commissionPercent;
  const minimumUnchanged = minimumValue === minimumQuery.currentData?.minCoins;

  const saveCommission = async () => {
    if (!commissionValid) return;
    try {
      await updateCommission({ commissionPercent: commissionValue }).unwrap();
      setCommissionDraft(null);
      toast.success("Wallet commission updated.");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const saveMinimum = async () => {
    if (!minimumValid) return;
    try {
      await updateMinimum({ minCoins: minimumValue }).unwrap();
      setMinimumDraft(null);
      toast.success("Minimum withdrawal updated.");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl sm:p-6">
      <div className="flex items-start gap-3 border-b border-[#362168] pb-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
          <Wallet className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-bold text-white">Wallet economics</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Commission changes apply to the next settled game round or party share. Withdrawals pay
            the full coin value.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SettingField
          title="Wallet commission"
          description="Used for party-room host shares and game wins."
          value={commission}
          suffix="%"
          min={0}
          max={100}
          valid={commissionValid}
          unchanged={commissionUnchanged}
          isLoading={commissionQuery.isLoading}
          isSaving={commissionState.isLoading}
          metadata={commissionQuery.currentData}
          error={commissionQuery.error}
          hasData={Boolean(commissionQuery.currentData)}
          onChange={setCommissionDraft}
          onSave={() => void saveCommission()}
          onRetry={() => {
            setCommissionDraft(null);
            void commissionQuery.refetch();
          }}
        />
        <SettingField
          title="Minimum withdrawal"
          description={`Minimum coins a user needs to request a payout${minimumValid ? ` · ${Math.floor(minimumValue / 100).toLocaleString("en-US")} taka` : ""}.`}
          value={minimum}
          suffix="coins"
          min={1}
          valid={minimumValid}
          unchanged={minimumUnchanged}
          isLoading={minimumQuery.isLoading}
          isSaving={minimumState.isLoading}
          metadata={minimumQuery.currentData}
          error={minimumQuery.error}
          hasData={Boolean(minimumQuery.currentData)}
          onChange={setMinimumDraft}
          onSave={() => void saveMinimum()}
          onRetry={() => {
            setMinimumDraft(null);
            void minimumQuery.refetch();
          }}
        />
      </div>
    </section>
  );
}

function SettingField({
  title,
  description,
  value,
  suffix,
  min,
  max,
  valid,
  unchanged,
  isLoading,
  isSaving,
  metadata,
  error,
  hasData,
  onChange,
  onSave,
  onRetry,
}: {
  title: string;
  description: string;
  value: string;
  suffix: string;
  min: number;
  max?: number;
  valid: boolean;
  unchanged: boolean;
  isLoading: boolean;
  isSaving: boolean;
  metadata?: { updatedAt?: string; updatedBy?: { name: string } | null };
  error?: unknown;
  hasData: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#362168] bg-[#130538]/55 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <label className="min-w-0 flex-1 space-y-1.5">
          <span className="text-xs font-semibold text-slate-200">{title}</span>
          <span className="relative block">
            <input
              type="number"
              min={min}
              max={max}
              step={1}
              value={value}
              disabled={!hasData || isLoading}
              onChange={(event) => onChange(event.target.value)}
              className={`${fieldClass} pr-14`}
              aria-label={title}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500">
              {suffix}
            </span>
          </span>
        </label>
        <button
          type="button"
          onClick={onSave}
          disabled={!valid || unchanged || isSaving || !hasData}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-3.5 text-xs font-bold text-[#130538] transition-colors hover:bg-[#6DF8FB]/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">{description}</p>
      {metadata?.updatedAt && (
        <p className="mt-1 text-[10px] text-slate-600">
          Updated {formatDateTime(metadata.updatedAt, "dd MMM yyyy, HH:mm")}
          {metadata.updatedBy?.name ? ` by ${metadata.updatedBy.name}` : ""}
        </p>
      )}
      {isLoading && !hasData && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-slate-500">
          <LoaderCircle className="h-3 w-3 animate-spin" />
          Loading settings…
        </p>
      )}
      {error != null && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-2.5 py-2 text-[10px] text-rose-200">
          <span>
            {hasData ? "Could not refresh" : "Could not load"} {title.toLowerCase()}:{" "}
            {normalizeApiError(error).message}
          </span>
          <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      )}
      {valid && !unchanged ? null : value && !valid ? (
        <p className="mt-1 text-[10px] text-rose-300">
          {max == null ? `Enter a whole number of at least ${min}.` : `Enter a whole number from ${min} to ${max}.`}
        </p>
      ) : null}
    </div>
  );
}
