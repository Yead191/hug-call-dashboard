import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { normalizeApiError } from "@/api/apiError";
import type { GamePagination } from "@/features/games/game.types";
import { formatCoins } from "../shared/utils";

export function gamePath(gameType: string, page: string) {
  return `/games/${encodeURIComponent(gameType)}/${page}`;
}

export function coin(value?: number | null) {
  return formatCoins(Number.isFinite(value) ? Number(value) : 0);
}

export function dateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export function errorInfo(error: unknown) {
  return normalizeApiError(error);
}

export function responseError(error: unknown) {
  const info = errorInfo(error);
  return {
    message: info.message,
    status: info.status,
    errorType: info.errorType,
    fieldErrors: info.fieldErrors ?? {},
  };
}

export function rtpErrorKeys(error: unknown): string[] {
  if (!error || typeof error !== "object" || !("data" in error)) return [];
  const data = (error as FetchBaseQueryError).data;
  if (!data || typeof data !== "object" || !("options" in data)) return [];
  const options = (data as { options?: unknown }).options;
  if (!Array.isArray(options)) return [];
  return options.flatMap((item) =>
    item && typeof item === "object" && "key" in item && typeof item.key === "string"
      ? [item.key]
      : []
  );
}

export function GameAdminNav({ gameType }: { gameType: string }) {
  const tabs = [
    ...(gameType === "CAR_RACING" ? [{ label: "Live", path: "live" }] : []),
    { label: "Settings", path: "settings" },
    ...(gameType === "CAR_RACING"
      ? [
          { label: "Vehicles", path: "vehicles" },
          { label: "Schedules", path: "schedules" },
        ]
      : []),
    { label: "Reports", path: "reports" },
    { label: "Rounds", path: "rounds" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#362168] pb-3">
      <Link
        to="/games"
        className="mr-2 inline-flex items-center gap-2 rounded-lg border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs font-semibold text-slate-300 hover:text-[#6DF8FB]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Games
      </Link>
      {tabs.map((tab) => (
        <Link
          key={tab.path}
          to={gamePath(gameType, tab.path)}
          className="rounded-lg border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-[#6DF8FB]/50 hover:text-[#6DF8FB]"
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}

export function GamePageTitle({
  title,
  description,
  gameType,
  actions,
}: {
  title: string;
  description: string;
  gameType?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">{description}</p>
        </div>
        {actions}
      </div>
      {gameType && <GameAdminNav gameType={gameType} />}
    </div>
  );
}

export function GameError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const info = responseError(error);
  return (
    <div className="my-4 flex flex-col items-center rounded-2xl border border-rose-500/25 bg-rose-950/20 p-8 text-center">
      <AlertCircle className="mb-3 h-8 w-8 text-rose-400" />
      <h2 className="text-sm font-bold text-white">Could not load game data</h2>
      <p className="mt-1 max-w-lg text-xs text-rose-200">{info.message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#362168] bg-[#2A1A50] px-3 py-2 text-xs font-semibold text-white hover:text-[#6DF8FB]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </button>
      )}
    </div>
  );
}

export function GamePagination({
  pagination,
  onPageChange,
  onLimitChange,
  disabled,
}: {
  pagination?: GamePagination;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  disabled?: boolean;
}) {
  return (
    <DataTablePagination
      meta={pagination ? {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: pagination.totalPages ?? pagination.totalPage ?? 1,
      } : undefined}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
      disabled={disabled}
    />
  );
}

export function PhaseBadge({ phase }: { phase: string }) {
  const colors: Record<string, string> = {
    BETTING: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    RUNNING: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
    RESULT: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    ENDED: "border-slate-500/30 bg-slate-500/10 text-slate-300",
  };
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wide ${colors[phase] ?? colors.ENDED}`}
    >
      {phase}
    </span>
  );
}

export function StatTile({
  label,
  value,
  tone = "cyan",
  detail,
}: {
  label: string;
  value: string;
  tone?: "cyan" | "green" | "red" | "amber" | "violet";
  detail?: string;
}) {
  const tones = {
    cyan: "text-[#6DF8FB]",
    green: "text-emerald-400",
    red: "text-rose-400",
    amber: "text-amber-300",
    violet: "text-violet-300",
  };
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className={`mt-2 text-xl font-black tabular-nums ${tones[tone]}`}>{value}</p>
      {detail && <p className="mt-1 text-[10px] text-slate-500">{detail}</p>}
    </div>
  );
}

export function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#362168] px-4 py-3">
        <h2 className="text-sm font-bold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DateRangeFields({
  from,
  to,
  onFrom,
  onTo,
  onPreset,
}: {
  from: string;
  to: string;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
  onPreset: (preset: "today" | "7d" | "30d") => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(["today", "7d", "30d"] as const).map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onPreset(preset)}
          className="rounded-lg border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
        >
          {preset === "today" ? "Today" : preset === "7d" ? "7 days" : "30 days"}
        </button>
      ))}
      <label className="flex items-center gap-2 text-xs text-slate-400">
        From
        <input
          type="date"
          value={from.slice(0, 10)}
          onChange={(event) => onFrom(event.target.value)}
          className="rounded-lg border border-[#362168] bg-[#130538] px-2 py-2 text-xs text-white"
        />
      </label>
      <label className="flex items-center gap-2 text-xs text-slate-400">
        To
        <input
          type="date"
          value={to.slice(0, 10)}
          onChange={(event) => onTo(event.target.value)}
          className="rounded-lg border border-[#362168] bg-[#130538] px-2 py-2 text-xs text-white"
        />
      </label>
    </div>
  );
}

export function isoDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

export function getPresetRange(preset: "today" | "7d" | "30d") {
  const to = new Date();
  const from = new Date(to);
  if (preset === "7d") from.setUTCDate(from.getUTCDate() - 6);
  if (preset === "30d") from.setUTCDate(from.getUTCDate() - 29);
  return {
    from: new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate())).toISOString(),
    to: new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate(), 23, 59, 59, 999)).toISOString(),
  };
}
