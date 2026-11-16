import React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, AlertTriangle, XCircle, RotateCcw, ShieldOff } from "lucide-react";

export type StatusType =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "BANNED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "RESUBMISSION_REQUIRED"
  | "NOT_SUBMITTED"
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
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className,
  showIcon = true,
}) => {
  const normalized = status.toUpperCase().replace(/\s+/g, "_");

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
          label: normalized === "APPROVED" || normalized === "VERIFIED" ? "Verified" : "Active",
          icon: CheckCircle2,
        };
      case "LIVE":
        return {
          bg: "bg-[#6DF8FB]/15 text-[#6DF8FB] border-[#6DF8FB]/30",
          dot: "bg-[#6DF8FB] animate-ping",
          label: "Live Now",
          icon: CheckCircle2,
        };
      case "PENDING":
      case "INVESTIGATING":
      case "UNDER_REVIEW":
        return {
          bg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
          dot: "bg-amber-400",
          label: "Pending",
          icon: Clock,
        };
      case "RESUBMISSION_REQUIRED":
        return {
          bg: "bg-purple-500/15 text-purple-300 border-purple-500/30",
          dot: "bg-purple-400",
          label: "Resubmission Req.",
          icon: RotateCcw,
        };
      case "NOT_SUBMITTED":
        return {
          bg: "bg-slate-500/15 text-slate-400 border-slate-500/30",
          dot: "bg-slate-500",
          label: "Not Submitted",
          icon: ShieldOff,
        };
      case "INACTIVE":
      case "OFFLINE":
        return {
          bg: "bg-slate-500/15 text-slate-400 border-slate-500/30",
          dot: "bg-slate-400",
          label: "Inactive",
          icon: Clock,
        };
      case "SUSPENDED":
        return {
          bg: "bg-orange-500/15 text-orange-400 border-orange-500/30",
          dot: "bg-orange-400",
          label: "Suspended",
          icon: AlertTriangle,
        };
      case "BANNED":
      case "REJECTED":
      case "TERMINATED":
      case "DISMISSED":
        return {
          bg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
          dot: "bg-rose-400",
          label: normalized === "REJECTED" ? "Rejected" : "Banned",
          icon: XCircle,
        };
      default:
        return {
          bg: "bg-purple-500/15 text-purple-300 border-purple-500/30",
          dot: "bg-purple-400",
          label: status,
          icon: Clock,
        };
    }
  };

  const config = getStyle();
  const IconComponent = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wide select-none whitespace-nowrap",
        config.bg,
        className
      )}
    >
      {showIcon ? (
        <IconComponent className="w-3 h-3 shrink-0" />
      ) : (
        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dot)} />
      )}
      <span>{config.label}</span>
    </span>
  );
};

export default StatusBadge;
