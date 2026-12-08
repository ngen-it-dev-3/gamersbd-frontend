"use client";

import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";

const LayoutContent: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  const isSidebarWide = isExpanded || isHovered;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar + mobile backdrop */}
      <div>
        <AppSidebar />
        <Backdrop />
      </div>

      {/* Main content area — offset by sidebar width on desktop */}
      <div
        className={`flex min-h-screen flex-1 flex-col transition-[margin] duration-300 ease-in-out will-change-[margin] ${isSidebarWide ? "lg:ml-[290px]" : "lg:ml-[90px]"
          } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />

        {/* Page content */}
        <main className="flex-1">
          <div className="mx-auto w-full p-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <SidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  );
};

export default AppLayout;