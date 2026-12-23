import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  useGetAdminGameConfigQuery,
  useUpdateAdminGameConfigMutation,
} from "@/api/gamesApi";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import type { GameAdminConfig, GameAdminOption } from "@/features/games/game.types";
import { GameError, GamePageTitle, dateTime, responseError, rtpErrorKeys } from "@/features/games/admin/shared";
import { previewGameRtp } from "@/features/games/admin/gameConfigMath";
import { CarRacingSettingsPage } from "@/features/games/pages/CarRacingSettings";
import { readDemoPlayerEnabled, writeDemoPlayerEnabled } from "@/features/games/lucky-wheel/demoPlayer";

type SettingsDraft = GameAdminConfig;
type ValidationErrors = Record<string, string>;

const fieldClass =
  "w-full rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#6DF8FB]/70 disabled:cursor-not-allowed disabled:opacity-50";

function validate(draft: SettingsDraft): ValidationErrors {
  const errors: ValidationErrors = {};
  const wheel = draft.mode === "WHEEL";
  const optionLimit = draft.gameType === "CAR_RACING" ? 8 : draft.gameType === "LUCKY_WHEEL" ? 16 : 40;
  const minimumMultiplier = wheel ? 0 : 1.01;
  const positiveIntegers = ["minBet", "maxBet", "defaultBet", "betStep", "maxBetPerRound"] as const;
  for (const field of positiveIntegers) {
    if (!Number.isInteger(draft[field]) || draft[field] < 1) {
      errors[field] = "Enter a whole number greater than 0.";
    }
  }
  if (draft.minBet > draft.defaultBet || draft.defaultBet > draft.maxBet || draft.maxBet > draft.maxBetPerRound) {
    errors.betLimits = "Set limits so min ≤ default ≤ max ≤ max per round.";
  }
  if (draft.bettingSeconds < 5 || draft.bettingSeconds > 60) errors.bettingSeconds = "Use 5–60 seconds.";
  if (draft.runningSeconds < 3 || draft.runningSeconds > 30) errors.runningSeconds = "Use 3–30 seconds.";
  if (draft.resultSeconds < 2 || draft.resultSeconds > 15) errors.resultSeconds = "Use 2–15 seconds.";
  if (draft.options.length < 2 || draft.options.length > optionLimit) {
    errors.options = `Configure between 2 and ${optionLimit} options.`;
  }
  if (draft.options.filter((option) => option.enabled).length < 2) {
    errors.options = "At least two options must be enabled.";
  }

  const seen = new Set<string>();
  const rtpPreview = previewGameRtp(draft.options, draft.mode);
  draft.options.forEach((option, index) => {
    const prefix = `options.${index}`;
    if (!/^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/.test(option.key) || option.key.length < 2 || option.key.length > 32) {
      errors[`${prefix}.key`] = "Use 2–32 uppercase letters, numbers or underscore-separated words.";
    }
    if (seen.has(option.key)) errors[`${prefix}.key`] = "Option keys must be unique.";
    seen.add(option.key);
    if (!option.name.trim() || option.name.length > 40) errors[`${prefix}.name`] = "Name is required (max 40 characters).";
    if (!Number.isFinite(option.multiplier) || option.multiplier < minimumMultiplier || option.multiplier > 1000) {
      errors[`${prefix}.multiplier`] = `Multiplier must be from ${minimumMultiplier} to 1000.`;
    } else if (Math.abs(option.multiplier * 100 - Math.round(option.multiplier * 100)) > 1e-8) {
      errors[`${prefix}.multiplier`] = "Use at most 2 decimal places.";
    }
    if (!Number.isInteger(option.weight) || option.weight < 1 || option.weight > 1_000_000) {
      errors[`${prefix}.weight`] = "Weight must be a whole number from 1 to 1,000,000.";
    }
    if (option.color && !/^#[0-9A-Fa-f]{6}$/.test(option.color)) {
      errors[`${prefix}.color`] = "Use a #RRGGBB color.";
    }
    if (option.image) {
      try {
        const imageUrl = new URL(option.image, window.location.origin);
        if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
          errors[`${prefix}.image`] = "Use an HTTP(S) URL or a relative path.";
        }
      } catch {
        errors[`${prefix}.image`] = "Enter a valid image URL or path.";
      }
    }
  });
  if (rtpPreview.enabledWeight <= 0) errors.options = "Enabled options need a positive total weight.";
  if (wheel && rtpPreview.gameRtp > 100) errors.wheelRtp = "The wheel's total RTP must be 100% or lower.";
  return errors;
}

