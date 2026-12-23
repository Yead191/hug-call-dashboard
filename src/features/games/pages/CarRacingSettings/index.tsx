import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useGetAdminGameConfigQuery, useUpdateAdminGameConfigMutation } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import type { CarCircuitConfig, CircuitModePolicy, GameAdminConfig } from "@/features/games/game.types";
import { previewCarGameRtp } from "@/features/games/admin/carRacingMath";
import { GameError, GamePageTitle, responseError } from "@/features/games/admin/shared";
import { readDemoPlayerEnabled, writeDemoPlayerEnabled } from "@/features/games/hug-racing/demoPlayer";

const fieldClass =
  "w-full rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/70 disabled:opacity-50";

const TIMEZONES = ["Asia/Dhaka", "UTC", "Asia/Kolkata", "Asia/Dubai", "Europe/London", "America/New_York"];

function changedPatch(original: GameAdminConfig, draft: GameAdminConfig) {
  const patch: Record<string, unknown> = {};
  const fields = [
    "enabled",
    "minBet",
    "maxBet",
    "defaultBet",
    "maxBetPerRound",
    "bettingSeconds",
    "runningSeconds",
    "winResultSeconds",
    "loseResultSeconds",
    "allowedBets",
    "maxBetsPerRound",
    "rotationEnabled",
    "fixedLineup",
    "trackEnabled",
  ] as const;
  for (const field of fields) {
    if (JSON.stringify(original[field]) !== JSON.stringify(draft[field])) {
      patch[field] = draft[field];
    }
  }
  if (JSON.stringify(original.circuit) !== JSON.stringify(draft.circuit) && draft.circuit) {
    const circuit: Partial<CarCircuitConfig> = {};
    (["dayEnabled", "nightEnabled", "modePolicy", "timezone"] as const).forEach((key) => {
      if (original.circuit?.[key] !== draft.circuit?.[key]) {
        circuit[key] = draft.circuit?.[key] as never;
      }
    });
    if (Object.keys(circuit).length) patch.circuit = circuit;
  }
  return patch;
}

