import { Coins, Pencil, Trash2 } from "lucide-react";
import type { AdminTask } from "../types/task.types";
import { getTaskTypeLabel, getTaskUnitLabel } from "../utils";

interface TasksTableProps {
  tasks: AdminTask[];
  togglingId: string | null;
  onEdit: (task: AdminTask) => void;
  onDelete: (task: AdminTask) => void;
  onToggle: (task: AdminTask) => void;
}

const numberFormat = new Intl.NumberFormat("en-US");

export function TasksTable({ tasks, togglingId, onEdit, onDelete, onToggle }: TasksTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-4">Task</th>
              <th className="px-4 py-4">Type</th>
              <th className="px-4 py-4">Event</th>
              <th className="px-4 py-4 text-right">Target</th>
              <th className="px-4 py-4 text-right">Reward</th>
              <th className="px-4 py-4">Visibility</th>
              <th className="px-4 py-4 text-right">Order</th>
              <th className="px-4 py-4 text-right">Claims</th>
              <th className="px-4 py-4 text-right">Diamonds given</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/70">
            {tasks.map((task) => (
              <tr key={task._id} className="transition-colors hover:bg-white/[0.025]">
                <td className="max-w-[260px] px-5 py-4">
                  <p className="truncate text-sm font-semibold text-white" title={task.title}>{task.title}</p>
                  {task.description ? (
                    <p className="mt-1 truncate text-[11px] text-slate-500" title={task.description}>{task.description}</p>
                  ) : (
                    <p className="mt-1 font-mono text-[10px] text-slate-600">{task._id}</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${task.type === "DAILY" ? "border-sky-300/20 bg-sky-300/10 text-sky-200" : "border-violet-300/20 bg-violet-300/10 text-violet-200"}`}>
                    {getTaskTypeLabel(task.type)}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-slate-200">{task.eventLabel}</p>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">{task.event}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums text-slate-200">
                  {numberFormat.format(task.target)} <span className="text-slate-500">{getTaskUnitLabel(task.unit).toLowerCase()}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-right">
                  <span className="inline-flex items-center justify-end gap-1.5 font-semibold tabular-nums text-amber-200">
                    <Coins className="h-3.5 w-3.5" />
                    {numberFormat.format(task.rewardAmount)}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={task.isActive}
                    aria-label={`${task.isActive ? "Deactivate" : "Activate"} ${task.title}`}
                    disabled={Boolean(togglingId)}
                    onClick={() => onToggle(task)}
                    className="inline-flex items-center gap-2 rounded-lg py-1 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${task.isActive ? "bg-emerald-500" : "bg-slate-600"}`}>
                      <span className={`h-4 w-4 rounded-full bg-white transition-transform ${task.isActive ? "translate-x-4" : "translate-x-0"}`} />
                    </span>
                    <span className={`text-[11px] font-medium ${task.isActive ? "text-emerald-200" : "text-slate-400"}`}>
                      {togglingId === task._id ? "Saving…" : task.isActive ? "Active" : "Inactive"}
                    </span>
                  </button>
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-400">{task.order}</td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-300">{numberFormat.format(task.totalClaims)}</td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-300">{numberFormat.format(task.totalDiamondsGiven)}</td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      aria-label={`Edit ${task.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task)}
                      aria-label={`Delete ${task.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-300/15 bg-rose-300/[0.04] text-rose-200 transition-colors hover:border-rose-300/40 hover:bg-rose-300/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
