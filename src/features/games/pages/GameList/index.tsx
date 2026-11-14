import React from "react";
import { Gamepad2, Play, Flame } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";

const MOCK_GAMES = [
  {
    id: "gm-01",
    name: "Lucky Wheel Spin",
    category: "Casual Mini-Game",
    activePlayers: 4890,
    dailyDiamondsTurnover: 1450000,
    status: "ACTIVE",
    icon: Flame,
  },
  {
    id: "gm-02",
    name: "Treasure Hunt Quest",
    category: "Interactive Room Game",
    activePlayers: 2940,
    dailyDiamondsTurnover: 890000,
    status: "ACTIVE",
    icon: Gamepad2,
  },
  {
    id: "gm-03",
    name: "Battle Arena PK",
    category: "Streamer vs Streamer",
    activePlayers: 8410,
    dailyDiamondsTurnover: 3200000,
    status: "ACTIVE",
    icon: Play,
  },
];

export const GameListPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Interactive Platform Games"
        description="Monitor stream interactive mini-games, gift multipliers, diamond turnover, and player engagement."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_GAMES.map((game) => (
          <div
            key={game.id}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4 hover:border-[#6DF8FB]/40 transition-all"
          >
            <div className="p-3 rounded-xl bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] w-fit">
              <game.icon className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {game.name}
              </h3>
              <p className="text-xs text-slate-400">{game.category}</p>
            </div>

            <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Active Players:</span>
                <span className="font-bold text-white">{game.activePlayers.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Daily Diamonds:</span>
                <span className="font-bold text-[#6DF8FB]">
                  {game.dailyDiamondsTurnover.toLocaleString()} 💎
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GameListPage;
