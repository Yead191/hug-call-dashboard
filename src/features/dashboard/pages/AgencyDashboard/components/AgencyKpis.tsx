import React from "react";
import { Gem, Radio, Users, Wallet } from "lucide-react";
import { AgencyOverview, formatBdt } from "../overview";

export const AgencyKpis: React.FC<{ data: AgencyOverview }> = ({ data }) => {
  const cards = [
    { title: "Hosts", value: data.hosts.toLocaleString("en-US"), note: "On your roster", icon: Users, tone: "text-indigo-300 bg-indigo-500/15" },
    { title: "Live now", value: data.liveNow.toLocaleString("en-US"), note: "Broadcasting", icon: Radio, tone: "text-emerald-300 bg-emerald-500/15" },
    { title: "Diamonds sold", value: data.diamondsSold.toLocaleString("en-US"), note: "Sold by this agency", icon: Gem, tone: "text-amber-300 bg-amber-500/15" },
    { title: "Commission", value: formatBdt(data.commissionBdt), note: `${formatBdt(data.withdrawableBdt)} ready to withdraw`, icon: Wallet, tone: "text-[#6DF8FB] bg-[#6DF8FB]/10" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${card.tone}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="mt-4 text-xs text-slate-400">{card.title}</p>
            <p className="text-2xl font-bold text-white tracking-tight">{card.value}</p>
            <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
          </div>
        );
      })}
    </div>
  );
};
