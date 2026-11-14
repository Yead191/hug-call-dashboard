import React from "react";
import { cn } from "@/lib/utils";

export type StatusType =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "BANNED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "PAID"
  | "LIVE"
  | "OFFLINE"
  | "OPEN"
  | "INVESTIGATING"
  | "RESOLVED"
  | "DISMISSED";

export interface StatusBadgeProps {
  status: StatusType | string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const normalized = status.toUpperCase();

  const getStyle = () => {
    switch (normalized) {
      case "ACTIVE":
      case "APPROVED":
      case "PAID":
      case "RESOLVED":
      case "VERIFIED":
        return {
          bg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
          dot: "bg-emerald-400",
        };
      case "LIVE":
        return {
          bg: "bg-[#6DF8FB]/15 text-[#6DF8FB] border-[#6DF8FB]/30",
          dot: "bg-[#6DF8FB] animate-ping",
        };
      case "PENDING":
      case "INVESTIGATING":
      case "UNDER_REVIEW":
        return {
          bg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
          dot: "bg-amber-400",
        };
      case "SUSPENDED":
      case "INACTIVE":
      case "OFFLINE":
        return {
          bg: "bg-slate-500/15 text-slate-400 border-slate-500/30",
          dot: "bg-slate-400",
        };
      case "BANNED":
      case "REJECTED":
      case "TERMINATED":
      case "DISMISSED":
        return {
          bg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
          dot: "bg-rose-400",
        };
      default:
        return {
          bg: "bg-purple-500/15 text-purple-300 border-purple-500/30",
          dot: "bg-purple-400",
        };
    }
  };

  const style = getStyle();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wide",
        style.bg,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", style.dot)} />
      {normalized.replace("_", " ")}
    </span>
  );
};

export default StatusBadge;