function getRtpErrorKeys(error: unknown) {
  const keys = rtpErrorKeys(error);
  if (keys.length) return keys;
  if (!error || typeof error !== "object" || !("data" in error)) return [];
  const body = error.data;
  if (!body || typeof body !== "object" || !("data" in body)) return [];
  const nested = (body as { data?: unknown }).data;
  return nested && typeof nested === "object" && "options" in nested && Array.isArray(nested.options)
    ? nested.options.flatMap((item) =>
        item && typeof item === "object" && "key" in item && typeof item.key === "string" ? [item.key] : []
      )
    : [];
}

function changedFields(original: SettingsDraft, draft: SettingsDraft): Partial<SettingsDraft> {
  const patch: Partial<SettingsDraft> = {};
  for (const field of [
    "enabled",
    "minBet",
    "maxBet",
    "defaultBet",
    "betStep",
    "maxBetPerRound",
    "bettingSeconds",
    "runningSeconds",
    "resultSeconds",
  ] as const) {
    if (original[field] !== draft[field]) {
      Object.assign(patch, { [field]: draft[field] });
    }
  }
  if (JSON.stringify(original.options) !== JSON.stringify(draft.options)) {
    patch.options = draft.options.map(
      ({ key, name, color, image, multiplier, weight, enabled, sortOrder }) => ({
        key,
        name,
        ...(color ? { color } : {}),
        ...(image ? { image } : {}),
        multiplier,
        weight,
        enabled,
        sortOrder,
      })
    );
  }
  return patch;
}

export const GameSettingsPage: React.FC = () => {
  const { gameType } = useParams<{ gameType: string }>();
  if (gameType === "CAR_RACING") return <CarRacingSettingsPage />;
  return <GenericGameSettingsPage />;
};

