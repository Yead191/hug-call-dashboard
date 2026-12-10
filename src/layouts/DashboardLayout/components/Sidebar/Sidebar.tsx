import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { NAVIGATION_ITEMS, NavItemConfig } from "@/config/navigation.config";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";
import { cn } from "@/lib/utils";

export interface SidebarProps {
  isCollapsed: boolean;
  className?: string;
  onItemClick?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  className,
  onItemClick,
}) => {
  const { user, hasRole, hasAnyPermission, hasAdminPageAccess, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onItemClick?.();
    navigate(ROUTES.LOGIN);
  };

  // Filter items accessible to the current user
  const accessibleItems = NAVIGATION_ITEMS.filter((item) => {
    if (item.superAdminOnly && user?.role !== "SUPER_ADMIN") return false;
    if (
      item.allowedRoles &&
      !hasRole(item.allowedRoles) &&
      !hasAdminPageAccess(item.path)
    ) {
      return false;
    }
    if (item.requiredPermissions && !hasAnyPermission(item.requiredPermissions)) {
      return false;
    }
    return true;
  });

  // Group items by item.group
  const groups = accessibleItems.reduce((acc, item) => {
    const groupName = item.group || "MAIN";
    if (!acc[groupName]) {
      acc[groupName] = [];
    }
    acc[groupName].push(item);
    return acc;
  }, {} as Record<string, NavItemConfig[]>);

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-[#1F1142] border-r border-[#2D1A56] transition-all duration-300 z-40 select-none",
        isCollapsed ? "w-20" : "w-64",
        className
      )}
    >
      {/* Brand Logo Header */}
      <div className="flex h-16 items-center px-5 border-b border-[#2D1A56] shrink-0">
        <AppLogo iconOnly={isCollapsed} size="md" />
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {Object.entries(groups).map(([groupTitle, items]) => (
          <div key={groupTitle} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 py-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {groupTitle}
              </div>
            )}

            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onItemClick}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all group relative",
                      isActive
                        ? "bg-[#2A1A50] text-[#6DF8FB] shadow-md border border-[#362168]"
                        : "text-slate-300 hover:text-white hover:bg-[#2A1A50]/50"
                    )
                  }
                  title={isCollapsed ? item.title : undefined}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={cn(
                          "w-4 h-4 shrink-0 transition-colors",
                          isActive
                            ? "text-[#6DF8FB]"
                            : "text-slate-400 group-hover:text-slate-200"
                        )}
                      />
                      {!isCollapsed && (
                        <span className="truncate">{item.title}</span>
                      )}
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#6DF8FB]" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Tenant Scope Indicator (if agency) */}
      {user?.agencyName && !isCollapsed && (
        <div className="p-3 mx-3 mb-2 rounded-xl bg-[#130538] border border-[#362168] text-[11px] shrink-0">
          <span className="text-slate-400 block font-normal">Agency Scope:</span>
          <span className="text-white font-semibold truncate block mt-0.5">
            {user.agencyName}
          </span>
        </div>
      )}

      {/* Bottom Logout Action Button */}
      <div className="p-3 border-t border-[#2D1A56] shrink-0 bg-[#1F1142]">
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer group",
            "text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30",
            isCollapsed && "justify-center px-0"
          )}
          title={isCollapsed ? "Log out" : undefined}
          aria-label="Log out"
        >
          <LogOut className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
          {!isCollapsed && <span>Log out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
