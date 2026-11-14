import React from "react";
import { Link, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Settings, User as UserIcon, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/routes/routePaths";

export const ProfileMenu: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const settingsRoute =
    role === "ADMIN" ? ROUTES.ACCOUNT_SETTINGS : ROUTES.SETTINGS;

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "HC";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex items-center gap-2.5 p-1 rounded-full hover:ring-2 hover:ring-[#6DF8FB]/40 transition-all cursor-pointer focus:outline-none"
        >
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-8 h-8 rounded-full object-cover border border-[#362168]"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#2A1A50] border border-[#362168] flex items-center justify-center text-xs font-bold text-[#6DF8FB]">
              {initials}
            </div>
          )}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[220px] rounded-xl border border-[#362168] bg-[#1F1142] p-2 shadow-2xl animate-in fade-in-0 zoom-in-95 text-sm"
        >
          <div className="px-2.5 py-2 border-b border-[#362168]/60 mb-1">
            <div className="font-semibold text-white leading-tight">
              {user?.fullName || "Administrator"}
            </div>
            <div className="text-xs text-slate-400 truncate mt-0.5">
              {user?.email || "admin@hugcall.com"}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]">
              <Shield className="w-3 h-3" />
              {role?.replace("_", " ")}
            </div>
          </div>

          <DropdownMenu.Item asChild>
            <Link
              to={settingsRoute}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer outline-none"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              Settings
            </Link>
          </DropdownMenu.Item>

          <DropdownMenu.Item asChild>
            <Link
              to={ROUTES.PROFILE_SETTINGS}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer outline-none"
            >
              <UserIcon className="w-4 h-4 text-slate-400" />
              Profile Details
            </Link>
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="h-px bg-[#362168] my-1" />

          <DropdownMenu.Item
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer outline-none font-medium"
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
