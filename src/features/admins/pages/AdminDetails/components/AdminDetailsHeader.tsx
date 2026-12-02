import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Shield,
  UserCheck,
  Edit2,
  KeyRound,
  Trash2,
  Mail,
  Phone,
  Building2,
} from "lucide-react";
import { AdminEntity } from "../../../types/admin.types";

interface AdminDetailsHeaderProps {
  admin: AdminEntity;
  onEdit: () => void;
  onResetPassword: () => void;
  onStatusChange: () => void;
  onDelete: () => void;
}

export const AdminDetailsHeader: React.FC<AdminDetailsHeaderProps> = ({
  admin,
  onEdit,
  onResetPassword,
  onStatusChange,
  onDelete,
}) => {
  const navigate = useNavigate();
  const isSuper = admin.role === "SUPER_ADMIN";
  const isPrimary = admin.id === "adm-01";

  const getStatusBadge = () => {
    switch (admin.status) {
      case "ACTIVE":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "INACTIVE":
        return "bg-slate-500/15 text-slate-400 border-slate-500/30";
      case "SUSPENDED":
        return "bg-red-500/15 text-red-400 border-red-500/30";
    }
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumbs & Back Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <button
          type="button"
          onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/admins"))}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#6DF8FB] font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Administrators
        </button>
        <span>/</span>
        <span className="text-white font-medium">{admin.fullName}</span>
      </div>

      {/* Main Profile Header Card */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Avatar + Details */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={admin.profile}
              alt={admin.fullName}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#362168] shadow-lg"
            />
            <span
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#1F1142] ${
                admin.status === "ACTIVE"
                  ? "bg-emerald-400"
                  : admin.status === "SUSPENDED"
                    ? "bg-red-500"
                    : "bg-slate-500"
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {admin.fullName}
              </h2>

              {isSuper ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  <Shield className="w-3.5 h-3.5 text-[#6DF8FB]" />
                  Super Admin
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                  Regular Admin
                </span>
              )}

              <button
                type="button"
                onClick={onStatusChange}
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border transition-all cursor-pointer hover:opacity-80 ${getStatusBadge()}`}
                title="Click to change account status"
              >
                {admin.status}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-200">{admin.email}</span>
              </div>
              {admin.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-200">{admin.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-200">{admin.department}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5 text-[#6DF8FB]" />
            Edit Profile & Permissions
          </button>
          <button
            type="button"
            onClick={onResetPassword}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            Reset Password
          </button>
          {!isPrimary && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center justify-center p-2 text-red-400 hover:text-red-300 hover:bg-red-500/15 border border-red-500/30 rounded-xl transition-all cursor-pointer"
              title="Delete Administrator"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
