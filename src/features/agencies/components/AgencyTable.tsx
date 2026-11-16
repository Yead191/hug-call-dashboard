import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  Copy,
  Check,
  MoreVertical,
  Eye,
  Edit2,
  FileText,
  ShieldAlert,
  Percent,
} from "lucide-react";
import { toast } from "sonner";
import { AgencyEntity } from "@/features/shared/types";
import { AgencyTableColumnVisibility } from "../types/agency.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/date";

interface AgencyTableProps {
  agencies: AgencyEntity[];
  columnVisibility: AgencyTableColumnVisibility;
  onEdit: (agency: AgencyEntity) => void;
  onStatusChange: (agency: AgencyEntity) => void;
  onReviewDocuments: (agency: AgencyEntity) => void;
  onChangeCommission: (agency: AgencyEntity) => void;
}

export const AgencyTable: React.FC<AgencyTableProps> = ({
  agencies,
  columnVisibility,
  onEdit,
  onStatusChange,
  onReviewDocuments,
  onChangeCommission,
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const handleCopyCode = (e: React.MouseEvent, code: string, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    toast.success(`Agency code ${code} copied to clipboard!`);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              {columnVisibility.agency && <th className="py-3.5 px-4">Agency</th>}
              {columnVisibility.owner && <th className="py-3.5 px-4">Owner Contact</th>}
              {columnVisibility.hosts && <th className="py-3.5 px-4">Hosts</th>}
              {columnVisibility.earnings && <th className="py-3.5 px-4">Total Earning</th>}
              {columnVisibility.commission && <th className="py-3.5 px-4">Commission</th>}
              {columnVisibility.verification && <th className="py-3.5 px-4">Verification</th>}
              {columnVisibility.status && <th className="py-3.5 px-4">Status</th>}
              {columnVisibility.registeredVia && <th className="py-3.5 px-4">Origin</th>}
              {columnVisibility.createdAt && <th className="py-3.5 px-4">Created</th>}
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/60">
            {agencies.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Building2 className="w-10 h-10 text-slate-500" />
                    <p className="text-base font-bold text-slate-300">No agencies found</p>
                    <p className="text-xs text-slate-400">
                      Try adjusting your search criteria or register a new agency.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              agencies.map((agency) => {
                const isMenuOpen = activeMenuId === agency.id;

                return (
                  <tr
                    key={agency.id}
                    onClick={() => navigate(`/agencies/${agency.id}`)}
                    className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                  >
                    {/* Agency Identity */}
                    {columnVisibility.agency && (
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={agency.logoUrl}
                            alt={agency.name}
                            className="w-10 h-10 rounded-xl object-cover border border-[#362168] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors truncate text-sm">
                              {agency.name}
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleCopyCode(e, agency.code, agency.id)}
                              className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.2 rounded bg-[#130538] border border-[#362168] text-[10px] font-mono text-[#A78BFA] hover:text-white hover:border-[#6DF8FB] transition-all"
                              title="Copy code"
                            >
                              {agency.code}
                              {copiedCodeId === agency.id ? (
                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-2.5 h-2.5 text-slate-400" />
                              )}
                            </button>
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Owner Contact */}
                    {columnVisibility.owner && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-200">{agency.ownerName}</div>
                        <div className="text-[11px] text-slate-400">{agency.phone}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                          {agency.email}
                        </div>
                      </td>
                    )}

                    {/* Hosts Count */}
                    {columnVisibility.hosts && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-slate-200 font-bold">
                          <Users className="w-3.5 h-3.5 text-[#6DF8FB]" />
                          <span>{agency.totalHosts} total</span>
                        </div>
                        <div className="text-[11px] text-emerald-400 font-medium">
                          {agency.activeHosts} active
                        </div>
                      </td>
                    )}

                    {/* Total Earning in Diamonds */}
                    {columnVisibility.earnings && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <DiamondAmount amount={agency.totalEarningDiamonds} size="sm" />
                      </td>
                    )}

                    {/* Commission Rate & Earned */}
                    {columnVisibility.commission && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <DiamondAmount amount={agency.totalCommissionDiamonds} size="sm" />
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#130538] text-purple-300 border border-[#362168]">
                            {agency.commissionRate}%
                          </span>
                        </div>
                      </td>
                    )}

                    {/* Verification Status */}
                    {columnVisibility.verification && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            if (agency.documentImageUrl) onReviewDocuments(agency);
                          }}
                          className={agency.documentImageUrl ? "cursor-pointer hover:opacity-85" : ""}
                          title={agency.documentImageUrl ? "Click to view document" : "No document"}
                        >
                          <StatusBadge status={agency.verificationStatus} />
                        </div>
                      </td>
                    )}

                    {/* Account Status */}
                    {columnVisibility.status && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStatusChange(agency);
                          }}
                          className="cursor-pointer hover:opacity-85 transition-opacity"
                          title="Click to change status"
                        >
                          <StatusBadge status={agency.accountStatus} />
                        </button>
                      </td>
                    )}

                    {/* Registered Via */}
                    {columnVisibility.registeredVia && (
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            agency.registeredVia === "admin"
                              ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                              : "bg-blue-500/15 text-blue-300 border-blue-500/30"
                          }`}
                        >
                          {agency.registeredVia === "admin" ? "Admin" : "Self"}
                        </span>
                      </td>
                    )}

                    {/* Created At */}
                    {columnVisibility.createdAt && (
                      <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-400">
                        {formatDate(agency.createdAt)}
                      </td>
                    )}

                    {/* Row Actions Menu */}
                    <td className="py-4 px-4 text-right whitespace-nowrap relative">
                      <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <Link
                          to={`/agencies/${agency.id}`}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(agency)}
                          className="p-1.5 text-slate-400 hover:text-[#6DF8FB] hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                          title="Edit Agency"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveMenuId(isMenuOpen ? null : agency.id)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dropdown Popover */}
                      {isMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-20"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(null);
                            }}
                          />
                          <div
                            className="absolute right-4 top-12 z-30 w-48 rounded-xl bg-[#130538] border border-[#362168] shadow-2xl p-1.5 text-left space-y-1 text-xs"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                navigate(`/agencies/${agency.id}`);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-400" />
                              View Profile
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onEdit(agency);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-[#6DF8FB]" />
                              Edit Agency
                            </button>
                            {agency.documentImageUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onReviewDocuments(agency);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 text-purple-400" />
                                Review Document
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onChangeCommission(agency);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors"
                            >
                              <Percent className="w-3.5 h-3.5 text-pink-400" />
                              Adjust Commission
                            </button>
                            <div className="h-px bg-[#362168] my-1" />
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onStatusChange(agency);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-300 hover:text-white hover:bg-rose-500/15 rounded-lg transition-colors"
                            >
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                              Change Status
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
