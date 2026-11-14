import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, Search } from "lucide-react";
import { NotificationMenu } from "../NotificationMenu/NotificationMenu";
import { ProfileMenu } from "../ProfileMenu/ProfileMenu";
import { GlobalSearch } from "../GlobalSearch/GlobalSearch";
import { AppLogo } from "@/components/common/AppLogo";
import { getRouteTitleInfo } from "@/lib/routeTitles";

export interface NavbarProps {
  onToggleSidebar: () => void;
  onToggleMobileDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onToggleMobileDrawer }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const { title, category } = getRouteTitleInfo(location.pathname);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#362168] bg-[#1F1142]/90 px-3 sm:px-6 backdrop-blur-md gap-2 sm:gap-4 select-none">
        {/* Left Section: Toggle Buttons + Dynamic Page Title */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          {/* Mobile drawer toggle */}
          <button
            type="button"
            onClick={onToggleMobileDrawer}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-[#2A1A50] lg:hidden cursor-pointer shrink-0"
            aria-label="Toggle mobile menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop sidebar collapse toggle */}
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden lg:flex p-2 rounded-xl text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer shrink-0"
            aria-label="Toggle sidebar collapse"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile Logo on very small screens */}
          <div className="sm:hidden shrink-0">
            <AppLogo iconOnly size="sm" />
          </div>

          {/* Vertical divider */}
          <div className="hidden sm:block h-6 w-px bg-[#362168] mx-1 shrink-0" />

          {/* Dynamic Page Title & Category */}
          <div className="flex flex-col justify-center min-w-0">
            {/* {category && (
              <span className="text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider hidden sm:block leading-none mb-0.5">
                {category}
              </span>
            )} */}
            <h1 className="text-sm sm:text-base md:text-lg font-bold text-white tracking-tight leading-tight truncate">
              {title}
            </h1>
          </div>
        </div>

        {/* Middle Section: Larger Search Bar */}
        <div className="flex-1 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl mx-1 sm:mx-4">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#130538] border border-[#362168] hover:border-[#6DF8FB]/50 transition-all text-xs text-slate-400 hover:text-slate-200 shadow-inner cursor-pointer group"
          >
            <div className="flex items-center gap-2.5 truncate">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-[#6DF8FB] transition-colors shrink-0" />
              <span className="truncate">Search users, hosts, streams, transactions...</span>
            </div>
            <kbd className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#2A1A50] border border-[#362168] font-mono text-[10px] text-slate-300 shrink-0">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right Section: Notifications + Rich Profile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Notifications Dropdown */}
          <NotificationMenu />

          {/* Profile Menu (Avatar, Name, Email, Role) */}
          <ProfileMenu />
        </div>
      </header>

      {/* Global Command Dialog */}
      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};

export default Navbar;
