import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  Eye,
  StopCircle,
  AlertTriangle,
  MessageSquare,
  Building2,
  User,
  Radio,
  Users,
  Copy,
  Check,
  ArrowUpDown,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import {
  LiveStreamEntity,
  LiveStreamColumnVisibility,
  LiveStreamFilterState,
} from "../../../types/liveStream.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatNumber } from "@/lib/formatters";
import { getImageUrl } from "@/lib/getImageUrl";

interface LiveStreamTableProps {
  streams: LiveStreamEntity[];
  columnVisibility: LiveStreamColumnVisibility;
  filter: LiveStreamFilterState;
  onSortChange: (sortBy: LiveStreamFilterState["sortBy"]) => void;
  onTerminate: (stream: LiveStreamEntity) => void;
  onIssueWarning: (stream: LiveStreamEntity) => void;
  onToggleChat: (stream: LiveStreamEntity) => void;
}

const formatDuration = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export const LiveStreamTable: React.FC<LiveStreamTableProps> = ({
  streams,
  columnVisibility,
  onSortChange,
  onTerminate,
  onIssueWarning,
  onToggleChat,
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success(`Stream ID ${id} copied!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[11px] tracking-wider select-none">
              {columnVisibility.stream && (
                <th className="py-2.5 px-3.5 min-w-[200px]">Live Broadcast</th>
              )}

              {columnVisibility.host && <th className="py-2.5 px-3.5 min-w-[150px]">Host Creator</th>}

              {columnVisibility.audience && (
                <th
                  className="py-2.5 px-3.5 cursor-pointer hover:text-white min-w-[110px]"
                  onClick={() => onSortChange("currentViewers")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Audience</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.diamonds && (
                <th
                  className="py-2.5 px-3.5 cursor-pointer hover:text-white min-w-[100px]"
                  onClick={() => onSortChange("diamondsReceived")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Diamonds</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.duration && (
                <th
                  className="py-2.5 px-3.5 cursor-pointer hover:text-white min-w-[90px]"
                  onClick={() => onSortChange("durationSeconds")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Duration</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.reports && (
                <th
                  className="py-2.5 px-3.5 cursor-pointer hover:text-white min-w-[80px]"
                  onClick={() => onSortChange("totalReports")}
                >
                  <div className="flex items-center gap-1.5">
                    <span>Reports</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
              )}

              {columnVisibility.status && <th className="py-2.5 px-3.5 min-w-[90px]">Status</th>}

              {columnVisibility.actions && (
                <th className="py-2.5 px-3.5 text-right min-w-[60px]">Actions</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#362168]/50 text-slate-300">
            {streams.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-14 text-center text-slate-400">
                  No live stream sessions found matching your filter criteria.
                </td>
              </tr>
            ) : (
              streams.map((stream) => (
                <tr
                  key={stream.id}
                  onClick={() => navigate(`/live-streams/${stream.id}`)}
                  className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                >
                  {/* Stream Card / Title */}
                  {columnVisibility.stream && (
                    <td className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="relative w-14 h-9 rounded-xl overflow-hidden border border-[#362168] bg-[#130538] shrink-0 group-hover:border-[#6DF8FB]/50 transition-colors">
                          <img
                            src={stream.thumbnail}
                            alt={stream.title}
                            className="w-full h-full object-cover"
                          />
                          {stream.status === "LIVE" && (
                            <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded-full bg-rose-600 text-white text-[7px] font-bold flex items-center gap-0.5 tracking-wider">
                              <Radio className="w-1.5 h-1.5 animate-pulse" />
                              LIVE
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors truncate max-w-[180px] sm:max-w-xs flex items-center gap-1.5">
                            <span className="truncate">{stream.title}</span>
                            {stream.totalReports > 0 && (
                              <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[9px] font-bold">
                                <AlertTriangle className="w-2.5 h-2.5 text-rose-400" />
                                {stream.totalReports}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-400">
                            <span className="px-1.5 py-0.2 rounded bg-[#362168] text-slate-200 text-[9px] font-semibold">
                              {stream.category}
                            </span>
                            <span>•</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyId(stream.id);
                              }}
                              className="font-mono text-slate-500 hover:text-[#6DF8FB] inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                              title="Copy Stream ID"
                            >
                              <span>{stream.id}</span>
                              {copiedId === stream.id ? (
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

                  {/* Host Identity */}
                  {columnVisibility.host && (
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <img
                          src={getImageUrl(stream.host.avatar)}
                          alt={stream.host.name}
                          className="w-7 h-7 rounded-xl object-cover border border-[#362168] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-white text-xs truncate max-w-[120px]">
                            {stream.host.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">
                            @{stream.host.username}
                          </div>
                          <div className="mt-0.5">
                            {stream.registrationType === "AGENCY" && stream.agency ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/agencies/${stream.agency?.id}`);
                                }}
                                className="inline-flex items-center gap-1 text-[9px] text-pink-400 hover:underline cursor-pointer"
                              >
                                <Building2 className="w-2.5 h-2.5" />
                                <span className="max-w-[90px] truncate">{stream.agency.name}</span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[9px] text-purple-400">
                                <User className="w-2.5 h-2.5" />
                                <span>Individual</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                  )}

                  {/* Audience */}
                  {columnVisibility.audience && (
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 font-bold text-white text-xs">
                          <Users className="w-3.5 h-3.5 text-[#6DF8FB]" />
                          <span>{formatNumber(stream.currentViewers)}</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Peak: {formatNumber(stream.peakViewers)}
                        </div>
                      </div>
                    </td>
                  )}

                  {/* Diamonds Received */}
                  {columnVisibility.diamonds && (
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <DiamondAmount amount={stream.diamondsReceived} />
                    </td>
                  )}

                  {/* Duration */}
                  {columnVisibility.duration && (
                    <td className="py-2.5 px-3.5 whitespace-nowrap text-slate-300 font-mono">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{formatDuration(stream.durationSeconds)}</span>
                      </div>
                    </td>
                  )}

                  {/* Reports */}
                  {columnVisibility.reports && (
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      {stream.totalReports > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold text-[10px]">
                          <AlertTriangle className="w-2.5 h-2.5 text-rose-400" />
                          {stream.totalReports} flags
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px] font-mono">0</span>
                      )}
                    </td>
                  )}

                  {/* Status Badge */}
                  {columnVisibility.status && (
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      {stream.status === "LIVE" && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          LIVE
                        </span>
                      )}
                      {stream.status === "ENDED" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-500/15 border border-slate-500/30 text-slate-300 font-bold text-[11px]">
                          ENDED
                        </span>
                      )}
                      {stream.status === "TERMINATED" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold text-[11px]">
                          <StopCircle className="w-2.5 h-2.5" />
                          TERMINATED
                        </span>
                      )}
                    </td>
                  )}

                  {/* Actions Dropdown */}
                  {columnVisibility.actions && (
                    <td
                      className="py-2.5 px-3.5 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenuId(activeMenuId === stream.id ? null : stream.id)
                        }
                        className="w-8 h-8 rounded-xl bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] inline-flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenuId === stream.id && (
                        <div
                          className="absolute right-4 top-12 w-48 rounded-xl bg-[#1F1142] border border-[#362168] shadow-2xl p-1.5 z-50 text-left space-y-1"
                          onMouseLeave={() => setActiveMenuId(null)}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              navigate(`/live-streams/${stream.id}`);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#6DF8FB]" />
                            View Telemetry
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenuId(null);
                              navigate(`/hosts/${stream.host.id}`);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-purple-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                          >
                            <User className="w-3.5 h-3.5" />
                            Host Profile
                          </button>

                          {stream.status === "LIVE" && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onToggleChat(stream);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-blue-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                {stream.moderation.chatEnabled ? "Disable Chat" : "Enable Chat"}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onIssueWarning(stream);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-amber-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                              >
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Issue Warning
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onTerminate(stream);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:text-white hover:bg-rose-500/20 rounded-lg transition-colors cursor-pointer border-t border-[#362168] mt-1 pt-1"
                              >
                                <StopCircle className="w-3.5 h-3.5" />
                                Terminate Stream
                              </button>
                            </>
                          )}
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
