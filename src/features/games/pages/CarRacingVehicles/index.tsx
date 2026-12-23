import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useDeleteAdminCarRacingVehicleImageMutation,
  useGetAdminGameConfigQuery,
  useUpdateAdminCarRacingVehicleMutation,
  useUploadAdminCarRacingVehicleImageMutation,
} from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import { getImageUrl } from "@/lib/getImageUrl";
import { APP_CONFIG } from "@/config/app.config";
import type { GameAdminOption } from "@/features/games/game.types";
import { previewCarGameRtp } from "@/features/games/admin/carRacingMath";
import { GameError, GamePageTitle, responseError } from "@/features/games/admin/shared";

const fieldClass =
  "w-full rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/70 disabled:opacity-50";

function vehicleImage(option: GameAdminOption) {
  const path = option.imageUrl || option.image;
  if (!path) return "";
  const resolved = getImageUrl(path);
  if (resolved.startsWith("http") || resolved.startsWith("data:") || resolved.startsWith("blob:")) return resolved;
  if (resolved.startsWith("/")) return `${new URL(APP_CONFIG.apiUrl).origin}${resolved}`;
  return resolved;
}

export const CarRacingVehiclesPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("games:manage");
  const { data, isLoading, error, refetch } = useGetAdminGameConfigQuery({ gameType: "CAR_RACING" });
  const [updateVehicle, { isLoading: isSaving }] = useUpdateAdminCarRacingVehicleMutation();
  const [uploadImage, { isLoading: isUploading }] = useUploadAdminCarRacingVehicleImageMutation();
  const [deleteImage, { isLoading: isDeleting }] = useDeleteAdminCarRacingVehicleImageMutation();
  const [editing, setEditing] = useState<GameAdminOption | null>(null);
  const config = data?.data;
  const rtp = useMemo(
    () =>
      config
        ? previewCarGameRtp(config.options, config.rotationEnabled !== false, config.fixedLineup)
        : { lineups: [], rtpPercent: 0 },
    [config],
  );
  const chanceByKey = useMemo(() => {
    const map = new Map<string, number>();
    for (const lineup of config?.lineups ?? rtp.lineups) {
      for (const row of lineup.rtp) {
        map.set(row.key, Math.max(map.get(row.key) ?? 0, row.rtpPercent / Math.max(config?.options.find((item) => item.key === row.key)?.multiplier ?? 1, 0.01)));
      }
    }
    return map;
  }, [config, rtp.lineups]);

  if (isLoading) return <PageLoader />;
  if (error) return <GameError error={error} onRetry={() => void refetch()} />;
  if (!config) return <EmptyState title="Car Racing config missing" description="The server returned no vehicle catalog." />;

  const saveVehicle = async (patch: Partial<GameAdminOption>) => {
    if (!editing) return;
    try {
      await updateVehicle({
        key: editing.key,
        patch: {
          ...(patch.name !== undefined ? { name: patch.name } : {}),
          ...(patch.subtitle !== undefined ? { subtitle: patch.subtitle } : {}),
          ...(patch.color !== undefined ? { color: patch.color } : {}),
          ...(patch.multiplier !== undefined ? { multiplier: patch.multiplier } : {}),
          ...(patch.weight !== undefined ? { weight: patch.weight } : {}),
          ...(patch.enabled !== undefined ? { enabled: patch.enabled } : {}),
          ...(patch.sortOrder !== undefined ? { sortOrder: patch.sortOrder } : {}),
        },
      }).unwrap();
      toast.success("Vehicle saved. Changes apply from the next race.");
      setEditing(null);
      void refetch();
    } catch (requestError) {
      toast.error(responseError(requestError).message);
    }
  };

  return (
    <div className="space-y-6">
      <GamePageTitle
        title="Car Racing · Vehicles"
        description="The catalog is fixed at 8 vehicles. At least 4 must stay enabled. Changes apply from the next race."
        gameType="CAR_RACING"
      />

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <p className="text-xs text-slate-400">Game RTP (highest lineup)</p>
        <p className={`mt-1 text-3xl font-black ${(config.rtpPercent ?? rtp.rtpPercent) > 100 ? "text-rose-300" : "text-[#6DF8FB]"}`}>
          {(config.rtpPercent ?? rtp.rtpPercent).toFixed(2)}%
        </p>
      </section>

      <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead className="bg-[#2A1A50]/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                {["Picture", "Name / subtitle", "Multiplier", "Weight", "Chance", "On/Off", "Order", ""].map((label) => (
                  <th key={label} className="px-4 py-3">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#362168]/50">
              {config.options
                .slice()
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((option) => {
                  const image = vehicleImage(option);
                  return (
                    <tr key={option.key} className="text-slate-200">
                      <td className="px-4 py-3">
                        {image ? (
                          <img src={image} alt={option.name} className="h-10 w-16 object-contain" />
                        ) : (
                          <span className="text-[10px] text-slate-500">Default (app)</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-white">{option.name}</p>
                        <p className="text-[10px] text-slate-500">{option.subtitle || option.key}</p>
                      </td>
                      <td className="px-4 py-3">{option.multiplier.toFixed(2)}x</td>
                      <td className="px-4 py-3">{option.weight}</td>
                      <td className="px-4 py-3">{(chanceByKey.get(option.key) ?? 0).toFixed(1)}%</td>
                      <td className="px-4 py-3">{option.enabled ? "On" : "Off"}</td>
                      <td className="px-4 py-3">{option.sortOrder}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => setEditing({ ...option })}
                          className="rounded-lg border border-[#362168] px-2.5 py-1.5 font-bold text-[#6DF8FB] disabled:opacity-40"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-4">
          <form
            className="w-full max-w-lg space-y-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-5"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void saveVehicle({
                name: String(form.get("name") ?? ""),
                subtitle: String(form.get("subtitle") ?? ""),
                color: String(form.get("color") ?? ""),
                multiplier: Number(form.get("multiplier")),
                weight: Number(form.get("weight")),
                enabled: form.get("enabled") === "on",
                sortOrder: Number(form.get("sortOrder")),
              });
            }}
          >
            <h2 className="text-sm font-bold text-white">Edit {editing.key}</h2>
            <p className="text-[11px] text-slate-500">key, hugId and bodyType cannot be changed.</p>
            <label className="block text-xs text-slate-300">Name<input name="name" defaultValue={editing.name} maxLength={40} className={`${fieldClass} mt-1`} /></label>
            <label className="block text-xs text-slate-300">Subtitle<input name="subtitle" defaultValue={editing.subtitle ?? ""} maxLength={60} className={`${fieldClass} mt-1`} /></label>
            <label className="block text-xs text-slate-300">Color<input name="color" type="color" defaultValue={editing.color || "#6DF8FB"} className="mt-1 h-10 w-16 rounded-lg border border-[#362168] bg-[#130538]" /></label>
            <label className="block text-xs text-slate-300">Multiplier<input name="multiplier" type="number" step="0.01" min="1.01" defaultValue={editing.multiplier} className={`${fieldClass} mt-1`} /></label>
            <label className="block text-xs text-slate-300">Weight<input name="weight" type="number" min="1" defaultValue={editing.weight} className={`${fieldClass} mt-1`} /></label>
            <label className="block text-xs text-slate-300">Order<input name="sortOrder" type="number" min="0" defaultValue={editing.sortOrder} className={`${fieldClass} mt-1`} /></label>
            <label className="flex items-center gap-2 text-xs text-slate-300"><input name="enabled" type="checkbox" defaultChecked={editing.enabled} /> Enabled</label>
            <label className="block text-xs text-slate-300">
              Picture (png / webp / jpg, max 2 MB)
              <input
                type="file"
                accept="image/png,image/webp,image/jpeg"
                disabled={!canEdit || isUploading}
                className="mt-1 block w-full text-xs"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) {
                    toast.error("Image must be 2 MB or smaller.");
                    return;
                  }
                  void uploadImage({ key: editing.key, file })
                    .unwrap()
                    .then(() => {
                      toast.success("Picture uploaded. Changes apply from the next race.");
                      void refetch();
                    })
                    .catch((requestError) => toast.error(responseError(requestError).message));
                }}
              />
            </label>
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="submit" disabled={!canEdit || isSaving} className="rounded-xl bg-[#6DF8FB] px-4 py-2 text-xs font-extrabold text-[#130538] disabled:opacity-40">Save</button>
              <button
                type="button"
                disabled={!canEdit || isDeleting}
                onClick={() => {
                  void deleteImage({ key: editing.key })
                    .unwrap()
                    .then(() => {
                      toast.success("Picture removed. The app will use bundled art.");
                      void refetch();
                    })
                    .catch((requestError) => toast.error(responseError(requestError).message));
                }}
                className="rounded-xl border border-[#362168] px-4 py-2 text-xs font-bold text-slate-200"
              >
                Remove picture
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-[#362168] px-4 py-2 text-xs font-bold text-slate-300">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CarRacingVehiclesPage;
