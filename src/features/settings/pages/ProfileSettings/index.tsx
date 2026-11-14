import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/common/PageHeader";

export const ProfileSettingsPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Operator Profile Details"
        description="Verify your personal contact information and operational permissions."
      />

      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400">Full Name</label>
          <div className="text-sm font-bold text-white px-3.5 py-2 rounded-xl bg-[#130538] border border-[#362168]">
            {user?.fullName}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400">Email Address</label>
          <div className="text-sm font-bold text-white px-3.5 py-2 rounded-xl bg-[#130538] border border-[#362168]">
            {user?.email}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400">Assigned Operational Role</label>
          <div className="text-sm font-bold text-[#6DF8FB] px-3.5 py-2 rounded-xl bg-[#130538] border border-[#362168]">
            {user?.role}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
