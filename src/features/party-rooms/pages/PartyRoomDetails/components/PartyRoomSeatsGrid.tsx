import React, { useState } from "react";
import {
  Crown,
  Shield,
  Mic,
  MicOff,
  UserX,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  MoreHorizontal,
  ArrowDownCircle,
} from "lucide-react";
import {
  PartyRoomSeat,
  ParticipantRole,
} from "../../../types/partyRoom.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { getImageUrl } from "@/lib/getImageUrl";

interface PartyRoomSeatsGridProps {
  seats: PartyRoomSeat[];
  roomStatus: "LIVE" | "REPORTED" | "ENDED" | "TERMINATED";
  onMuteParticipant: (seatIndex: number, mute: boolean) => void;
  onKickFromSeat: (seatIndex: number) => void;
  onToggleLock: (seatIndex: number, isLocked: boolean) => void;
  onKickFromRoom?: (seatIndex: number, userId: string, name: string) => void;
}

export const PartyRoomSeatsGrid: React.FC<PartyRoomSeatsGridProps> = ({
  seats,
  roomStatus,
  onMuteParticipant,
  onKickFromSeat,
  onToggleLock,
  onKickFromRoom,
}) => {
  const [activeSeatMenu, setActiveSeatMenu] = useState<number | null>(null);

  const isLive = roomStatus === "LIVE" || roomStatus === "REPORTED";

  const renderRoleBadge = (role: ParticipantRole) => {
    switch (role) {
      case "HOST":
        return (
          <span className="flex items-center gap-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-wider">
            <Crown className="w-2.5 h-2.5 text-amber-400" />
            Host
          </span>
        );
      case "CO_HOST":
        return (
          <span className="flex items-center gap-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase tracking-wider">
            <Shield className="w-2.5 h-2.5 text-indigo-400" />
            Co-Host
          </span>
        );
      case "SPEAKER":
        return (
          <span className="flex items-center gap-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider">
            <Mic className="w-2.5 h-2.5 text-emerald-400" />
            Speaker
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#362168] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/20 flex items-center justify-center text-[#6DF8FB]">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Voice Stage & Mic Seats</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#130538] border border-[#362168] text-[#6DF8FB]">
                {seats.filter((s) => s.participant).length} / {seats.length} Occupied
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Interactive 12-slot audio stage with per-seat moderation controls
            </p>
          </div>
        </div>

        {isLive && (
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Soundwaves
            </span>
            <span>• Click seat controls to moderate</span>
          </div>
        )}
      </div>

      {/* 12 Seats Grid: 6 cols on xl, 4 cols on lg, 3 on md, 2 on sm */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
        {seats.map((seat) => {
          const participant = seat.participant;
          const isHostSeat = seat.seatIndex === 1;
          const isMenuOpen = activeSeatMenu === seat.seatIndex;

          if (participant) {
            return (
              <div
                key={seat.seatIndex}
                className={`group relative rounded-2xl p-3 flex flex-col items-center justify-between transition-all border ${
                  isHostSeat
                    ? "bg-gradient-to-b from-amber-500/10 to-[#130538] border-amber-500/40 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/20"
                    : participant.isSpeaking
                    ? "bg-[#130538] border-emerald-500/50 shadow-lg shadow-emerald-500/5 ring-1 ring-emerald-500/20"
                    : "bg-[#130538] border-[#362168] hover:border-[#6DF8FB]/40"
                }`}
              >
                {/* Seat Index Badge & Mic Indicator */}
                <div className="w-full flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span className="font-mono font-bold px-1.5 py-0.2 rounded bg-[#1F1142] border border-[#362168]">
                    #{seat.seatIndex}
                  </span>

                  {/* Mic Muted / Speaking indicator */}
                  <div className="flex items-center gap-1">
                    {participant.isMicMuted ? (
                      <span
                        className="p-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40"
                        title="Mic Muted by Admin or Host"
                      >
                        <MicOff className="w-2.5 h-2.5" />
                      </span>
                    ) : participant.isSpeaking ? (
                      <span
                        className="flex items-center gap-0.5 px-1 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] font-bold"
                        title="Speaking"
                      >
                        <Volume2 className="w-2.5 h-2.5 animate-pulse" />
                        <span className="hidden sm:inline">TALK</span>
                      </span>
                    ) : (
                      <span
                        className="p-1 rounded-full bg-slate-800 text-slate-400"
                        title="Mic Open (Idle)"
                      >
                        <Mic className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Avatar with speaking wave & Crown */}
                <div className="relative my-1">
                  {/* Speaking soundwave ring animation */}
                  {participant.isSpeaking && (
                    <span className="absolute -inset-1.5 rounded-full border-2 border-emerald-400 animate-ping opacity-60 pointer-events-none" />
                  )}

                  <img
                    src={getImageUrl(participant.avatar)}
                    alt={participant.name}
                    className={`w-14 h-14 rounded-full object-cover border-2 shadow-md ${
                      isHostSeat
                        ? "border-amber-400 ring-2 ring-amber-400/30"
                        : participant.isSpeaking
                        ? "border-emerald-400"
                        : "border-[#362168]"
                    }`}
                  />

                  {/* Crown for host seat */}
                  {isHostSeat && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-[#130538] shadow-md">
                      <Crown className="w-3.5 h-3.5 fill-current" />
                    </div>
                  )}
                </div>

                {/* Participant Info */}
                <div className="text-center w-full mt-1 min-w-0">
                  <div className="font-bold text-white text-xs truncate max-w-[110px] mx-auto">
                    {participant.name}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[110px] mx-auto">
                    @{participant.username}
                  </div>
                  <div className="mt-1 flex items-center justify-center gap-1">
                    {renderRoleBadge(participant.role)}
                  </div>
                  <div className="mt-1">
                    <DiamondAmount
                      amount={participant.diamondsContributed}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Moderation Controls (Shown if Room is Live) */}
                {isLive && (
                  <div className="w-full mt-2 pt-2 border-t border-[#362168] flex items-center justify-center gap-1 relative">
                    {/* Toggle Mic Mute */}
                    <button
                      onClick={() =>
                        onMuteParticipant(
                          seat.seatIndex,
                          !participant.isMicMuted
                        )
                      }
                      title={participant.isMicMuted ? "Unmute Mic" : "Mute Mic"}
                      className={`p-1.5 rounded-lg text-xs transition-colors ${
                        participant.isMicMuted
                          ? "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40"
                          : "bg-[#1F1142] text-slate-300 hover:text-white hover:bg-[#2A1A50]"
                      }`}
                    >
                      {participant.isMicMuted ? (
                        <MicOff className="w-3.5 h-3.5" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Drop from seat (Not applicable to Host seat 1) */}
                    {!isHostSeat && (
                      <button
                        onClick={() => onKickFromSeat(seat.seatIndex)}
                        title="Drop to Audience"
                        className="p-1.5 rounded-lg bg-[#1F1142] text-slate-300 hover:text-amber-400 hover:bg-[#2A1A50] transition-colors"
                      >
                        <ArrowDownCircle className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Extra Seat Actions (Kick from room) */}
                    {!isHostSeat && (
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveSeatMenu(
                              isMenuOpen ? null : seat.seatIndex
                            )
                          }
                          className="p-1.5 rounded-lg bg-[#1F1142] text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>

                        {isMenuOpen && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setActiveSeatMenu(null)}
                            />
                            <div className="absolute bottom-8 right-0 w-36 rounded-xl bg-[#130538] border border-[#362168] p-1 shadow-2xl z-50 text-left space-y-1">
                              <button
                                onClick={() => {
                                  setActiveSeatMenu(null);
                                  onKickFromSeat(seat.seatIndex);
                                }}
                                className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-amber-300 hover:bg-[#1F1142] transition-colors"
                              >
                                <ArrowDownCircle className="w-3 h-3" />
                                <span>Drop to Audience</span>
                              </button>

                              {onKickFromRoom && (
                                <button
                                  onClick={() => {
                                    setActiveSeatMenu(null);
                                    onKickFromRoom(
                                      seat.seatIndex,
                                      participant.userId,
                                      participant.name
                                    );
                                  }}
                                  className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                                >
                                  <UserX className="w-3 h-3" />
                                  <span>Kick from Room</span>
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          }

          // Empty or Locked Seat
          return (
            <div
              key={seat.seatIndex}
              className={`rounded-2xl p-3 flex flex-col items-center justify-between min-h-[190px] border-2 border-dashed transition-all ${
                seat.isLocked
                  ? "bg-[#130538]/40 border-rose-900/40 text-slate-500"
                  : "bg-[#130538]/20 border-[#362168] hover:border-[#6DF8FB]/40 text-slate-400"
              }`}
            >
              {/* Header */}
              <div className="w-full flex items-center justify-between text-[10px]">
                <span className="font-mono font-bold px-1.5 py-0.2 rounded bg-[#1F1142] border border-[#362168] text-slate-500">
                  #{seat.seatIndex}
                </span>
                {seat.isLocked ? (
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 font-bold flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" />
                    Locked
                  </span>
                ) : (
                  <span className="text-emerald-400 text-[10px] font-semibold">
                    Open Mic
                  </span>
                )}
              </div>

              {/* Slot Placeholder */}
              <div className="flex flex-col items-center justify-center my-3 text-center">
                <div
                  className={`w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center mb-1.5 ${
                    seat.isLocked
                      ? "border-rose-800/40 text-rose-400/60 bg-rose-950/20"
                      : "border-[#362168] text-slate-600 bg-[#1F1142]/40"
                  }`}
                >
                  {seat.isLocked ? (
                    <Lock className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  {seat.isLocked ? "Seat Locked" : "Empty Slot"}
                </span>
              </div>

              {/* Lock / Unlock Toggle Button */}
              {isLive && (
                <div className="w-full pt-2 border-t border-[#362168]/50 flex items-center justify-center">
                  <button
                    onClick={() =>
                      onToggleLock(seat.seatIndex, !seat.isLocked)
                    }
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                      seat.isLocked
                        ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                        : "bg-[#1F1142] hover:bg-[#2A1A50] text-slate-400 hover:text-white border border-[#362168]"
                    }`}
                  >
                    {seat.isLocked ? (
                      <>
                        <Unlock className="w-3 h-3 text-[#6DF8FB]" />
                        <span>Unlock</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Lock Seat</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
