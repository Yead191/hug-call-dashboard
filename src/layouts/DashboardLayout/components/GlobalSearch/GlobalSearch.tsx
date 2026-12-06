import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { Search, User, Video, Shield, ArrowRight, X } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";
import { useAuth } from "@/hooks/useAuth";

export interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Parent triggers opening
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const quickLinks = [
    ...(user?.role === "SUPER_ADMIN" || user?.role === "SUB_ADMIN"
      ? [{ label: "User Management", path: ROUTES.USERS, icon: User, category: "Navigation" }]
      : []),
    { label: "Live Streaming", path: ROUTES.LIVE_STREAMS, icon: Video, category: "Navigation" },
    { label: "Withdrawal Approvals", path: ROUTES.WITHDRAWALS, icon: Shield, category: "Navigation" },
  ];

  const handleSelect = (path: string) => {
    onClose();
    setQuery("");
    navigate(path);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm animate-in fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[25%] z-50 w-full max-w-xl translate-x-[-50%] border border-[#362168] bg-[#1F1142] shadow-2xl rounded-2xl overflow-hidden duration-200">
          <div className="flex items-center px-4 border-b border-[#362168]">
            <Search className="w-5 h-5 text-slate-400 mr-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search across users, hosts, streams, or pages... (ESC to close)"
              className="w-full py-4 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto p-3 space-y-1">
            <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Shortcuts
            </div>
            {quickLinks.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleSelect(item.path)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-[#2A1A50] hover:text-[#6DF8FB] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-md bg-[#130538] text-slate-400 group-hover:text-[#6DF8FB]">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span>{item.label}</span>
                </div>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>

          <div className="px-4 py-2.5 bg-[#130538] border-t border-[#362168] flex items-center justify-between text-[11px] text-slate-400">
            <span>Navigation shortcut</span>
            <div className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#2A1A50] border border-[#362168] font-mono text-slate-300">
                ESC
              </kbd>
              <span>to exit</span>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default GlobalSearch;
