import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Download,
  RotateCcw,
  Check,
  Radio,
  ShieldAlert,
} from "lucide-react";
import {
  PartyRoomFilterState,
  PartyRoomTab,
  PartyRoomColumnVisibility,
  PartyRoomCategory,
} from "../../../types/partyRoom.types";

interface PartyRoomFilterBarProps {
  filter: PartyRoomFilterState;
  columnVisibility: PartyRoomColumnVisibility;
  onFilterChange: (patch: Partial<PartyRoomFilterState>) => void;
  onToggleColumn: (col: keyof PartyRoomColumnVisibility) => void;
  onExportCsv: () => void;
  onRefresh: () => void;
  totalCount: number;
}

const CATEGORIES: PartyRoomCategory[] = [
  "Music Lounge",
  "Friends Zone",
  "Gaming Club",
  "Night Talk",
  "Karaoke",
  "Dating & Chill",
  "Community Q&A",
];

export const PartyRoomFilterBar: React.FC<PartyRoomFilterBarProps> = ({
  filter,
  columnVisibility,
  onFilterChange,
  onToggleColumn,
  onExportCsv,
  onRefresh,
  totalCount,
}) => {
  const [showColumnsMenu, setShowColumnsMenu] = useState(false);

  const TABS: { id: PartyRoomTab; label: string; icon?: React.ReactNode }[] = [
    { id: "ALL", label: "All Rooms" },
    {
      id: "LIVE",
      label: "Active Now",
      icon: <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />,
    },
    {
      id: "REPORTED",
      label: "Reported",
      icon: <ShieldAlert className="w-3 h-3 text-rose-400" />,
    },
    { id: "ENDED", label: "Ended" },
    { id: "TERMINATED", label: "Terminated" },
  ];

  return (
    <div className="space-y-3">
      {/* Tabs Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#362168] pb-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#130538] border border-[#362168]">
          {TABS.map((tab) => {
            const isActive = filter.tab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onFilterChange({ tab: tab.id, page: 1 })}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20 font-bold"
                    : "text-slate-400 hover:text-white hover:bg-[#1F1142]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Found</span>
          <span className="font-bold text-white bg-[#1F1142] px-2 py-0.5 rounded border border-[#362168]">
            {totalCount}
          </span>
          <span>rooms</span>
        </div>
      </div>

      {/* Controls Bar: Search, Category, Privacy, Columns, Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Search input */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filter.search}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            placeholder="Search room title, room ID, host name or @username..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] transition-colors"
          />
        </div>

        {/* Middle: Category & Privacy select */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={filter.category}
            onChange={(e) => onFilterChange({ category: e.target.value, page: 1 })}
            className="px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-slate-300 focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Privacy Filter */}
          <select
            value={filter.privacy}
            onChange={(e) => onFilterChange({ privacy: e.target.value, page: 1 })}
            className="px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-slate-300 focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
          >
            <option value="ALL">All Privacy</option>
            <option value="PUBLIC">Public</option>
            <option value="PASSWORD_PROTECTED">Password Protected</option>
            <option value="AGENCY_EXCLUSIVE">Agency Exclusive</option>
          </select>
        </div>

        {/* Right: Columns Toggle & CSV Export */}
        <div className="flex items-center gap-2">
          {/* Columns menu */}
          <div className="relative">
            <button
              onClick={() => setShowColumnsMenu((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white hover:border-[#6DF8FB]/40 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6DF8FB]" />
              <span>Columns</span>
            </button>

            {showColumnsMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowColumnsMenu(false)} />
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#130538] border border-[#362168] p-2 shadow-2xl z-50 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">
                    Toggle Columns
                  </div>
                  {(
                    [
                      { key: "room", label: "Room" },
                      { key: "host", label: "Host" },
                      { key: "participants", label: "Participants" },
                      { key: "diamonds", label: "Diamonds" },
                      { key: "privacy", label: "Privacy Mode" },
                      { key: "status", label: "Status" },
                      { key: "actions", label: "Actions" },
                    ] as { key: keyof PartyRoomColumnVisibility; label: string }[]
                  ).map((col) => (
                    <button
                      key={col.key}
                      onClick={() => onToggleColumn(col.key)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-[#1F1142] hover:text-white transition-colors text-left"
                    >
                      <span>{col.label}</span>
                      {columnVisibility[col.key] && (
                        <Check className="w-3.5 h-3.5 text-[#6DF8FB]" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Export CSV */}
          <button
            onClick={onExportCsv}
            title="Export CSV"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white hover:border-[#6DF8FB]/40 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {/* Refresh */}
          <button
            onClick={onRefresh}
            title="Refresh List"
            className="p-2 rounded-xl bg-[#1F1142] border border-[#362168] text-slate-400 hover:text-white hover:border-[#6DF8FB]/40 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
