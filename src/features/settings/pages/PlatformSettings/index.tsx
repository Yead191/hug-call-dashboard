import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Save, ShieldAlert, Sliders, Loader2 } from "lucide-react";
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  PlatformSettingsData,
} from "../../api/settingsApi";
import { PageHeader } from "@/components/common/PageHeader";

export const PlatformSettingsPage: React.FC = () => {
  const { data: response, isLoading } = useGetSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateSettingsMutation();

  const { register, handleSubmit, reset } = useForm<PlatformSettingsData>();

  useEffect(() => {
    if (response?.data) {
      reset(response.data);
    }
  }, [response, reset]);

  const onSubmit = async (data: PlatformSettingsData) => {
    try {
      await updateSettings(data).unwrap();
      toast.success("Platform settings successfully synchronized.");
    } catch {
      toast.error("Failed to update platform settings.");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Platform & Security Settings"
        description="Global system parameters, economic thresholds, automated moderation rules, and operational contact points."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Core Configuration Card */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-[#362168]">
            <Sliders className="w-5 h-5 text-[#6DF8FB]" />
            <h3 className="text-base font-bold text-white">General Parameters</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">
                Platform Name
              </label>
              <input
                type="text"
                {...register("platformName")}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">
                Operations Contact Email
              </label>
              <input
                type="email"
                {...register("contactEmail")}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">
                Minimum Withdrawal (Cents)
              </label>
              <input
                type="number"
                {...register("minimumWithdrawalMinor", { valueAsNumber: true })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">
                Base Platform Commission (%)
              </label>
              <input
                type="number"
                {...register("platformCommissionRate", { valueAsNumber: true })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>
          </div>
        </div>

        {/* Toggles & Safety Card */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-4 border-b border-[#362168]">
            <ShieldAlert className="w-5 h-5 text-[#A78BFA]" />
            <h3 className="text-base font-bold text-white">System Controls</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#130538] border border-[#362168]">
              <div>
                <span className="text-sm font-semibold text-white block">
                  AI Live Stream Auto-Moderation
                </span>
                <span className="text-xs text-slate-400">
                  Automatically flags inappropriate video frames and explicit audio
                </span>
              </div>
              <input
                type="checkbox"
                {...register("streamAutoModeration")}
                className="w-4 h-4 rounded bg-[#130538] border-[#362168] text-[#6DF8FB] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#130538] border border-[#362168]">
              <div>
                <span className="text-sm font-semibold text-white block">
                  Platform Registration Open
                </span>
                <span className="text-xs text-slate-400">
                  Allow new user account creation and mobile app onboardings
                </span>
              </div>
              <input
                type="checkbox"
                {...register("registrationEnabled")}
                className="w-4 h-4 rounded bg-[#130538] border-[#362168] text-[#6DF8FB] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <div>
                <span className="text-sm font-semibold text-rose-300 block">
                  Maintenance Mode Gate
                </span>
                <span className="text-xs text-slate-400">
                  Lock platform APIs for scheduled infrastructure updates
                </span>
              </div>
              <input
                type="checkbox"
                {...register("maintenanceMode")}
                className="w-4 h-4 rounded bg-[#130538] border-rose-500 text-rose-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving || isLoading}
          className="inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#0A0A1E] font-bold text-sm shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save System Configuration
        </button>
      </form>
    </div>
  );
};

export default PlatformSettingsPage;
