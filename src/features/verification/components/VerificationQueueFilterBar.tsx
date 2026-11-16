import React from "react";
import { Search } from "lucide-react";
import { VerificationQueueTab } from "../types/verification.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DocumentType } from "@/features/shared/types";

interface VerificationQueueFilterBarProps {
  activeTab: VerificationQueueTab;
  onTabChange: (tab: VerificationQueueTab) => void;
  search: string;
  onSearchChange: (val: string) => void;
  documentTypeFilter: DocumentType | "ALL";
  onDocumentTypeChange: (val: DocumentType | "ALL") => void;
  counts: Record<VerificationQueueTab, number>;
}

export const VerificationQueueFilterBar: React.FC<VerificationQueueFilterBarProps> = ({
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  documentTypeFilter,
  onDocumentTypeChange,
  counts,
}) => {
  const tabs: { id: VerificationQueueTab; label: string }[] = [
    { id: "ALL", label: "All Pending" },
    { id: "AGENCY", label: "Agencies" },
    { id: "HOST", label: "Hosts" },
    { id: "UNDERAGE", label: "Underage (<18)" },
  ];

  return (
    <div className="space-y-4">
      {/* Tabs Row */}
      <div className="flex items-center gap-2 border-b border-[#362168] overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = counts[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
                isActive
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  isActive
                    ? "bg-[#6DF8FB] text-[#130538]"
                    : "bg-[#1F1142] text-slate-400 border border-[#362168]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Document Filter Row */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-md">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, code, email..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-xs bg-[#130538] border border-[#362168] focus:border-[#6DF8FB] rounded-xl text-white placeholder-slate-500 focus:outline-none transition-colors"
          />
        </div>

        <div className="w-48">
          <Select
            value={documentTypeFilter}
            onValueChange={(val) => onDocumentTypeChange(val as DocumentType | "ALL")}
          >
            <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200">
              <SelectValue placeholder="All Documents" />
            </SelectTrigger>
            <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
              <SelectItem value="ALL">All Document Types</SelectItem>
              <SelectItem value="NID">National ID (NID)</SelectItem>
              <SelectItem value="PASSPORT">Passport</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
