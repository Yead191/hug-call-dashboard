import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  ShieldAlert,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  KeyRound,
  CheckCircle2,
  XCircle,
  Mail,
  UserCheck,
} from "lucide-react";
import { AdminEntity, AdminPermissionKey } from "../types/admin.types";
import { PERMISSION_OPTIONS } from "../mock/mockAdmins";
import { formatDate } from "@/lib/date";

interface AdminTableProps {
  admins: AdminEntity[];
  onViewDetails: (admin: AdminEntity) => void;
  onEdit: (admin: AdminEntity) => void;
  onStatusChange: (admin: AdminEntity) => void;
  onResetPassword: (admin: AdminEntity) => void;
  onDelete: (admin: AdminEntity) => void;
}

export const AdminTable: React.FC<AdminTableProps> = ({
  admins,
  onViewDetails,
  onEdit,
  onStatusChange,
  onResetPassword,
  onDelete,
}) => {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const getPermissionLabel = (key: AdminPermissionKey) => {
    const found = PERMISSION_OPTIONS.find((p) => p.key === key);
    return found ? found.label : key;
  };

  const getStatusBadgeClass = (status: AdminEntity["status"]) => {
    switch (status) {
      case "ACTIVE":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "INACTIVE":
        return "bg-slate-500/15 text-slate-400 border-slate-500/30";
      case "SUSPENDED":
        return "bg-red-500/15 text-red-400 border-red-500/30";
      default:
        return "bg-slate-500/15 text-slate-400 border-slate-500/30";
    }
  };

  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
      <div className="overflow-x-auto min-h-[360px]">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <th className="py-3.5 px-4">Administrator</th>
              <th className="py-3.5 px-4">Role</th>
              <th className="py-3.5 px-4">Assigned Permissions</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">2FA</th>
              <th className="py-3.5 px-4">Last Activity</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/60">
            {admins.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <ShieldAlert className="w-10 h-10 text-slate-500" />
                    <p className="text-base font-bold text-slate-300">No administrators found</p>
                    <p className="text-xs text-slate-400">Try adjusting your search query or filters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              admins.map((admin) => {
                const isSuper = admin.role === "SUPER_ADMIN";
                const isMenuOpen = activeMenuId === admin.id;

                return (
                  <tr
                    key={admin.id}
                    className="hover:bg-[#2A1A50]/40 transition-colors group"
                  >
                    {/* Identity Column */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={admin.avatarUrl}
                            alt={admin.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-[#362168]"
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1F1142] ${
                              admin.status === "ACTIVE"
                                ? "bg-emerald-400"
                                : admin.status === "SUSPENDED"
                                ? "bg-red-500"
                                : "bg-slate-500"
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/admins/${admin.id}`}
                            className="font-bold text-white hover:text-[#6DF8FB] transition-colors truncate block text-sm"
                          >
                            {admin.fullName}
                          </Link>
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{admin.email}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {admin.department}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role Column */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {isSuper ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          <Shield className="w-3.5 h-3.5 text-[#6DF8FB]" />
                          Super Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                          <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                          Admin
                        </span>
                      )}
                    </td>

                    {/* Permissions Badges */}
                    <td className="py-4 px-4 max-w-xs">
                      {isSuper ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#6DF8FB]/15 text-[#6DF8FB] border border-[#6DF8FB]/30">
                          Full Platform Access (All Modules)
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {admin.permissions.slice(0, 2).map((perm) => (
                            <span
                              key={perm}
                              className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#130538] text-slate-300 border border-[#362168]"
                            >
                              {getPermissionLabel(perm)}
                            </span>
                          ))}
                          {admin.permissions.length > 2 && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[11px] font-bold bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]"
                              title={admin.permissions.map(getPermissionLabel).join(", ")}
                            >
                              +{admin.permissions.length - 2} more
                            </span>
                          )}
                          {admin.permissions.length === 0 && (
                            <span className="text-[11px] text-slate-400 italic">
                              No permissions assigned
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Status Column */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onStatusChange(admin)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer hover:opacity-80 ${getStatusBadgeClass(
                          admin.status
                        )}`}
                        title="Click to toggle status"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {admin.status}
                      </button>
                    </td>

                    {/* 2FA Column */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {admin.twoFactorEnabled ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Enabled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-medium">
                          <XCircle className="w-3.5 h-3.5" />
                          Disabled
                        </span>
                      )}
                    </td>

                    {/* Last Activity Column */}
                    <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-300">
                      <div>{admin.lastLoginAt ? formatDate(admin.lastLoginAt) : "Never"}</div>
                      <div className="text-[11px] text-slate-400">{admin.lastLoginIp || "N/A"}</div>
                    </td>

                    {/* Created Date */}
                    <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-400">
                      {formatDate(admin.createdAt)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-4 px-4 text-right whitespace-nowrap relative">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/admins/${admin.id}`}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(admin)}
                          className="p-1.5 text-slate-400 hover:text-[#6DF8FB] hover:bg-[#2A1A50] rounded-lg transition-colors"
                          title="Edit Admin"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(isMenuOpen ? null : admin.id)
                          }
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dropdown Popover */}
                      {isMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-4 top-12 z-30 w-44 rounded-xl bg-[#130538] border border-[#362168] shadow-2xl p-1.5 text-left space-y-1">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onViewDetails(admin);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-400" />
                              View Profile
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onEdit(admin);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-blue-400" />
                              Edit Permissions
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onStatusChange(admin);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                              Update Status
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onResetPassword(admin);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                              Reset Password
                            </button>
                            <div className="h-px bg-[#362168] my-1" />
                            <button
                              type="button"
                              disabled={admin.id === "adm-01"}
                              onClick={() => {
                                setActiveMenuId(null);
                                onDelete(admin);
                              }}
                              className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
                                admin.id === "adm-01"
                                  ? "text-slate-600 cursor-not-allowed"
                                  : "text-red-400 hover:text-red-300 hover:bg-red-500/15"
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete Admin
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