export const CarRacingSettingsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("games:manage");
  const { data, isLoading, error, refetch } = useGetAdminGameConfigQuery({ gameType: "CAR_RACING" });
  const [updateConfig, { isLoading: isSaving }] = useUpdateAdminGameConfigMutation();
  const config = data?.data;
  const [draft, setDraft] = useState<GameAdminConfig | null>(null);
  const current = draft ?? config ?? null;
  const [betInput, setBetInput] = useState("");
  const [serverError, setServerError] = useState<unknown>(null);
  const [demoPlayer, setDemoPlayer] = useState(false);

  useEffect(() => {
    setDemoPlayer(readDemoPlayerEnabled());
  }, []);

  const rtp = useMemo(() => {
    if (!current) return { lineups: [], rtpPercent: 0 };
    if (current.lineups?.length && !draft) {
      return { lineups: current.lineups, rtpPercent: current.rtpPercent ?? 0 };
    }
    return previewCarGameRtp(current.options, current.rotationEnabled !== false, current.fixedLineup);
  }, [current, draft]);

  if (isLoading) return <PageLoader />;
  if (error) return <GameError error={error} onRetry={() => void refetch()} />;
  if (!config || !current) return <EmptyState title="Car Racing config missing" description="The server returned no configuration." />;

  const enabledVehicles = current.options.filter((option) => option.enabled);
  const circuit = current.circuit ?? { dayEnabled: true, nightEnabled: true, modePolicy: "ALTERNATE" as CircuitModePolicy, timezone: "Asia/Dhaka" };

  const save = async () => {
    const patch = changedPatch(config, current);
    if (!Object.keys(patch).length) return;
    setServerError(null);
    try {
      await updateConfig({ gameType: "CAR_RACING", patch: patch as Partial<GameAdminConfig> }).unwrap();
      toast.success("Saved. Changes apply from the next race.");
      setDraft(null);
      void refetch();
    } catch (requestError) {
      setServerError(requestError);
      toast.error(responseError(requestError).message);
    }
  };

  const rtpError = serverError ? responseError(serverError) : null;
  const rtpLineups =
    serverError && typeof serverError === "object" && "data" in serverError
      ? ((serverError as { data?: { data?: { lineups?: typeof rtp.lineups } } }).data?.data?.lineups ?? [])
      : [];

  return (
    <div className="space-y-6">
      <GamePageTitle
        title="Car Racing · Settings"
        description="Changes apply from the next race. The race already running keeps its original settings."
        gameType="CAR_RACING"
        actions={
          <span className="rounded-xl border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs text-slate-300">
            Game RTP <strong className="text-[#6DF8FB]">{(current.rtpPercent ?? rtp.rtpPercent).toFixed(2)}%</strong>
          </span>
        }
      />

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-white">Game availability</h2>
            <p className="mt-1 text-xs text-slate-400">Off removes the game from the app list.</p>
          </div>
          <AvailabilitySwitch
            checked={current.enabled}
            disabled={!canEdit}
            label="Game availability"
            onToggle={() => setDraft({ ...current, enabled: !current.enabled })}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <h2 className="font-bold text-white">Bet limits</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Minimum bet" value={current.minBet} disabled={!canEdit} onChange={(value) => setDraft({ ...current, minBet: value })} />
          <NumberField label="Maximum bet" value={current.maxBet} disabled={!canEdit} onChange={(value) => setDraft({ ...current, maxBet: value })} />
          <NumberField label="Default bet" value={current.defaultBet} disabled={!canEdit} onChange={(value) => setDraft({ ...current, defaultBet: value })} />
          <NumberField label="Maximum per round" value={current.maxBetPerRound} disabled={!canEdit} onChange={(value) => setDraft({ ...current, maxBetPerRound: value })} />
          <NumberField label="Max bets per round" value={current.maxBetsPerRound ?? 4} disabled={!canEdit} onChange={(value) => setDraft({ ...current, maxBetsPerRound: value })} />
        </div>
        <p className="mt-4 text-xs font-semibold text-slate-300">Allowed bets</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(current.allowedBets ?? []).map((amount) => (
            <button
              key={amount}
              type="button"
              disabled={!canEdit}
              onClick={() => setDraft({ ...current, allowedBets: (current.allowedBets ?? []).filter((item) => item !== amount) })}
              className="rounded-full border border-[#6DF8FB]/30 px-3 py-1 text-xs font-bold text-[#6DF8FB]"
            >
              {amount} ×
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input value={betInput} onChange={(event) => setBetInput(event.target.value)} placeholder="Add amount" className={fieldClass} />
          <button
            type="button"
            disabled={!canEdit}
            onClick={() => {
              const amount = Number(betInput);
              if (!Number.isInteger(amount) || amount < 1) return;
              setDraft({ ...current, allowedBets: [...new Set([...(current.allowedBets ?? []), amount])].sort((a, b) => a - b) });
              setBetInput("");
            }}
            className="rounded-xl border border-[#362168] px-3 text-xs font-bold text-slate-200"
          >
            Add
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <h2 className="font-bold text-white">Round timings</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Betting seconds" value={current.bettingSeconds} disabled={!canEdit} onChange={(value) => setDraft({ ...current, bettingSeconds: value })} />
          <NumberField label="Running seconds" value={current.runningSeconds} disabled={!canEdit} onChange={(value) => setDraft({ ...current, runningSeconds: value })} />
          <NumberField label="Win result seconds" value={current.winResultSeconds ?? current.resultSeconds} disabled={!canEdit} onChange={(value) => setDraft({ ...current, winResultSeconds: value })} />
          <NumberField label="Lose result seconds" value={current.loseResultSeconds ?? current.resultSeconds} disabled={!canEdit} onChange={(value) => setDraft({ ...current, loseResultSeconds: value })} />
        </div>
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-bold text-white">Demo Player</h2>
            <p className="mt-1 text-xs text-slate-400">
              On shows a demo playing count from 179 to 30. Off shows the live server count.
            </p>
          </div>
          <AvailabilitySwitch
            checked={demoPlayer}
            disabled={!canEdit}
            label="Demo Player"
            onToggle={() => {
              const next = !demoPlayer;
              setDemoPlayer(next);
              writeDemoPlayerEnabled(next);
            }}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <h2 className="font-bold text-white">Race setup</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Toggle label="Track / 3D" checked={current.trackEnabled !== false} disabled={!canEdit} onChange={(value) => setDraft({ ...current, trackEnabled: value })} />
          <Toggle label="Rotate vehicles" checked={current.rotationEnabled !== false} disabled={!canEdit} onChange={(value) => setDraft({ ...current, rotationEnabled: value })} />
        </div>
        {current.rotationEnabled === false && (
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <label key={index} className="text-xs text-slate-300">
                Lineup {index + 1}
                <select
                  value={current.fixedLineup?.[index] ?? ""}
                  disabled={!canEdit}
                  onChange={(event) => {
                    const next = [...(current.fixedLineup ?? ["", "", "", ""])];
                    next[index] = event.target.value;
                    setDraft({ ...current, fixedLineup: next });
                  }}
                  className={`${fieldClass} mt-1`}
                >
                  <option value="">Select</option>
                  {enabledVehicles.map((option) => (
                    <option key={option.key} value={option.key}>{option.name}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <h2 className="font-bold text-white">Day / night circuit</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Toggle label="Day enabled" checked={circuit.dayEnabled} disabled={!canEdit} onChange={(value) => setDraft({ ...current, circuit: { ...circuit, dayEnabled: value } })} />
          <Toggle label="Night enabled" checked={circuit.nightEnabled} disabled={!canEdit} onChange={(value) => setDraft({ ...current, circuit: { ...circuit, nightEnabled: value } })} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {(["ALTERNATE", "DAY_ONLY", "NIGHT_ONLY", "SCHEDULE"] as CircuitModePolicy[]).map((policy) => (
            <label key={policy} className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="radio"
                name="modePolicy"
                checked={circuit.modePolicy === policy}
                disabled={!canEdit}
                onChange={() => setDraft({ ...current, circuit: { ...circuit, modePolicy: policy } })}
              />
              {policy}
            </label>
          ))}
        </div>
        <label className="mt-4 block text-xs text-slate-300">
          Timezone
          <select
            value={circuit.timezone}
            disabled={!canEdit}
            onChange={(event) => setDraft({ ...current, circuit: { ...circuit, timezone: event.target.value } })}
            className={`${fieldClass} mt-1`}
          >
            {[circuit.timezone, ...TIMEZONES.filter((item) => item !== circuit.timezone)].map((zone) => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
        <h2 className="font-bold text-white">Lineup return (RTP)</h2>
        <p className="mt-1 text-xs text-slate-400">Each race uses 4 vehicles. Game RTP is the highest lineup and must stay at or below 100%.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-slate-500">
              <tr><th className="py-2">Lineup</th><th>Max RTP</th></tr>
            </thead>
            <tbody>
              {rtp.lineups.map((lineup) => (
                <tr key={lineup.lineup.join("-")} className="border-t border-[#362168]/50 text-slate-200">
                  <td className="py-2">{lineup.lineup.join(" · ")}</td>
                  <td className={lineup.maxRtpPercent > 100 ? "text-rose-300" : "text-emerald-300"}>{lineup.maxRtpPercent.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {rtpError && (
        <section className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-200">
          <p>{rtpError.message}</p>
          {rtpLineups.map((lineup) => (
            <p key={lineup.lineup.join("-")} className="mt-2">
              {lineup.lineup.join(" · ")} · {lineup.maxRtpPercent.toFixed(2)}%
              {lineup.rtp?.length ? ` · ${lineup.rtp.map((row) => `${row.key} ${row.rtpPercent.toFixed(1)}%`).join(", ")}` : ""}
            </p>
          ))}
        </section>
      )}

      <button
        type="button"
        disabled={!canEdit || isSaving || !draft}
        onClick={() => void save()}
        className="rounded-xl bg-[#6DF8FB] px-5 py-3 text-sm font-extrabold text-[#130538] disabled:opacity-40"
      >
        Save configuration
      </button>
    </div>
  );
};

function NumberField({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (value: number) => void }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-300">{label}</span>
      <input type="number" value={Number.isFinite(value) ? value : ""} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} className={fieldClass} />
    </label>
  );
}

function AvailabilitySwitch({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative h-8 w-14 shrink-0 rounded-full border ${checked ? "border-emerald-400/40 bg-emerald-500/25" : "border-slate-600 bg-slate-800"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full ${checked ? "left-7 bg-emerald-400" : "left-1 bg-slate-400"}`} />
    </button>
  );
}

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-[#362168] bg-[#130538]/70 px-3 py-2 text-xs text-slate-200">
      {label}
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

export default CarRacingSettingsPage;
