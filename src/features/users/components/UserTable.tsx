import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  Eye,
  Coins,
  ShieldAlert,
  UserCheck,
  UserX,
  Ban,
  Trash2,
  Copy,
  Check,
  PhoneCall,
  AlertTriangle,
  Mail,
  MapPin,
  ShieldCheck,
  ImageOff,
} from "lucide-react";
import { toast } from "sonner";
import { UserEntity, UserColumnVisibility, UserAccountStatus } from "../types/user.types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface UserTableProps {
  users: UserEntity[];
  columnVisibility: UserColumnVisibility;
  onAdjustDiamonds: (user: UserEntity) => void;
  onModerateUser: (user: UserEntity) => void;
  onResetAvatar: (user: UserEntity) => void;
  onChangeStatus: (user: UserEntity, targetStatus: UserAccountStatus) => void;
  onDeleteUser: (user: UserEntity) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  columnVisibility,
  onAdjustDiamonds,
  onModerateUser,
  onResetAvatar,
  onChangeStatus,
  onDeleteUser,
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (code: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success(`User code ${code} copied!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRowClick = (user: UserEntity) => {
    navigate(`/users/${user.id}`);
  };

  const getRiskTierBadge = (tier: UserEntity["riskTier"]) => {
    switch (tier) {
      case "VIP":
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
      case "HIGH_RISK":
        return "bg-rose-500/15 text-rose-300 border-rose-500/30";
      case "MONITORED":
        return "bg-purple-500/15 text-purple-300 border-purple-500/30";
      default:
        return "bg-slate-500/15 text-slate-300 border-slate-500/30";
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[11px] tracking-wider select-none">
              {columnVisibility.user && <th className="py-3.5 px-4">User Identity</th>}
              {columnVisibility.contact && <th className="py-3.5 px-4">Contact & Location</th>}
              {columnVisibility.demographics && <th className="py-3.5 px-4">Demographics</th>}
              {columnVisibility.diamonds && <th className="py-3.5 px-4">Diamond Holdings</th>}
              {columnVisibility.riskTier && <th className="py-3.5 px-4">Risk Tier</th>}
              {columnVisibility.activity && <th className="py-3.5 px-4">Calls & Reports</th>}
              {columnVisibility.emailVerified && <th className="py-3.5 px-4">Email Status</th>}
              {columnVisibility.status && <th className="py-3.5 px-4">Account Status</th>}
              {columnVisibility.registered && <th className="py-3.5 px-4">Registered</th>}
              {columnVisibility.actions && <th className="py-3.5 px-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/50">
            {users.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <p className="text-sm font-semibold text-slate-300">No users found</p>
                    <p className="text-xs text-slate-500">
                      Try adjusting your search criteria or resetting filters.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isMenuOpen = activeMenuId === u.id;
                const isCopied = copiedId === u.id;

                return (
                  <tr
                    key={u.id}
                    onClick={() => handleRowClick(u)}
                    className="hover:bg-[#251552]/70 transition-colors cursor-pointer group"
                  >
                    {/* User Identity */}
                    {columnVisibility.user && (
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <img
                              src={u.avatarUrl}
                              alt={u.fullName}
                              className="w-10 h-10 rounded-full object-cover border border-[#362168] group-hover:border-[#6DF8FB]/50 transition-colors"
                            />
                            {u.accountStatus === "active" && (
                              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1F1142]" />
                            )}
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors truncate max-w-[160px]">
                              {u.fullName}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                              <span>@{u.username}</span>
                              <span className="text-slate-600">•</span>
                              <button
                                type="button"
                                onClick={(e) => handleCopyCode(u.userCode, u.id, e)}
                                className="font-mono text-[10px] text-slate-300 bg-[#130538] hover:bg-[#2A1A50] px-1.5 py-0.5 rounded border border-[#362168] inline-flex items-center gap-1 transition-colors"
                                title="Click to copy user code"
                              >
                                {u.userCode}
                                {isCopied ? (
                                  <Check className="w-2.5 h-2.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-2.5 h-2.5 text-slate-400" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Contact & Location */}
                    {columnVisibility.contact && (
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-slate-200 truncate max-w-[200px]">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{u.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                            <span>
                              {u.city ? `${u.city}, ` : ""}
                              {u.country}
                            </span>
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Demographics */}
                    {columnVisibility.demographics && (
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#130538] border border-[#362168] text-[11px] text-slate-300 font-medium">
                            <span>{u.age} yrs</span>
                            <span className="text-slate-600">•</span>
                            <span className="capitalize">{u.gender}</span>
                          </span>
                          <div className="text-[10px] text-slate-400 font-mono">
                            DOB: {u.dateOfBirth}
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Diamond Holdings & Spend */}
                    {columnVisibility.diamonds && (
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400">Balance:</span>
                            <DiamondAmount amount={u.availableDiamonds} size="sm" />
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-slate-400">
                            <span>Spent:</span>
                            <DiamondAmount amount={u.spentDiamonds} size="xs" />
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Risk Classification Tier */}
                    {columnVisibility.riskTier && (
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wide ${getRiskTierBadge(
                            u.riskTier
                          )}`}
                        >
                          {u.riskTier}
                        </span>
                      </td>
                    )}

                    {/* Calls & Reports Activity */}
                    {columnVisibility.activity && (
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <PhoneCall className="w-3 h-3 text-blue-400 shrink-0" />
                            <span className="font-bold">{u.gaveCallCount}</span>
                            <span className="text-[10px] text-slate-400">calls placed</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <AlertTriangle
                              className={`w-3 h-3 shrink-0 ${
                                u.reportCount > 0 ? "text-rose-400" : "text-slate-500"
                              }`}
                            />
                            <span
                              className={`font-bold ${
                                u.reportCount > 0 ? "text-rose-400" : "text-slate-400"
                              }`}
                            >
                              {u.reportCount}
                            </span>
                            <span className="text-[10px] text-slate-400">reports</span>
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Email Verification */}
                    {columnVisibility.emailVerified && (
                      <td className="py-3.5 px-4">
                        {u.isEmailVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3 shrink-0" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            Unverified
                          </span>
                        )}
                      </td>
                    )}

                    {/* Account Status */}
                    {columnVisibility.status && (
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <StatusBadge status={u.accountStatus} />
                          {u.accountStatus === "suspended" && (
                            <div className="text-[10px] text-orange-400 font-medium truncate max-w-[150px]">
                              {u.suspensionDurationDays
                                ? `${u.suspensionDurationDays}d suspension`
                                : "Suspended"}
                            </div>
                          )}
                          {u.accountStatus === "banned" && (
                            <div className="text-[10px] text-rose-400 font-medium truncate max-w-[150px]">
                              Permanent Ban
                            </div>
                          )}
                        </div>
                      </td>
                    )}

                    {/* Registered Date */}
                    {columnVisibility.registered && (
                      <td className="py-3.5 px-4 text-slate-400 text-[11px] whitespace-nowrap">
                        {formatDate(u.registeredAt)}
                      </td>
                    )}

                    {/* Actions Menu */}
                    {columnVisibility.actions && (
                      <td className="py-3.5 px-4 text-right">
                        <div
                          className="relative inline-block text-left"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveMenuId(isMenuOpen ? null : u.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#2A1A50] border border-transparent hover:border-[#362168] transition-colors cursor-pointer"
                            title="Actions menu"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {isMenuOpen && (
                            <div className="absolute right-0 top-full mt-1 w-52 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-2xl py-1.5 z-40 animate-in fade-in zoom-in-95 duration-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  navigate(`/users/${u.id}`);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#6DF8FB]" />
                                View Full Profile
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onAdjustDiamonds(u);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                              >
                                <Coins className="w-3.5 h-3.5" />
                                Adjust Diamonds
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onModerateUser(u);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-purple-400 hover:bg-purple-500/10 transition-colors cursor-pointer"
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Trust & Safety Controls
                              </button>

                              <div className="my-1 border-t border-[#362168]" />

                              {/* Status Transitions */}
                              {u.accountStatus !== "active" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onChangeStatus(u, "active");
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Activate Account
                                </button>
                              )}

                              {u.accountStatus !== "suspended" && u.accountStatus !== "banned" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onChangeStatus(u, "suspended");
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                  Suspend Account
                                </button>
                              )}

                              {u.accountStatus !== "banned" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onChangeStatus(u, "banned");
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                  Ban Account
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onResetAvatar(u);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer"
                              >
                                <ImageOff className="w-3.5 h-3.5" />
                                Reset Offensive Avatar
                              </button>

                              <div className="my-1 border-t border-[#362168]" />

                              {/* Delete User */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onDeleteUser(u);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete Account (GDPR)
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    )}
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
