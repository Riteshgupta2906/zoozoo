"use client";

import { usePathname } from "next/navigation";
import React from "react";
import Sidebar from "./Sidebar";
import { Toaster } from "react-hot-toast";
import { ChevronRight, RefreshCw } from "lucide-react";
import { RefreshProvider, useRefresh } from "../context/RefreshContext";

function RefreshToggle() {
  const { autoRefresh, setAutoRefresh } = useRefresh();

  return (
    <button
      onClick={() => setAutoRefresh(!autoRefresh)}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        autoRefresh
          ? "bg-blue-50 text-blue-700 border border-blue-200"
          : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
      }`}
    >
      <RefreshCw
        className={`w-3.5 h-3.5 ${autoRefresh ? "animate-spin" : ""}`}
      />
      {autoRefresh ? "Auto-Refresh On" : "Auto-Refresh Off"}
    </button>
  );
}

function ClientContent({ children }) {
  const pathname = usePathname();
  const isRoomPage = pathname.startsWith("/rooms") || pathname === "/room";
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  // Check if we are on a stats page using regex or startsWith
  // Pattern: /app/stats/[sessionId] -> /stats/xyz
  const isStatsPage = pathname.startsWith("/stats/");

  if (isRoomPage) {
    return (
      <>
        <Toaster />
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
      <Toaster />
      {/* <Sidebar
        isCollapsed={isCollapsed}
        toggleSidebar={() => setIsCollapsed(!isCollapsed)}
      /> */}
      {/* <div className={`${isCollapsed ? 'ml-20' : 'ml-64'} flex flex-col min-h-screen transition-all duration-300`}>
        {/* Breadcrumb Header */}
      {/* <header className="sticky top-0 z-10 bg-white/50 backdrop-blur-md border-b border-slate-200 px-8 py-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <span className="text-slate-500">Meet</span>
                    {pathname.split('/').filter(Boolean).map((segment, index) => (
                    <React.Fragment key={index}>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-900 capitalize">
                        {decodeURIComponent(segment)}
                        </span>
                    </React.Fragment>
                    ))}
                </div>

                {isStatsPage && <RefreshToggle />}
          </div>
        </header> */}

      {/* <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-sm py-5 mt-auto">
          <div className="w-full px-8 text-center text-slate-600">
            <p className="text-sm">
              <span className="text-slate-700 font-semibold">
                Microland Zero AI
              </span>
            </p>
          </div>
        </footer>
      </div> */}
    </div>
  );
}

export default function ClientLayout({ children }) {
  return (
    <RefreshProvider>
      <ClientContent>{children}</ClientContent>
    </RefreshProvider>
  );
}