const GenericGameSettingsPage: React.FC = () => {
  const { gameType } = useParams<{ gameType: string }>();
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("games:manage");
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useGetAdminGameConfigQuery({ gameType: gameType ?? "" }, { skip: !gameType });
  const [updateConfig, { isLoading: isSaving }] = useUpdateAdminGameConfigMutation();
  const [confirm, setConfirm] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [updateError, setUpdateError] = useState<unknown>(null);

  if (!gameType) return <EmptyState title="Missing game type" description="Choose a game from the games list." />;
  if (isLoading) return <PageLoader />;
  if (error) return <GameError error={error} onRetry={() => void refetch()} />;
  const config = response?.data;
  if (!config) return <EmptyState title="Game configuration not found" description={`No configuration exists for ${gameType}.`} />;

  const applyPatch = async (patch: Partial<GameAdminConfig>) => {
    setUpdateError(null);
    try {
      await updateConfig({ gameType, patch }).unwrap();
      setConfirm(null);
      toast.success("Saved. Applies from the next round.");
      void refetch();
    } catch (requestError) {
      setUpdateError(requestError);
      const info = responseError(requestError);
      if (info.errorType === "GAME_RTP_TOO_HIGH") {
        const keys = getRtpErrorKeys(requestError);
        toast.error(keys.length ? `RTP exceeds 100% for: ${keys.join(", ")}` : info.message);
      } else {
        toast.error(info.message);
      }
    }
  };

  return (
    <SettingsEditor
      key={`${config.gameType}-${config.version ?? config.updatedAt ?? "current"}`}
      config={config}
      canEdit={canEdit}
      isSaving={isSaving}
      serverError={updateError}
      onSave={(draft) => {
        const patch = changedFields(config, draft);
        if (!Object.keys(patch).length) return;
        const changeList = Object.entries(patch)
          .filter(([key]) => key !== "options")
          .map(([key, value]) => `${key}: ${String(config[key as keyof GameAdminConfig])} → ${String(value)}`);
        if (patch.options) {
          const optionChanges = draft.options.flatMap((option) => {
            const before = config.options.find((item) => item.key === option.key);
            if (!before) {
              return [`+ ${option.key || "(new)"}: ${option.name}, ${option.multiplier}×, weight ${option.weight}, ${option.enabled ? "enabled" : "disabled"}`];
            }
            const same = ["name", "color", "image", "multiplier", "weight", "enabled", "sortOrder"]
              .every((field) => before[field as keyof GameAdminOption] === option[field as keyof GameAdminOption]);
            return same
              ? []
              : [`~ ${option.key}: ${before.name} (${before.multiplier}×, weight ${before.weight}, ${before.enabled ? "enabled" : "disabled"}) → ${option.name} (${option.multiplier}×, weight ${option.weight}, ${option.enabled ? "enabled" : "disabled"})`];
          });
          for (const removed of config.options.filter((option) => !draft.options.some((item) => item.key === option.key))) {
            optionChanges.push(`− ${removed.key}: removed`);
          }
          changeList.push(`Option changes:\n${optionChanges.join("\n")}`);
        }
        setConfirm({
          title: "Review game configuration",
          description: `These changes take effect from the next round.\n\n${changeList.join("\n")}`,
          onConfirm: () => applyPatch(patch),
        });
      }}
      onToggle={(enabled) => {
        setConfirm({
          title: enabled ? "Enable game?" : "Turn game off?",
          description: enabled
            ? "Players will be able to place bets once the game becomes active."
            : "New bets stop now. The current round still finishes and pays out.",
          onConfirm: () => applyPatch({ enabled }),
        });
      }}
      onConfirmClose={() => setConfirm(null)}
      confirm={confirm}
    />
  );
};

