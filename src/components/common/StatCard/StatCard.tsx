import React from "react";
import { LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  trend?: "up" | "down" | "neutral";
  subtitle?: string;
  className?: string;
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  change,
  trend,
  subtitle,
  className,
  badge,
}) => {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-[#2A1A50] border border-[#362168] p-5 shadow-lg transition-all hover:border-[#6DF8FB]/40",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className="flex items-center gap-2">
          {badge && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1F1142] text-[#6DF8FB] border border-[#362168]">
              {badge}
            </span>
          )}
          <div className="p-2 rounded-lg bg-[#1F1142] text-[#6DF8FB] border border-[#362168]">
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="text-2xl font-extrabold text-white tracking-tight">
          {value}
        </div>
        {change && (
          <div
            className={cn(
              "flex items-center text-xs font-semibold px-2 py-0.5 rounded-full border",
              trend === "up" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
              trend === "down" && "bg-rose-500/10 text-rose-400 border-rose-500/20",
              trend === "neutral" && "bg-slate-500/10 text-slate-400 border-slate-500/20"
            )}
          >
            {trend === "up" && <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />}
            {trend === "down" && <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
            {change}
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-400 truncate">{subtitle}</p>
      )}
    </div>
  );
};

export default StatCard;
