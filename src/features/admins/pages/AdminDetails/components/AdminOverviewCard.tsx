import React from "react";
import {
  Calendar,
  Clock,
  Globe,
  Lock,
  Activity,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { AdminEntity } from "../../../types/admin.types";
import { formatDate } from "@/lib/date";

interface AdminOverviewCardProps {
  admin: AdminEntity;
}

export const AdminOverviewCard: React.FC<AdminOverviewCardProps> = ({ admin }) => {
  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-5">
      <div className="flex items-center gap-2.5 border-b border-[#362168] pb-4">
        <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Security & Account Credentials</h3>
          <p className="text-xs text-slate-400">Authentication audit trail and session telemetry</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Account ID */}
        <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <div className="text-[11px] font-medium text-slate-400">Administrator UID</div>
          <div className="text-sm font-bold text-white font-mono">{admin.id}</div>
        </div>

        {/* 2FA Status */}
        <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <div className="text-[11px] font-medium text-slate-400">Two-Factor Authentication</div>
          <div className="flex items-center gap-1.5 text-sm font-bold">
            {admin.twoFactorEnabled ? (
              <span className="text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Enabled (TOTP)
              </span>
            ) : (
              <span className="text-amber-400 inline-flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Disabled
              </span>
            )}
          </div>
        </div>

        {/* Total Actions Executed */}
        <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <div className="text-[11px] font-medium text-slate-400">Privileged Operations</div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-[#6DF8FB]">
            <Activity className="w-4 h-4" /> {admin.activityCount} actions logged
          </div>
        </div>

        {/* Last Login Time */}
        <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <div className="text-[11px] font-medium text-slate-400">Last Sign-in</div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {admin.lastLoginAt ? formatDate(admin.lastLoginAt) : "Never logged in"}
          </div>
        </div>

        {/* Last IP Address */}
        <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <div className="text-[11px] font-medium text-slate-400">Last Known IP</div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            {admin.lastLoginIp || "Not available"}
          </div>
        </div>

        {/* Created Date */}
        <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <div className="text-[11px] font-medium text-slate-400">Provisioned On</div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formatDate(admin.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
};
