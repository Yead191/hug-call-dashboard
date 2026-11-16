import React, { useState, Suspense, useRef, useLayoutEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { Navbar } from "./components/Navbar/Navbar";
import { MobileSidebar } from "./components/MobileSidebar/MobileSidebar";
import { PageLoader } from "@/components/common/PageLoader";

export const DashboardLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const mainRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navType = useNavigationType();
  const prevPathname = useRef(location.pathname);
  const scrollPositions = useRef<Map<string, number>>(new Map());

  // Record scroll position continuously as user scrolls inside viewport
  const handleScroll = () => {
    if (mainRef.current) {
      const top = mainRef.current.scrollTop;
      scrollPositions.current.set(location.key, top);
      scrollPositions.current.set(location.pathname, top);
    }
  };

  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    if (navType === "POP") {
      // User navigated back or forward: restore previous scroll offset
      const targetY =
        scrollPositions.current.get(location.key) ??
        scrollPositions.current.get(location.pathname) ??
        0;

      main.scrollTop = targetY;

      // Handle async/lazy loaded page content expansion
      let attempts = 0;
      const timer = setInterval(() => {
        attempts++;
        if (mainRef.current) {
          mainRef.current.scrollTop = targetY;
          if (mainRef.current.scrollTop >= targetY || attempts >= 8) {
            clearInterval(timer);
          }
        } else {
          clearInterval(timer);
        }
      }, 40);

      prevPathname.current = location.pathname;
      return () => clearInterval(timer);
    } else {
      // PUSH or REPLACE:
      // If moving to a different page, scroll to top immediately!
      if (prevPathname.current !== location.pathname) {
        main.scrollTop = 0;
      }
      prevPathname.current = location.pathname;
    }
  }, [location.key, location.pathname, navType]);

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

        {/* Content Viewport with Scroll Management */}
        <main
          ref={mainRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 bg-[#130538]"
        >
          <Suspense fallback={<PageLoader message="Loading workspace..." />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
