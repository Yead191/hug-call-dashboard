import React from "react";
import { useAuth } from "@/hooks/useAuth";

export const DashboardHeader: React.FC = () => {
  const { user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const displayName = user?.fullName || "Admin";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <span>{getGreeting()}, {displayName}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 font-normal">
          Here's what's happening on your platform today.
        </p>
      </div>
    </div>
  );
};

export default DashboardHeader;
