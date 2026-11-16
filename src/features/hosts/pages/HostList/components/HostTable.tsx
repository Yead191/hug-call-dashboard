import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  Eye,
  Edit2,
  FileText,
  ShieldAlert,
  ArrowRightLeft,
  Copy,
  Check,
  Building2,
  User,
  ArrowUpDown,
  Radio,
} from "lucide-react";
import { toast } from "sonner";
import { HostEntity, HostAccountStatus } from "@/features/shared/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";
import { HostColumnVisibility, HostFilterState } from "../../../types/host.types";

interface HostTableProps {
  hosts: HostEntity[];
  columnVisibility: HostColumnVisibility;
  filter: HostFilterState;
  onSortChange: (sortBy: HostFilterState["sortBy"]) => void;
  onEditHost: (host: HostEntity) => void;
  onStatusChange: (host: HostEntity) => void;
  onReassignAgency: (host: HostEntity) => void;
  onReviewDocuments: (host: HostEntity) => void;
}

export const HostTable: React.FC<HostTableProps> = ({
  hosts,
  columnVisibility,
  onSortChange,
  onEditHost,
  onStatusChange,
  onReassignAgency,
  onReviewDocuments,
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success(`Host code ${code} copied!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[11px] tracking-wider select-none">
              {columnVisibility.host && (
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white min-w-[180px]"
                  onClick={() => onSortChange("fullName")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Host</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.type && <th className="py-3 px-4 min-w-[130px]">Type</th>}

              {columnVisibility.totalEarnings && (
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white min-w-[120px]"
                  onClick={() => onSortChange("totalEarningDiamonds")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Earnings</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.availableBalance && (
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white min-w-[120px]"
                  onClick={() => onSortChange("availableBalanceDiamonds")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Balance</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.level && (
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white min-w-[80px]"
                  onClick={() => onSortChange("level")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Level</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.calls && <th className="py-3 px-4 min-w-[80px]">Calls</th>}
              {columnVisibility.reports && <th className="py-3 px-4 min-w-[90px]">Reports</th>}
              {columnVisibility.verification && (
                <th className="py-3 px-4 min-w-[120px]">Verification</th>
              )}
              {columnVisibility.status && <th className="py-3 px-4 min-w-[110px]">Status</th>}

              {columnVisibility.joined && (
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white min-w-[100px]"
                  onClick={() => onSortChange("joinedAt")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Joined</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.actions && (
                <th className="py-3 px-4 text-right min-w-[70px]">Actions</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#362168]/50 text-slate-300">
            {hosts.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-14 text-center text-slate-400">
                  No creators found matching your current filter criteria.
                </td>
              </tr>
            ) : (
              hosts.map((host) => (
                <tr
                  key={host.id}
                  onClick={() => navigate(`/hosts/${host.id}`)}
                  className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                >
                  {/* Host Identity */}
                  {columnVisibility.host && (
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="relative shrink-0">
                          <img
                            src={host.avatarUrl}
                            alt={host.fullName}
                            className="w-9 h-9 rounded-xl object-cover border border-[#362168]"
                          />
                          {host.isLive && (
                            <span className="absolute -bottom-1 -right-1 px-1 py-0.2 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center gap-0.5 border border-[#1F1142]">
                              <Radio className="w-2 h-2 animate-pulse" />
                              LIVE
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors whitespace-nowrap">
                            <span>{host.fullName}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                            <span>@{host.username}</span>
                            <span>•</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyCode(host.hostCode, host.id);
                              }}
                              className="text-slate-500 hover:text-[#6DF8FB] transition-colors inline-flex items-center gap-0.5 cursor-pointer"
                              title="Copy Host Code"
                            >
                              <span>{host.hostCode}</span>
                              {copiedId === host.id ? (
                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-2.5 h-2.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  )}

                  {/* Type / Agency Affiliation */}
                  {columnVisibility.type && (
                    <td
                      className="py-3 px-4 whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {host.hostType === "UNDER_AGENCY" && host.agencyId ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/agencies/${host.agencyId}`)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/10 border border-pink-500/25 text-pink-300 hover:text-white hover:bg-pink-500/20 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Building2 className="w-3 h-3 text-pink-400" />
                          <span className="max-w-[110px] truncate">{host.agencyName}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/25 text-purple-300 text-xs font-bold">
                          <User className="w-3 h-3 text-purple-400" />
                          Individual
                        </span>
                      )}
                    </td>
                  )}

                  {/* Earnings */}
                  {columnVisibility.totalEarnings && (
                    <td className="py-3 px-4 whitespace-nowrap">
                      <DiamondAmount amount={host.totalEarningDiamonds} />
                    </td>
                  )}

                  {/* Available Balance */}
                  {columnVisibility.availableBalance && (
                    <td className="py-3 px-4 whitespace-nowrap">
                      <DiamondAmount amount={host.availableBalanceDiamonds} />
                    </td>
                  )}

                  {/* Level */}
                  {columnVisibility.level && (
                    <td className="py-3 px-4 font-bold text-[#A78BFA] whitespace-nowrap">
                      Lvl {host.level}
                    </td>
                  )}

                  {/* Calls Count */}
                  {columnVisibility.calls && (
                    <td className="py-3 px-4 text-slate-300 font-mono whitespace-nowrap">
                      {host.receivedCallsCount}
                    </td>
                  )}

                  {/* Reports Count */}
                  {columnVisibility.reports && (
                    <td className="py-3 px-4 whitespace-nowrap">
                      {host.receivedReportsCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold text-[10px]">
                          {host.receivedReportsCount} flags
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px]">0</span>
                      )}
                    </td>
                  )}

                  {/* Verification */}
                  {columnVisibility.verification && (
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={host.verificationStatus} />
                    </td>
                  )}

                  {/* Account Status */}
                  {columnVisibility.status && (
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={host.accountStatus as HostAccountStatus} />
                    </td>
                  )}

                  {/* Joined Date */}
                  {columnVisibility.joined && (
                    <td className="py-3 px-4 text-slate-400 text-[11px] font-mono whitespace-nowrap">
                      {formatDate(host.joinedAt)}
                    </td>
                  )}

                  {/* Actions Dropdown */}
                  {columnVisibility.actions && (
                    <td
                      className="py-3 px-4 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveMenuId(activeMenuId === host.id ? null : host.id)}
                        className="w-8 h-8 rounded-lg bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] inline-flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenuId === host.id && (
                        <div
                          className="absolute right-4 top-12 w-48 rounded-xl bg-[#1F1142] border border-[#362168] shadow-2xl p-1.5 z-50 text-left space-y-1"
                          onMouseLeave={() => setActiveMenuId(null)}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              navigate(`/hosts/${host.id}`);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#6DF8FB]" />
                            View Profile
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              onEditHost(host);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-blue-400" />
                            Edit Profile
                          </button>

                          {host.documentImageUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onReviewDocuments(host);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-purple-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Review Document
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              onReassignAgency(host);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-amber-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                            Reassign Agency
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              onStatusChange(host);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer border-t border-[#362168] mt-1 pt-1"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Change Account Status
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
