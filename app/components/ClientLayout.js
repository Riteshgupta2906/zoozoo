"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import { Toaster } from "react-hot-toast";

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const isRoomPage = pathname.startsWith("/rooms") || pathname === "/room";

  if (isRoomPage) {
    return <><Toaster />{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
      <Toaster />
      <Sidebar />
      <div className="ml-64 flex flex-col min-h-screen">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-sm py-5 mt-auto">
          <div className="w-full px-8 text-center text-slate-600">
            <p className="text-sm">
              <span className="text-slate-700 font-semibold">
                Microland Zero AI
              </span>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
