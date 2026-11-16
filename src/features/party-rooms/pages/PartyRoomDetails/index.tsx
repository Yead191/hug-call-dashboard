import React, { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Users, ShieldAlert, Sliders, Activity, ArrowLeft } from "lucide-react";
import {
  getPartyRoomById,
  muteParticipantMic,
  kickParticipantFromSeat,
  toggleSeatLock,
  kickAudienceMember,
  togglePartyRoomChat,
  issuePartyRoomWarning,
  resolvePartyRoomReport,
  closePartyRoom,
} from "../../mock/mockPartyRooms";
import { PartyRoomEntity } from "../../types/partyRoom.types";
import {
  PartyRoomDetailsHeader,
  PartyRoomOverviewCard,
  PartyRoomHostCard,
  PartyRoomStatisticsStrip,
  PartyRoomSeatsGrid,
  PartyRoomAudienceTab,
  PartyRoomModerationTab,
  PartyRoomReportsTab,
  PartyRoomActivityTab,
} from "./components";
import { CloseRoomModal } from "../PartyRoomList/components/CloseRoomModal";

export const PartyRoomDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [room, setRoom] = useState<PartyRoomEntity | null>(() => {
    return id ? getPartyRoomById(id) || null : null;
  });
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  // Active secondary tab synced with ?tab=
  const activeTab = searchParams.get("tab") || "audience";

  const setActiveTab = (tab: string) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    });
  };

  if (!room) {
    return (
      <div className="p-8 text-center space-y-4">
        <h3 className="text-lg font-bold text-white">Party Room Not Found</h3>
        <p className="text-xs text-slate-400">
          The requested voice party room ID "{id}" does not exist or has been removed.
        </p>
        <button
          onClick={() => navigate("/party-rooms")}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-white hover:border-[#6DF8FB]/40 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Party Rooms</span>
        </button>
      </div>
    );
  }

  const isLive = room.status === "LIVE" || room.status === "REPORTED";

  // Handlers for Participant & Stage Moderation
  const handleMuteParticipant = (seatIndex: number, mute: boolean) => {
    try {
      const updated = muteParticipantMic(room.id, seatIndex, mute);
      setRoom(updated);
      toast.success(
        mute ? `Muted microphone on Seat #${seatIndex}` : `Unmuted microphone on Seat #${seatIndex}`
      );
    } catch {
      toast.error("Failed to update mic state.");
    }
  };

  const handleKickFromSeat = (seatIndex: number) => {
    try {
      const updated = kickParticipantFromSeat(
        room.id,
        seatIndex,
        "Dropped by platform administrator"
      );
      setRoom(updated);
      toast.success(`Dropped participant from Seat #${seatIndex} back to audience.`);
    } catch {
      toast.error("Failed to drop participant from seat.");
    }
  };

  const handleToggleLock = (seatIndex: number, isLocked: boolean) => {
    try {
      const updated = toggleSeatLock(room.id, seatIndex, isLocked);
      setRoom(updated);
      toast.success(
        isLocked
          ? `Seat #${seatIndex} is now locked.`
          : `Seat #${seatIndex} is now open for speakers.`
      );
    } catch {
      toast.error("Failed to update seat lock state.");
    }
  };

  const handleKickFromRoom = (seatIndex: number, userId: string, name: string) => {
    try {
      const updated = kickParticipantFromSeat(
        room.id,
        seatIndex,
        "Removed from room by administrator"
      );
      setRoom(updated);
      toast.success(`Kicked ${name} from the room.`);
    } catch {
      toast.error("Failed to kick participant.");
    }
  };

  const handleKickAudience = (userId: string, name: string) => {
    try {
      const updated = kickAudienceMember(room.id, userId);
      setRoom(updated);
      toast.success(`Kicked ${name} from room audience.`);
    } catch {
      toast.error("Failed to kick audience member.");
    }
  };

  // Handlers for Room Moderation
  const handleToggleChat = () => {
    try {
      const updated = togglePartyRoomChat(room.id, !room.chatEnabled);
      setRoom(updated);
      toast.success(!room.chatEnabled ? "Room chat enabled." : "Room chat frozen and muted.");
    } catch {
      toast.error("Failed to update chat status.");
    }
  };

  const handleLockAllSeats = (lock: boolean) => {
    try {
      let current = room;
      room.seats.forEach((seat) => {
        if (!seat.participant) {
          current = toggleSeatLock(room.id, seat.seatIndex, lock);
        }
      });
      setRoom(current);
      toast.success(
        lock ? "All open mic seats have been locked." : "All empty mic seats have been unlocked."
      );
    } catch {
      toast.error("Failed to update seat locks.");
    }
  };

  const handleIssueWarning = (reason: string) => {
    try {
      const updated = issuePartyRoomWarning(room.id, reason);
      setRoom(updated);
      toast.success("Formal moderation warning issued to room.");
    } catch {
      toast.error("Failed to issue warning.");
    }
  };

  const handleResolveReport = (reportId: string) => {
    try {
      const updated = resolvePartyRoomReport(room.id, reportId, "RESOLVED");
      setRoom(updated);
      toast.success("Incident report marked as resolved.");
    } catch {
      toast.error("Failed to resolve report.");
    }
  };

  const handleCloseRoomConfirm = (roomId: string, reason: string, note?: string) => {
    try {
      const updated = closePartyRoom(roomId, reason, note);
      setRoom(updated);
      toast.success("Party Room terminated immediately.");
    } catch {
      toast.error("Failed to terminate party room.");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with Breadcrumbs & Room Quick Actions */}
      <PartyRoomDetailsHeader
        room={room}
        onCloseRoom={() => setIsCloseModalOpen(true)}
        onToggleChat={handleToggleChat}
      />

      {/* 2. Room Overview & Host Information Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PartyRoomOverviewCard room={room} />
        <PartyRoomHostCard host={room.host} />
      </div>

      {/* 3. Room Statistics Strip */}
      <PartyRoomStatisticsStrip statistics={room.statistics} />

      {/* 4. Core Stage: 12-Mic Seat Voice Stage */}
      <PartyRoomSeatsGrid
        seats={room.seats}
        roomStatus={room.status}
        onMuteParticipant={handleMuteParticipant}
        onKickFromSeat={handleKickFromSeat}
        onToggleLock={handleToggleLock}
        onKickFromRoom={handleKickFromRoom}
      />

      {/* 5. In-depth Investigation Tabs */}
      <div className="space-y-4">
        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#362168] pb-3">
          <button
            onClick={() => setActiveTab("audience")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "audience"
                ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                : "bg-[#1F1142] text-slate-300 hover:text-white border border-[#362168]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Audience Listeners</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-black/20">
              {room.audience.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("moderation")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "moderation"
                ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                : "bg-[#1F1142] text-slate-300 hover:text-white border border-[#362168]"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Moderation Station</span>
          </button>

          <button
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "reports"
                ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                : "bg-[#1F1142] text-slate-300 hover:text-white border border-[#362168]"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Incident Reports</span>
            {room.reports.length > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300">
                {room.reports.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("activity")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "activity"
                ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                : "bg-[#1F1142] text-slate-300 hover:text-white border border-[#362168]"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Activity History</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-black/20">
              {room.activityLogs.length}
            </span>
          </button>
        </div>

        {/* Tab Panels */}
        {activeTab === "audience" && (
          <PartyRoomAudienceTab
            audience={room.audience}
            isLive={isLive}
            onKickAudience={handleKickAudience}
          />
        )}

        {activeTab === "moderation" && (
          <PartyRoomModerationTab
            room={room}
            onToggleChat={handleToggleChat}
            onLockAllSeats={handleLockAllSeats}
            onIssueWarning={handleIssueWarning}
            onCloseRoom={() => setIsCloseModalOpen(true)}
          />
        )}

        {activeTab === "reports" && (
          <PartyRoomReportsTab reports={room.reports} onResolveReport={handleResolveReport} />
        )}

        {activeTab === "activity" && <PartyRoomActivityTab logs={room.activityLogs} />}
      </div>

      {/* Force Close Room Modal */}
      <CloseRoomModal
        room={room}
        isOpen={isCloseModalOpen}
        onClose={() => setIsCloseModalOpen(false)}
        onConfirm={handleCloseRoomConfirm}
      />
    </div>
  );
};

export default PartyRoomDetailsPage;
