import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  Eye,
  User,
  ShieldAlert,
  StopCircle,
  Copy,
  Check,
  Lock,
  Building2,
  Users,
  Mic,
} from "lucide-react";
import { toast } from "sonner";
import { PartyRoomEntity, PartyRoomColumnVisibility } from "../../../types/partyRoom.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { getImageUrl } from "@/lib/getImageUrl";

interface PartyRoomTableProps {
  rooms: PartyRoomEntity[];
  columnVisibility: PartyRoomColumnVisibility;
  onCloseRoom: (room: PartyRoomEntity) => void;
}

export const PartyRoomTable: React.FC<PartyRoomTableProps> = ({
  rooms,
  columnVisibility,
  onCloseRoom,
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success(`Copied ${id}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderStatusBadge = (status: PartyRoomEntity["status"]) => {
    switch (status) {
      case "LIVE":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        );
      case "REPORTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold">
            <ShieldAlert className="w-3 h-3 text-rose-400" />
            Reported
          </span>
        );
      case "ENDED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs font-medium">
            Ended
          </span>
        );
      case "TERMINATED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-red-950/40 border border-red-800/40 text-red-400 text-xs font-bold">
            Terminated
          </span>
        );
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-300 tracking-wide">Room Table</h3>
        <span className="text-[11px] text-slate-500">Click any row to inspect audio stage</span>
      </div>

      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[11px] tracking-wider select-none">
                {columnVisibility.room && <th className="py-2.5 px-3.5 min-w-[210px]">Room</th>}
                {columnVisibility.host && <th className="py-2.5 px-3.5 min-w-[150px]">Host</th>}
                {columnVisibility.participants && (
                  <th className="py-2.5 px-3.5 min-w-[120px]">Participants</th>
                )}
                {columnVisibility.diamonds && (
                  <th className="py-2.5 px-3.5 min-w-[110px]">Diamonds</th>
                )}
                {columnVisibility.privacy && (
                  <th className="py-2.5 px-3.5 min-w-[110px]">Privacy</th>
                )}
                {columnVisibility.status && <th className="py-2.5 px-3.5 min-w-[100px]">Status</th>}
                {columnVisibility.actions && (
                  <th className="py-2.5 px-3.5 text-right min-w-[80px]">Actions</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#362168]/60">
              {rooms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No party rooms match the selected filter.
                  </td>
                </tr>
              ) : (
                rooms.map((room) => {
                  const isLive = room.status === "LIVE" || room.status === "REPORTED";

                  return (
                    <tr
                      key={room.id}
                      onClick={() => navigate(`/party-rooms/${room.id}`)}
                      className="hover:bg-[#2A1A50]/50 transition-colors cursor-pointer group"
                    >
                      {/* Room Column */}
                      {columnVisibility.room && (
                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#130538] border border-[#362168] flex-shrink-0 group-hover:border-[#6DF8FB]/50 transition-colors">
                              <img
                                src={room.coverUrl}
                                alt={room.title}
                                className="w-full h-full object-cover"
                              />
                              {isLive && (
                                <span className="absolute top-1 left-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#130538] animate-pulse" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors truncate text-sm">
                                  {room.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-[#130538] border border-[#362168] text-[#6DF8FB]">
                                  {room.category}
                                </span>
                                <button
                                  onClick={(e) => handleCopyId(room.id, e)}
                                  className="text-[10px] text-slate-400 hover:text-white flex items-center gap-0.5"
                                  title="Copy Room ID"
                                >
                                  <span>{room.id}</span>
                                  {copiedId === room.id ? (
                                    <Check className="w-2.5 h-2.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-2.5 h-2.5 text-slate-500 hover:text-slate-300" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                      )}

                      {/* Host Column */}
                      {columnVisibility.host && (
                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center gap-2">
                            <img
                              src={getImageUrl(room.host.avatar)}
                              alt={room.host.name}
                              className="w-7 h-7 rounded-full object-cover border border-[#362168]"
                            />
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-200 truncate">
                                {room.host.name}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                @{room.host.username}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}

                      {/* Participants Column (Occupied / Total seats ratio) */}
                      {columnVisibility.participants && (
                        <td className="py-2.5 px-3.5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#130538] border border-[#362168]">
                                <Mic className="w-3 h-3 text-[#6DF8FB]" />
                                <span className="font-bold text-white text-xs">
                                  {room.occupiedSeats}/{room.totalSeats}
                                </span>
                              </div>
                              {room.statistics.currentAudienceCount > 0 && (
                                <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                                  <Users className="w-3 h-3 text-slate-500" />+
                                  {room.statistics.currentAudienceCount}
                                </span>
                              )}
                            </div>
                            {/* Visual seat bar */}
                            <div className="w-20 h-1 bg-[#130538] rounded-full overflow-hidden border border-[#362168]/50">
                              <div
                                className="h-full bg-gradient-to-r from-[#6DF8FB] to-emerald-400 rounded-full transition-all"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (room.occupiedSeats / room.totalSeats) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      )}

                      {/* Diamonds Column */}
                      {columnVisibility.diamonds && (
                        <td className="py-2.5 px-3.5">
                          <DiamondAmount amount={room.statistics.diamondsReceived} size="sm" />
                        </td>
                      )}

                      {/* Privacy Column */}
                      {columnVisibility.privacy && (
                        <td className="py-2.5 px-3.5">
                          {room.privacy === "PUBLIC" && (
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#6DF8FB]" />
                              Public
                            </span>
                          )}
                          {room.privacy === "PASSWORD_PROTECTED" && (
                            <span className="text-[11px] text-amber-400 flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Password
                            </span>
                          )}
                          {room.privacy === "AGENCY_EXCLUSIVE" && (
                            <span className="text-[11px] text-purple-400 flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              Agency Only
                            </span>
                          )}
                        </td>
                      )}

                      {/* Status Column */}
                      {columnVisibility.status && (
                        <td className="py-2.5 px-3.5">{renderStatusBadge(room.status)}</td>
                      )}

                      {/* Actions Column */}
                      {columnVisibility.actions && (
                        <td
                          className="py-2.5 px-3.5 text-right relative"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() =>
                              setActiveMenuId(activeMenuId === room.id ? null : room.id)
                            }
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#130538] transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeMenuId === room.id && (
                            <>
                              <div
                                className="fixed inset-0 z-40"
                                onClick={() => setActiveMenuId(null)}
                              />
                              <div className="absolute right-3.5 top-9 w-44 rounded-xl bg-[#130538] border border-[#362168] p-1.5 shadow-2xl z-50 text-left space-y-1 animate-in fade-in zoom-in-95 duration-100">
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    navigate(`/party-rooms/${room.id}`);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-[#1F1142] hover:text-white transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[#6DF8FB]" />
                                  <span>View Details</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    navigate(`/hosts/${room.host.id}`);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-[#1F1142] hover:text-white transition-colors"
                                >
                                  <User className="w-3.5 h-3.5 text-purple-400" />
                                  <span>View Host</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    navigate(`/party-rooms/${room.id}?tab=reports`);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-[#1F1142] hover:text-white transition-colors"
                                >
                                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                                  <span>
                                    View Reports
                                    {room.reports.length > 0 && (
                                      <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold">
                                        {room.reports.length}
                                      </span>
                                    )}
                                  </span>
                                </button>

                                {isLive && (
                                  <div className="pt-1 border-t border-[#362168]/70">
                                    <button
                                      onClick={() => {
                                        setActiveMenuId(null);
                                        onCloseRoom(room);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
                                    >
                                      <StopCircle className="w-3.5 h-3.5" />
                                      <span>Close Room</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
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
    </div>
  );
};
