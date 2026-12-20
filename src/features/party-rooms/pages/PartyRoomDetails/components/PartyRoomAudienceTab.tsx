import React from "react";
import { Users, UserX, Clock } from "lucide-react";
import { PartyRoomAudienceMember } from "../../../types/partyRoom.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { getImageUrl } from "@/lib/getImageUrl";

interface PartyRoomAudienceTabProps {
  audience: PartyRoomAudienceMember[];
  isLive: boolean;
  onKickAudience: (userId: string, name: string) => void;
}

export const PartyRoomAudienceTab: React.FC<PartyRoomAudienceTabProps> = ({
  audience,
  isLive,
  onKickAudience,
}) => {
  if (audience.length === 0) {
    return (
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-12 text-center shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-center text-slate-500 mx-auto mb-3">
          <Users className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-white mb-1">
          No Audience Listeners
        </h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Currently there are no off-mic audience members in this room.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl space-y-3 p-5">
      <div className="flex items-center justify-between border-b border-[#362168] pb-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#6DF8FB]" />
          <h3 className="text-sm font-bold text-white">Audience Listeners</h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#130538] border border-[#362168] text-slate-400">
            {audience.length} listeners
          </span>
        </div>
        <span className="text-xs text-slate-500">Live audience telemetry</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <th className="py-2.5 px-3">Listener Profile</th>
              <th className="py-2.5 px-3">Joined Time</th>
              <th className="py-2.5 px-3">Diamonds Gifted</th>
              {isLive && <th className="py-2.5 px-3 text-right">Moderation</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/50">
            {audience.map((member) => (
              <tr
                key={member.userId}
                className="hover:bg-[#2A1A50]/40 transition-colors"
              >
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={getImageUrl(member.avatar)}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover border border-[#362168]"
                    />
                    <div>
                      <div className="font-semibold text-white">
                        {member.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        @{member.username}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="py-2.5 px-3 text-slate-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>
                      {new Date(member.joinedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </td>

                <td className="py-2.5 px-3">
                  <DiamondAmount amount={member.diamondsGifted} size="sm" />
                </td>

                {isLive && (
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() =>
                        onKickAudience(member.userId, member.name)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[11px] font-semibold transition-colors"
                      title="Kick listener from room"
                    >
                      <UserX className="w-3 h-3" />
                      <span>Kick</span>
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
