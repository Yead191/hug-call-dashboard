import { useEffect, useState } from "react";
import { LoaderCircle, RefreshCw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useGetGiftSettingsQuery,
  useUpdateGiftSettingsMutation,
} from "@/api/giftsApi";
import { formatDateTime } from "@/lib/date";

export function GiftCommissionSettings() {
  const query = useGetGiftSettingsQuery();
  const [updateSettings, updateState] = useUpdateGiftSettingsMutation();
  const [value, setValue] = useState("");

  useEffect(() => {
    if (query.currentData) {
      setValue(String(query.currentData.defaultAdminCommissionPercent));
    }
  }, [query.currentData]);

  const parsedValue = Number(value);
  const valid = value.trim() !== "" && Number.isInteger(parsedValue) && parsedValue >= 0 && parsedValue <= 100;
  const unchanged = parsedValue === query.currentData?.defaultAdminCommissionPercent;

  const save = async () => {
    if (!valid) return;
    try {
      await updateSettings({ defaultAdminCommissionPercent: parsedValue }).unwrap();
      toast.success("Default gift commission updated.");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Default gift commission</h2>
            <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-slate-400">
              Applies to gifts without an individual commission. Gift-level overrides remain unchanged.
            </p>
            {query.currentData?.updatedAt && (
              <p className="mt-1.5 text-[10px] text-slate-500">
                Updated {formatDateTime(query.currentData.updatedAt, "dd MMM yyyy, HH:mm")}
                {query.currentData.updatedBy?.name ? ` by ${query.currentData.updatedBy.name}` : ""}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-end gap-2">
          <label className="block space-y-1">
            <span className="text-[10px] font-semibold text-slate-400">Commission (%)</span>
            <span className="relative block">
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={value}
                disabled={!query.currentData}
                onChange={(event) => setValue(event.target.value)}
                className="h-10 w-28 rounded-xl border border-[#362168] bg-[#130538] px-3 pr-7 text-sm font-semibold text-white outline-none focus:border-[#6DF8FB]/60 disabled:opacity-50"
                aria-label="Default gift commission percentage"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">%</span>
            </span>
          </label>
          <button
            type="button"
            onClick={() => void save()}
            disabled={!valid || unchanged || updateState.isLoading || !query.currentData}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-3.5 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateState.isLoading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save
          </button>
        </div>
      </div>

      {query.isLoading && !query.currentData && (
        <p className="mt-3 inline-flex items-center gap-2 text-[11px] text-slate-400">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
          Loading commission settings…
        </p>
      )}
      {query.isError && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-[11px] text-rose-200">
          <span>
            {query.currentData ? "Could not refresh commission settings" : "Could not load commission settings"}:{" "}
            {normalizeApiError(query.error).message}
          </span>
          <button type="button" onClick={() => void query.refetch()} className="inline-flex items-center gap-1 font-semibold underline underline-offset-2">
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      )}
    </section>
  );
}
