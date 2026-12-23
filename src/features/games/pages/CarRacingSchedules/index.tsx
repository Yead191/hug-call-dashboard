import React, { useState } from "react";
import { toast } from "sonner";
import {
  useCreateAdminCarRacingScheduleMutation,
  useDeleteAdminCarRacingScheduleMutation,
  useGetAdminCarRacingSchedulesQuery,
  useUpdateAdminCarRacingScheduleMutation,
} from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import type { CarRacingSchedule, CircuitMode } from "@/features/games/game.types";
import { GameError, GamePageTitle, responseError } from "@/features/games/admin/shared";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fieldClass =
  "w-full rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/70";

const emptyDraft = {
  circuitMode: "NIGHT" as CircuitMode,
  startTime: "18:00",
  endTime: "06:00",
  daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
  timezone: "Asia/Dhaka",
  enabled: true,
};

export const CarRacingSchedulesPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("games:manage");
  const { data, isLoading, error, refetch } = useGetAdminCarRacingSchedulesQuery();
  const [createSchedule, { isLoading: isCreating }] = useCreateAdminCarRacingScheduleMutation();
  const [updateSchedule] = useUpdateAdminCarRacingScheduleMutation();
  const [deleteSchedule] = useDeleteAdminCarRacingScheduleMutation();
  const [draft, setDraft] = useState(emptyDraft);
  const list = data?.data;

  const saveNew = async () => {
    try {
      await createSchedule(draft).unwrap();
      toast.success("Schedule saved. Changes apply from the next race.");
      setDraft(emptyDraft);
      void refetch();
    } catch (requestError) {
      toast.error(responseError(requestError).message);
    }
  };

  const toggle = async (schedule: CarRacingSchedule) => {
    try {
      await updateSchedule({ scheduleId: schedule.scheduleId, patch: { enabled: !schedule.enabled } }).unwrap();
      toast.success("Schedule updated. Changes apply from the next race.");
      void refetch();
    } catch (requestError) {
      toast.error(responseError(requestError).message);
    }
  };

  const remove = async (scheduleId: string) => {
    try {
      await deleteSchedule(scheduleId).unwrap();
      toast.success("Schedule deleted.");
      void refetch();
    } catch (requestError) {
      toast.error(responseError(requestError).message);
    }
  };

  return (
    <div className="space-y-6">
      <GamePageTitle
        title="Car Racing · Schedules"
        description="Schedules run only when mode policy is SCHEDULE. Overnight windows use the start day. Changes apply from the next race."
        gameType="CAR_RACING"
      />

      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          {list && !list.active && (
            <p className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs text-amber-100">
              Schedules are off. Set mode policy to SCHEDULE to use them.
            </p>
          )}

          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
            <h2 className="font-bold text-white">Add schedule</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs text-slate-300">Mode
                <select value={draft.circuitMode} onChange={(event) => setDraft({ ...draft, circuitMode: event.target.value as CircuitMode })} className={`${fieldClass} mt-1`}>
                  <option value="DAY">DAY</option>
                  <option value="NIGHT">NIGHT</option>
                </select>
              </label>
              <label className="text-xs text-slate-300">Start<input type="time" value={draft.startTime} onChange={(event) => setDraft({ ...draft, startTime: event.target.value })} className={`${fieldClass} mt-1`} /></label>
              <label className="text-xs text-slate-300">End<input type="time" value={draft.endTime} onChange={(event) => setDraft({ ...draft, endTime: event.target.value })} className={`${fieldClass} mt-1`} /></label>
              <label className="text-xs text-slate-300">Timezone<input value={draft.timezone} onChange={(event) => setDraft({ ...draft, timezone: event.target.value })} className={`${fieldClass} mt-1`} /></label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {DAYS.map((label, index) => {
                const checked = draft.daysOfWeek.includes(index);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        daysOfWeek: checked ? draft.daysOfWeek.filter((day) => day !== index) : [...draft.daysOfWeek, index].sort(),
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${checked ? "border-[#6DF8FB]/40 text-[#6DF8FB]" : "border-[#362168] text-slate-400"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button type="button" disabled={!canEdit || isCreating} onClick={() => void saveNew()} className="mt-4 rounded-xl bg-[#6DF8FB] px-4 py-2 text-xs font-extrabold text-[#130538] disabled:opacity-40">
              Create schedule
            </button>
          </section>

          <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-[#2A1A50]/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>{["Mode", "Window", "Days", "Timezone", "On/Off", ""].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50">
                {(list?.schedules ?? []).map((schedule) => (
                  <tr key={schedule.scheduleId} className="text-slate-200">
                    <td className="px-4 py-3 font-bold text-white">{schedule.circuitMode}</td>
                    <td className="px-4 py-3">
                      {schedule.startTime} – {schedule.endTime}
                      {schedule.crossesMidnight ? " (next day)" : ""}
                    </td>
                    <td className="px-4 py-3">{(schedule.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6]).map((day) => DAYS[day]).join(", ")}</td>
                    <td className="px-4 py-3">{schedule.timezone}</td>
                    <td className="px-4 py-3">{schedule.enabled ? "On" : "Off"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button type="button" disabled={!canEdit} onClick={() => void toggle(schedule)} className="rounded-lg border border-[#362168] px-2 py-1 font-bold text-[#6DF8FB] disabled:opacity-40">
                          {schedule.enabled ? "Disable" : "Enable"}
                        </button>
                        <button type="button" disabled={!canEdit} onClick={() => void remove(schedule.scheduleId)} className="rounded-lg border border-rose-500/25 px-2 py-1 font-bold text-rose-300 disabled:opacity-40">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!list?.schedules.length && (
                  <tr><td colSpan={6} className="py-8"><EmptyState title="No schedules" description="Add a day or night window to use SCHEDULE policy." /></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default CarRacingSchedulesPage;
