import React, { useState } from "react";
import { Menu, Search } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { NotificationMenu } from "../NotificationMenu/NotificationMenu";
import { ProfileMenu } from "../ProfileMenu/ProfileMenu";
import { GlobalSearch } from "../GlobalSearch/GlobalSearch";
import { AppLogo } from "@/components/common/AppLogo";

export interface NavbarProps {
  onToggleSidebar: () => void;
  onToggleMobileDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onToggleMobileDrawer,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { role, user } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#362168] bg-[#1F1142]/85 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          {/* Mobile drawer toggle */}
          <button
            type="button"
            onClick={onToggleMobileDrawer}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#2A1A50] lg:hidden cursor-pointer"
            aria-label="Toggle mobile menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden lg:flex p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#2A1A50] cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile Logo */}
          <div className="lg:hidden">
            <AppLogo size="sm" />
          </div>

          {/* Global search trigger */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="hidden sm:flex items-center gap-2 pl-3 pr-4 py-1.5 rounded-lg bg-[#130538] border border-[#362168] text-xs text-slate-400 hover:text-slate-200 hover:border-[#6DF8FB]/40 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>Search platform...</span>
            <kbd className="ml-2 px-1.5 py-0.5 rounded bg-[#2A1A50] border border-[#362168] font-mono text-[10px] text-slate-300">
              Ctrl K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Role badge */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#130538] border border-[#362168] text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-[#6DF8FB]" />
            <span className="font-semibold text-white">
              {role?.replace("_", " ")}
            </span>
            {user?.agencyName && (
              <span className="text-slate-400">({user.agencyName})</span>
            )}
          </div>

          {/* Notifications */}
          <NotificationMenu />

          {/* Profile */}
          <ProfileMenu />
        </div>
      </header>

      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};

export default Navbar;
