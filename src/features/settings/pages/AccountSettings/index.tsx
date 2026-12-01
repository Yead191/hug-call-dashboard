import React from "react";
import { Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/common/PageHeader";

export const AccountSettingsPage: React.FC = () => {
  const { user, role } = useAuth();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Account & Security Preferences"
        description="Manage your operator profile details, multi-factor authentication, and security preferences."
      />

      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-6">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
            alt={user?.fullName}
            className="w-16 h-16 rounded-full object-cover border-2 border-[#6DF8FB]"
          />
          <div>
            <h3 className="text-lg font-bold text-white">{user?.fullName}</h3>
            <p className="text-xs text-slate-400">{user?.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] uppercase">
              <Shield className="w-3 h-3" />
              {role?.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#362168]">
          <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-xs font-semibold text-slate-300 block">
              Multi-Factor Authentication
            </span>
            <span className="text-xs text-emerald-400 font-bold block">
              Active (Hardware Token / TOTP)
            </span>
          </div>
          <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-xs font-semibold text-slate-300 block">
              Session Timeout
            </span>
            <span className="text-xs text-slate-300 block">
              30 minutes of idle inactivity
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettingsPage;
