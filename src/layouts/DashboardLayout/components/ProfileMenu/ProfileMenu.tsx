import React from "react";
import { Link, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Settings, User as UserIcon, Shield, ChevronDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/routes/routePaths";
import { getImageUrl } from "@/lib/getImageUrl";

export const ProfileMenu: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const settingsRoute =
    role === "ADMIN" || role === "SUB_ADMIN" ? ROUTES.ACCOUNT_SETTINGS : ROUTES.SETTINGS;

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "HC";

  const formattedRole = role?.replace(/_/g, " ") || "USER";
  console.log(user);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex items-center gap-3 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-[#2A1A50] border border-transparent hover:border-[#362168] transition-all cursor-pointer focus:outline-none group select-none"
          aria-label="Open user profile menu"
        >
          {/* Avatar */}
          <div className="relative shrink-0">
            {user?.profilePath ? (
              <img
                src={getImageUrl(user?.profilePath)}
                alt={user.fullName}
                className="w-8 h-8 rounded-full object-cover border border-[#362168] group-hover:border-[#6DF8FB]/50 transition-colors"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#2A1A50] border border-[#362168] flex items-center justify-center text-xs font-bold text-[#6DF8FB] group-hover:border-[#6DF8FB]/50 transition-colors">
                {initials}
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#1F1142]" />
          </div>

          {/* User Details Side-by-Side (Name, Role, Email) */}
          <div className="hidden sm:flex flex-col text-left">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white leading-tight group-hover:text-[#6DF8FB] transition-colors truncate max-w-[120px] md:max-w-[160px]">
                {user?.fullName || "User"}
              </span>

              {/* Role Badge */}
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wide uppercase bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] shrink-0">
                {formattedRole}
              </span>
            </div>

            <span className="text-[11px] text-slate-400 leading-tight mt-0.5 truncate max-w-[140px] md:max-w-[190px]">
              {user?.email || "user@hugcall.com"}
            </span>
          </div>

          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors shrink-0" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[240px] rounded-2xl border border-[#362168] bg-[#1F1142] p-2 shadow-2xl animate-in fade-in-0 zoom-in-95 text-sm"
        >
          {/* Header info in dropdown */}
          <div className="px-3 py-2.5 border-b border-[#362168]/60 mb-1 bg-[#130538]/50 rounded-xl">
            <div className="font-semibold text-white leading-tight">{user?.fullName || "User"}</div>
            <div className="text-xs text-slate-400 truncate mt-0.5">
              {user?.email || "user@hugcall.com"}
            </div>
            {user?.agencyName && (
              <div className="text-[11px] text-[#A78BFA] font-medium mt-1">
                Agency: {user.agencyName}
              </div>
            )}
            <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]">
              <Shield className="w-3 h-3" />
              {formattedRole}
            </div>
          </div>

          {role !== "AGENCY" && (
            <DropdownMenu.Item asChild>
              <Link
                to={settingsRoute}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer outline-none text-xs font-medium"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Settings
              </Link>
            </DropdownMenu.Item>
          )}

          <DropdownMenu.Item asChild>
            <Link
              to={ROUTES.PROFILE_SETTINGS}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer outline-none text-xs font-medium"
            >
              <UserIcon className="w-4 h-4 text-slate-400" />
              Profile Details
            </Link>
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="h-px bg-[#362168] my-1" />

          <DropdownMenu.Item
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer outline-none text-xs font-semibold"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            Log out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};

export default ProfileMenu;
