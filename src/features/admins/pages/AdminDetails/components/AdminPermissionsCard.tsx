import React from "react";
import { ShieldCheck, Edit3 } from "lucide-react";
import { AdminEntity } from "../../../types/admin.types";
import { AdminPermissionSelector } from "../../../components/AdminPermissionSelector";
import { PERMISSION_OPTIONS } from "../../../mock/mockAdmins";

interface AdminPermissionsCardProps {
  admin: AdminEntity;
  onEditPermissions: () => void;
}

export const AdminPermissionsCard: React.FC<AdminPermissionsCardProps> = ({
  admin,
  onEditPermissions,
}) => {
  const isSuper = admin.role === "SUPER_ADMIN";
  const grantedCount = isSuper ? PERMISSION_OPTIONS.length : admin.permissions.length;
  const totalCount = PERMISSION_OPTIONS.length;
  const percentage = Math.round((grantedCount / totalCount) * 100);

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#362168] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Granted Permissions & Access Control</h3>
            <p className="text-xs text-slate-400">
              Active operational privileges assigned to this operator.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#130538] border border-[#362168] text-[#6DF8FB]">
            {grantedCount} of {totalCount} Modules ({percentage}%)
          </span>
          <button
            type="button"
            onClick={onEditPermissions}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-lg transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#6DF8FB]" />
            Modify
          </button>
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="p-4 rounded-xl bg-[#130538] border border-[#362168]">
        <AdminPermissionSelector
          selectedPermissions={
            isSuper ? PERMISSION_OPTIONS.map((p) => p.key) : admin.permissions
          }
          readOnly={true}
        />
      </div>

      {isSuper && (
        <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-300">
          <span className="font-bold">Super Admin Policy:</span> This account possesses unrestricted operational authority across all platform microservices, database models, and financial ledgers.
        </div>
      )}
    </div>
  );
};
