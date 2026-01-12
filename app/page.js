"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import {
  encodePassphrase,
  generateRoomId,
  randomString,
} from "@/lib/client-utils";
import { Calendar, Video, Settings, VideoIcon } from "lucide-react";
import Link from "next/link";

export default function Page() {
  const router = useRouter();
  const [e2ee, setE2ee] = useState(false);
  const [sharedPassphrase, setSharedPassphrase] = useState(randomString(64));

  const startInstantMeeting = () => {
    if (e2ee) {
      router.push(
        `/rooms/${generateRoomId()}#${encodePassphrase(sharedPassphrase)}`
      );
    } else {
      router.push(`/rooms/${generateRoomId()}`);
    }
  };

  return (
    <main className="pt-16   min-h-screen flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1">
        {/* Welcome Header */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <VideoIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800 mb-1">
                Welcome to MLZero Interview Portal
              </h1>
              <p className="text-slate-600">
                Conduct AI-powered interviews with advanced video conferencing
                technology
              </p>
            </div>
          </div>
        </div>

        {/* Instant Meeting Card */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-sm">
              <Video className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-800 mb-1">
                Start Instant Meeting
              </h2>
              <p className="text-slate-600 text-sm">
                Launch a quick interview session immediately or schedule one for
                later
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Security Options */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
                <input
                  id="use-e2ee"
                  type="checkbox"
                  checked={e2ee}
                  onChange={(ev) => setE2ee(ev.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 focus:ring-offset-0"
                />
                <label
                  htmlFor="use-e2ee"
                  className="text-slate-700 font-medium text-sm flex-1 cursor-pointer"
                >
                  Enable end-to-end encryption
                </label>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-medium">
                  Recommended
                </span>
              </div>

              {e2ee && (
                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 space-y-2.5">
                  <label
                    htmlFor="passphrase"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Encryption Passphrase
                  </label>
                  <input
                    id="passphrase"
                    type="password"
                    value={sharedPassphrase}
                    onChange={(ev) => setSharedPassphrase(ev.target.value)}
                    className="w-full px-4 py-2.5 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-sm"
                  />
                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <span className="text-indigo-500 mt-0.5">ℹ️</span>
                    Share this passphrase securely with participants before the
                    meeting
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={startInstantMeeting}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-semibold py-3.5 px-6 rounded-xl shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 transition-all duration-200 flex items-center justify-center gap-2.5"
              >
                <Video className="w-5 h-5" />
                Start Instant Meeting
              </button>

              <Link
                href="/schedule"
                className="flex-1 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-3.5 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2.5 border border-slate-300"
              >
                <Calendar className="w-5 h-5" />
                Schedule Meeting
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats or Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 bg-gradient-to-br from-indigo-100 to-indigo-50 group-hover:from-indigo-200 group-hover:to-indigo-100 rounded-xl flex items-center justify-center transition-colors">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-slate-800">Schedule</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Plan interviews in advance with smart calendar integration
            </p>
          </div>

          <div className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 bg-gradient-to-br from-emerald-100 to-emerald-50 group-hover:from-emerald-200 group-hover:to-emerald-100 rounded-xl flex items-center justify-center transition-colors">
                <Video className="w-5 h-5 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-slate-800">View Meetings</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Access past and upcoming interview sessions with recordings
            </p>
          </div>

          <div className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 bg-gradient-to-br from-blue-100 to-blue-50 group-hover:from-blue-200 group-hover:to-blue-100 rounded-xl flex items-center justify-center transition-colors">
                <Settings className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-800">Settings</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Configure your interview preferences and notification options
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