function SettingsEditor({
  config,
  canEdit,
  isSaving,
  serverError,
  onSave,
  onToggle,
  confirm,
  onConfirmClose,
}: {
  config: GameAdminConfig;
  canEdit: boolean;
  isSaving: boolean;
  serverError: unknown;
  onSave: (draft: SettingsDraft) => void;
  onToggle: (enabled: boolean) => void;
  confirm: { title: string; description: string; onConfirm: () => Promise<void> } | null;
  onConfirmClose: () => void;
}) {
  const [draft, setDraft] = useState<SettingsDraft>(() => ({
    ...config,
    options: config.options.map((option) => ({ ...option })),
  }));
  const rtpKeys = serverError ? getRtpErrorKeys(serverError) : [];
  const validation = useMemo(() => validate(draft), [draft]);
  const wheel = config.mode === "WHEEL";
  const rtpPreview = previewGameRtp(draft.options, config.mode);
  const gameRtp = rtpPreview.gameRtp;
  const hasHighRtp = rtpPreview.tooHigh.size > 0;
  const dirty = JSON.stringify(changedFields(config, draft)) !== "{}";
  const canSave = canEdit && dirty && !Object.keys(validation).length && !hasHighRtp && !isSaving;
  const normalizedError = serverError ? responseError(serverError) : null;
  const [demoPlayer, setDemoPlayer] = useState(false);

  useEffect(() => {
    if (config.gameType === "LUCKY_WHEEL") setDemoPlayer(readDemoPlayerEnabled());
  }, [config.gameType]);

  const setField = <K extends keyof SettingsDraft>(key: K, value: SettingsDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const updateOption = (index: number, patch: Partial<GameAdminOption>) => {
    setDraft((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) =>
        optionIndex === index ? { ...option, ...patch } : option
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <GamePageTitle
        title={`${config.name || config.gameType.replaceAll("_", " ")} · Settings`}
        description="Manage the limits, schedule and option payouts. Configuration changes apply from the next round."
        gameType={config.gameType}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs text-slate-300">Mode <strong className="text-[#6DF8FB]">{config.mode}</strong></span>
            <span className="rounded-xl border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs text-slate-300">Config RTP <strong className="text-[#6DF8FB]">{typeof config.rtpPercent === "number" ? `${config.rtpPercent.toFixed(2)}%` : "—"}</strong></span>
            <span className="rounded-xl border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs text-slate-300">Version <strong className="text-[#6DF8FB]">{config.version ? `v${config.version}` : "—"}</strong></span>
          </div>
        }
      />

      {!canEdit && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-amber-100">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>Read-only access. Only Super Admin can change game settings because these controls affect coin payouts.</p>
        </div>
      )}

      {normalizedError && (
        <div role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs text-rose-200">
          {normalizedError.message}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-white">Game availability</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {draft.enabled ? "Players can join and place bets." : "The game is currently unavailable to players."}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.enabled}
                disabled={!canEdit || isSaving}
                onClick={() => onToggle(!draft.enabled)}
                className={`relative h-8 w-14 rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  draft.enabled ? "border-emerald-400/40 bg-emerald-500/25" : "border-slate-600 bg-slate-800"
                }`}
              >
                <span className={`absolute top-1 h-5 w-5 rounded-full transition-all ${draft.enabled ? "left-7 bg-emerald-400" : "left-1 bg-slate-400"}`} />
              </button>
            </div>
          </section>

          {config.gameType === "LUCKY_WHEEL" ? (
            <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-bold text-white">Demo Player</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    On shows a demo playing count from 179 to 30. Off shows the live server count.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={demoPlayer}
                  aria-label="Demo Player"
                  disabled={!canEdit}
                  onClick={() => {
                    const next = !demoPlayer;
                    setDemoPlayer(next);
                    writeDemoPlayerEnabled(next);
                  }}
                  className={`relative h-8 w-14 shrink-0 rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    demoPlayer ? "border-emerald-400/40 bg-emerald-500/25" : "border-slate-600 bg-slate-800"
                  }`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full transition-all ${demoPlayer ? "left-7 bg-emerald-400" : "left-1 bg-slate-400"}`} />
                </button>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
            <h2 className="font-bold text-white">Bet limits</h2>
            <p className="mt-1 text-xs text-slate-400">Values are whole coins; no currency conversion is applied.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <NumberField label="Minimum bet" value={draft.minBet} disabled={!canEdit} error={validation.minBet ?? normalizedError?.fieldErrors.minBet?.[0]} onChange={(value) => setField("minBet", value)} />
              <NumberField label="Maximum bet" value={draft.maxBet} disabled={!canEdit} error={validation.maxBet ?? normalizedError?.fieldErrors.maxBet?.[0]} onChange={(value) => setField("maxBet", value)} />
              <NumberField label="Default bet" value={draft.defaultBet} disabled={!canEdit} error={validation.defaultBet ?? normalizedError?.fieldErrors.defaultBet?.[0]} onChange={(value) => setField("defaultBet", value)} />
              <NumberField label="Bet step" value={draft.betStep} disabled={!canEdit} error={validation.betStep ?? normalizedError?.fieldErrors.betStep?.[0]} onChange={(value) => setField("betStep", value)} />
              <NumberField label="Maximum per round" value={draft.maxBetPerRound} disabled={!canEdit} error={validation.maxBetPerRound ?? normalizedError?.fieldErrors.maxBetPerRound?.[0]} onChange={(value) => setField("maxBetPerRound", value)} />
            </div>
            {validation.betLimits && <p className="mt-3 text-xs text-rose-300">{validation.betLimits}</p>}
          </section>

          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
            <h2 className="font-bold text-white">Round timings</h2>
            <p className="mt-1 text-xs text-slate-400">Current rounds finish with the schedule they started with.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <NumberField label="Betting (5–60s)" value={draft.bettingSeconds} disabled={!canEdit} error={validation.bettingSeconds ?? normalizedError?.fieldErrors.bettingSeconds?.[0]} onChange={(value) => setField("bettingSeconds", value)} />
              <NumberField label="Animation (3–30s)" value={draft.runningSeconds} disabled={!canEdit} error={validation.runningSeconds ?? normalizedError?.fieldErrors.runningSeconds?.[0]} onChange={(value) => setField("runningSeconds", value)} />
              <NumberField label="Result (2–15s)" value={draft.resultSeconds} disabled={!canEdit} error={validation.resultSeconds ?? normalizedError?.fieldErrors.resultSeconds?.[0]} onChange={(value) => setField("resultSeconds", value)} />
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#362168] p-5">
              <div>
                <h2 className="font-bold text-white">{wheel ? "Wheel segments" : config.gameType === "LUCKY_28" ? "Number options" : "Game options"} & payout math</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {wheel ? "Wheel RTP is the sum of each enabled segment’s multiplier × chance." : "RTP = multiplier × chance; the highest enabled option sets game RTP."}
                  {` Game RTP ${gameRtp.toFixed(2)}%; house edge ${(100 - gameRtp).toFixed(2)}%.`}
                </p>
              </div>
              <button
                type="button"
                disabled={!canEdit || draft.options.length >= (config.gameType === "CAR_RACING" ? 8 : wheel ? 16 : 40)}
                onClick={() => setDraft((current) => ({
                  ...current,
                  options: [...current.options, {
                    key: "",
                    name: "",
                    color: "#6DF8FB",
                    multiplier: wheel ? 0 : 2,
                    weight: 1,
                    enabled: true,
                    sortOrder: current.options.length + 1,
                  }],
                }))}
                className="inline-flex items-center gap-2 rounded-lg border border-[#6DF8FB]/25 bg-[#6DF8FB]/10 px-3 py-2 text-xs font-bold text-[#6DF8FB] hover:bg-[#6DF8FB]/15 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" /> Add option
              </button>
            </div>
            {validation.options && <p className="mx-5 mt-3 rounded-lg bg-rose-500/5 px-3 py-2 text-xs text-rose-300">{validation.options}</p>}
            {validation.wheelRtp && <p className="mx-5 mt-3 rounded-lg bg-rose-500/5 px-3 py-2 text-xs text-rose-300">{validation.wheelRtp}</p>}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1240px] text-left text-xs">
                <thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>{[wheel ? "Segment" : config.gameType === "LUCKY_28" ? "Number" : "Option", "Name", "Color", "Image URL", "Multiplier", "Weight", "Chance", wheel ? "RTP share" : "RTP", ...(wheel ? [] : ["House edge"]), "Enabled", "Order", ""].map((label, index) => <th key={`${label}-${index}`} className="px-3 py-3">{label}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#362168]/60">
                  {draft.options.map((option, index) => {
                    const row = rtpPreview.rows.get(option.key) ?? { chance: 0, rtp: 0 };
                    const { chance, rtp } = row;
                    const original = config.options.some((item) => item.key === option.key);
                    const highlighted = rtpKeys.includes(option.key) || rtpPreview.tooHigh.has(option.key);
                    return (
                      <tr key={`${option.key}-${index}`} className={highlighted ? "bg-rose-500/5" : ""}>
                        <td className="px-3 py-3 align-top">
                          <input value={option.key} readOnly={original} disabled={!canEdit} maxLength={32} placeholder="NEW_OPTION" onChange={(event) => updateOption(index, { key: event.target.value })} className={`${fieldClass} min-w-32 font-mono text-[11px] read-only:text-slate-400`} />
                          <FieldError message={validation[`options.${index}.key`] ?? normalizedError?.fieldErrors[`options.${index}.key`]?.[0]} />
                        </td>
                        <td className="px-3 py-3 align-top">
                          <input value={option.name} disabled={!canEdit} maxLength={40} onChange={(event) => updateOption(index, { name: event.target.value })} className={`${fieldClass} min-w-32`} />
                          <FieldError message={validation[`options.${index}.name`] ?? normalizedError?.fieldErrors[`options.${index}.name`]?.[0]} />
                        </td>
                        <td className="px-3 py-3 align-top">
                          <input type="color" value={option.color || "#6DF8FB"} disabled={!canEdit} onChange={(event) => updateOption(index, { color: event.target.value })} className="h-10 w-14 cursor-pointer rounded-lg border border-[#362168] bg-[#130538] p-1 disabled:cursor-not-allowed" aria-label={`${option.name || "Option"} color`} />
                          <FieldError message={validation[`options.${index}.color`] ?? normalizedError?.fieldErrors[`options.${index}.color`]?.[0]} />
                        </td>
                        <td className="px-3 py-3 align-top">
                          <input type="text" value={option.image ?? ""} disabled={!canEdit} onChange={(event) => updateOption(index, { image: event.target.value })} placeholder="/assets/car.png" className={`${fieldClass} min-w-40`} />
                          <FieldError message={validation[`options.${index}.image`] ?? normalizedError?.fieldErrors[`options.${index}.image`]?.[0]} />
                        </td>
                        <td className="px-3 py-3 align-top">
                          <NumberInput value={option.multiplier} min={wheel ? 0 : 1.01} max={1000} step={0.01} disabled={!canEdit} onChange={(value) => updateOption(index, { multiplier: value })} className="w-24" />
                          <FieldError message={validation[`options.${index}.multiplier`] ?? normalizedError?.fieldErrors[`options.${index}.multiplier`]?.[0]} />
                        </td>
                        <td className="px-3 py-3 align-top">
                          <NumberInput value={option.weight} min={1} max={1_000_000} disabled={!canEdit} onChange={(value) => updateOption(index, { weight: value })} className="w-24" />
                          <FieldError message={validation[`options.${index}.weight`] ?? normalizedError?.fieldErrors[`options.${index}.weight`]?.[0]} />
                        </td>
                        <td className="px-3 py-3 font-mono text-slate-300">{chance.toFixed(2)}%</td>
                        <td className={`px-3 py-3 font-mono font-bold ${highlighted ? "text-rose-300" : rtp <= 97 ? "text-emerald-300" : "text-amber-300"}`}>{rtp.toFixed(2)}%</td>
                        {!wheel && <td className="px-3 py-3 font-mono text-slate-400">{(100 - rtp).toFixed(2)}%</td>}
                        <td className="px-3 py-3">
                          <input type="checkbox" checked={option.enabled} disabled={!canEdit} onChange={(event) => updateOption(index, { enabled: event.target.checked })} className="h-4 w-4 accent-[#6DF8FB]" aria-label={`Enable ${option.name}`} />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1">
                            <button type="button" disabled={!canEdit || index === 0} onClick={() => reorderOption(index, index - 1, setDraft)} className="rounded border border-[#362168] p-1 text-slate-300 hover:text-[#6DF8FB] disabled:opacity-30" aria-label="Move option up"><ArrowUp className="h-3.5 w-3.5" /></button>
                            <button type="button" disabled={!canEdit || index === draft.options.length - 1} onClick={() => reorderOption(index, index + 1, setDraft)} className="rounded border border-[#362168] p-1 text-slate-300 hover:text-[#6DF8FB] disabled:opacity-30" aria-label="Move option down"><ArrowDown className="h-3.5 w-3.5" /></button>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            disabled={!canEdit || original || draft.options.length <= 2}
                            onClick={() => setDraft((current) => ({ ...current, options: current.options.filter((_, optionIndex) => optionIndex !== index) }))}
                            title={original ? "Retire existing options by disabling them to preserve game history." : "Remove new option"}
                            className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                            aria-label="Remove option"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {hasHighRtp && <p className="border-t border-rose-500/20 bg-rose-500/5 px-5 py-3 text-xs font-semibold text-rose-300">{wheel ? "Total wheel RTP above 100% is not permitted." : "An option RTP above 100% is not permitted."} Correct the highlighted option(s) before saving.</p>}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#6DF8FB]" />
              <h2 className="font-bold text-white">Risk guardrails</h2>
            </div>
            <div className="mt-4 space-y-3 text-xs text-slate-300">
              <p className="rounded-xl border border-[#362168] bg-[#130538]/70 p-3">Changes take effect on the next round; an active round retains its original settings.</p>
              <p className="rounded-xl border border-[#362168] bg-[#130538]/70 p-3">Existing option keys cannot be renamed or deleted. Disable an option to retire it without breaking history.</p>
              <p className="rounded-xl border border-[#362168] bg-[#130538]/70 p-3">Each enabled option must keep RTP at or below 100%.</p>
            </div>
            <div className="mt-4 border-t border-[#362168] pt-4 text-[11px] text-slate-500">
              Last updated {dateTime(config.updatedAt)}
            </div>
          </section>

          {Boolean(serverError) && (
            <section className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
              <h3 className="text-xs font-bold text-rose-200">Server validation</h3>
              <p className="mt-1 text-xs text-rose-300">{responseError(serverError).message}</p>
              {responseError(serverError).errorType === "GAME_RTP_TOO_HIGH" && (
                <ul className="mt-2 list-inside list-disc text-xs text-rose-200">
                  {rtpKeys.map((key) => <li key={key}>{key}</li>)}
                </ul>
              )}
              {Object.entries(responseError(serverError).fieldErrors).map(([field, messages]) => (
                <p key={field} className="mt-1 text-[11px] text-rose-200">{field}: {messages.join(", ")}</p>
              ))}
            </section>
          )}

          <button
            type="button"
            disabled={!canSave}
            onClick={() => onSave(draft)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-3 text-sm font-extrabold text-[#130538] shadow-lg shadow-[#6DF8FB]/10 transition hover:bg-[#86fbfe] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSaving ? <span className="animate-spin">◌</span> : <Save className="h-4 w-4" />}
            Save configuration
          </button>
          {dirty && !canSave && canEdit && !isSaving && (
            <p className="text-center text-[11px] text-slate-500">Resolve validation errors and RTP warnings to continue.</p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirm)}
        onClose={onConfirmClose}
        onConfirm={() => confirm?.onConfirm()}
        title={confirm?.title ?? "Confirm changes"}
        description={confirm?.description ?? ""}
        confirmLabel={confirm?.title.includes("off") ? "Turn off game" : "Confirm & save"}
        isDestructive={Boolean(confirm?.title.includes("off"))}
        isLoading={isSaving}
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  disabled,
  error,
  onChange,
}: {
  label: string;
  value: number;
  disabled: boolean;
  error?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-300">{label}</span>
      <NumberInput value={value} disabled={disabled} onChange={onChange} className={fieldClass} />
      <FieldError message={error} />
    </label>
  );
}

function NumberInput({
  value,
  disabled,
  onChange,
  className,
  min,
  max,
  step,
}: {
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <input
      type="number"
      value={Number.isFinite(value) ? value : ""}
      min={min}
      max={max}
      step={step ?? 1}
      disabled={disabled}
      onChange={(event) => {
        onChange(event.target.value === "" ? Number.NaN : Number(event.target.value));
      }}
      className={`${fieldClass} ${className ?? ""}`}
    />
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <span className="block max-w-48 text-[10px] leading-snug text-rose-300">{message}</span> : null;
}

function reorderOption(
  from: number,
  to: number,
  setDraft: React.Dispatch<React.SetStateAction<SettingsDraft>>
) {
  setDraft((current) => {
    const options = [...current.options];
    const [option] = options.splice(from, 1);
    options.splice(to, 0, option);
    return { ...current, options: options.map((item, index) => ({ ...item, sortOrder: index + 1 })) };
  });
}

export default GameSettingsPage;
