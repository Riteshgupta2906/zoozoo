"use client";

import React from "react";
import { Calendar, Video, Settings, Home, User, ArrowLeftToLine, ArrowRightToLine ,DoorClosed,DoorOpen} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

export default function Sidebar({ isCollapsed, toggleSidebar }) {
  const pathname = usePathname();

  const menuItems = [
    { id: "home", label: "Home", icon: Home, href: "/" },
    { id: "schedule", label: "Schedule", icon: Calendar, href: "/schedule" },
    { id: "meetings", label: "View Meetings", icon: Video, href: "/meetings" },
    { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
  ];

  return (
    <aside 
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-slate-50 to-gray-50 border-r border-slate-200 shadow-sm flex flex-col justify-between transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex-1 flex flex-col">
        <div className={`flex-1 ${isCollapsed ? 'p-3' : 'p-6'}`}>
          {/* Logo Section - Only visible when expanded */}
          {!isCollapsed && (
            <div className="mb-8 pb-6 border-b border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <div className="rounded-xl flex items-center justify-center transition-all duration-300">
                  <Image
                    src="/logo.png"
                    alt="Microland Zero"
                    width={60}
                    height={60}
                    className="object-contain"
                    priority
                  />
                </div>
                <button
                  onClick={toggleSidebar}
                  className="p-1.5 bg-white border border-slate-200 rounded-lg shadow-sm text-slate-500 hover:text-slate-800 hover:shadow-md transition-all cursor-pointer"
                  aria-label="Collapse sidebar"
                >
                  <ArrowLeftToLine size={16} />
                </button>
              </div>
              
              <div className="">
                <h1 className="text-base font-semibold text-slate-800 whitespace-nowrap overflow-hidden">
                  AI Interview Portal
                </h1>
               
              </div>
            </div>
          )}
            
          {/* Nav Menu */}
          <nav className="space-y-1.5">
            {/* Expand Button - Only visible when collapsed, aligned with menu icons */}
            {isCollapsed && (
              <button
                onClick={toggleSidebar}
                className="w-full flex items-center justify-center px-4 py-3 rounded-xl transition-all duration-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 group relative"
                aria-label="Expand sidebar"
              >
                <ArrowRightToLine className="w-5 h-5 min-w-[20px]" />
                
                {/* Tooltip */}
                {/* <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  Expand
                </span> */}
              </button>
            )}

            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-md shadow-indigo-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon className="w-5 h-5 min-w-[20px]" />
                  {!isCollapsed && <span className="font-medium text-sm whitespace-nowrap overflow-hidden">{item.label}</span>}
                  
                  {/* Tooltip for collapsed state */}
                  {isCollapsed && (
                    <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Section */}
      <div className={`space-y-4 ${isCollapsed ? 'p-3' : 'p-6'}`}>
        {/* Support Card - Only show when expanded */}
        {!isCollapsed && (
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-xl border border-indigo-100">
            <p className="text-xs text-slate-600 mb-1.5 font-medium">
              Need assistance?
            </p>
            <button className="text-sm text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
              Contact Support →
            </button>
          </div>
        )}

        {/* User Profile Section */}
        {isCollapsed ? (
          // Collapsed state - just the icon without box
          <div 
            className="flex justify-center group relative"
          >
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-200 transition-colors">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            
            {/* Tooltip */}
            <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
              Ritesh Gupta - Recruiter
            </span>
          </div>
        ) : (
          // Expanded state - full profile with box
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm">
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800 truncate">Ritesh Gupta</p>
              <p className="text-xs text-slate-500 truncate">Recruiter</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}