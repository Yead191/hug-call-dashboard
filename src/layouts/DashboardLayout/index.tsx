import React, { useState, Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { Navbar } from "./components/Navbar/Navbar";
import { MobileSidebar } from "./components/MobileSidebar/MobileSidebar";
import { Breadcrumbs } from "./components/Breadcrumbs/Breadcrumbs";
import { PageLoader } from "@/components/common/PageLoader";

export const DashboardLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#130538] text-slate-100">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex shrink-0">
        <Sidebar isCollapsed={isCollapsed} />
      </div>

      {/* Mobile Drawer */}
      <MobileSidebar
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar
          onToggleSidebar={() => setIsCollapsed((prev) => !prev)}
          onToggleMobileDrawer={() => setIsMobileOpen((prev) => !prev)}
        />

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 lg:px-8 bg-[#130538]">
          <div className="mb-4">
            <Breadcrumbs />
          </div>

          <Suspense fallback={<PageLoader message="Loading workspace..." />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
