"use client";

import React from "react";
import { Calendar, Video, Settings, Home, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { id: "home", label: "Home", icon: Home, href: "/" },
    { id: "schedule", label: "Schedule", icon: Calendar, href: "/schedule" },
    { id: "meetings", label: "View Meetings", icon: Video, href: "/meetings" },
    { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-50 to-gray-50 border-r border-slate-200 shadow-sm flex flex-col justify-between">
      <div>
        <div className="p-6">
          {/* Logo Section */}
          <div className="mb-8 pb-6 border-b border-slate-200">
            <div className="flex items-center justify-center mb-3">
              {/* Replace with your logo */}
              <div className="w-full rounded-xl flex items-center justify-center ">
                <Image
                  src="/logo.png"
                  alt="Microland Zero"
                  width={60}
                  height={60}
                  className="object-contain"
                />
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-base font-semibold text-slate-800">
                AI Interview Portal
              </h1>
              <p className="text-xs text-slate-500">Powered by Intelligence</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-md shadow-indigo-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-xl border border-indigo-100">
          <p className="text-xs text-slate-600 mb-1.5 font-medium">
            Need assistance?
          </p>
          <button className="text-sm text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
            Contact Support →
          </button>
        </div>

        {/* User Profile Section */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200 shadow-sm">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">Ritesh Gupta</p>
            <p className="text-xs text-slate-500">Recruiter</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
