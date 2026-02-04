"use client";

import React, { useState } from "react";
import {
  Calendar,
  Video,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
  CheckCircle,
  AlertCircle,
  Zap,
  Mic,
  Volume2,
  Brain,
  ChevronRight,
  Settings,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";

export default function Page() {
  // Dummy data for stats
  const stats = [
    {
      label: "Scheduled Meetings",
      value: "24",
      change: "+12%",
      icon: Calendar,
      color: "indigo",
      trend: "up",
    },
    {
      label: "Completed Interviews",
      value: "156",
      change: "+8%",
      icon: CheckCircle,
      color: "emerald",
      trend: "up",
    },
    {
      label: "Total Interview Time",
      value: "42.5h",
      change: "+15%",
      icon: Clock,
      color: "blue",
      trend: "up",
    },
    {
      label: "Total Cost",
      value: "$1,248",
      change: "-5%",
      icon: DollarSign,
      color: "violet",
      trend: "down",
    },
  ];

  const upcomingMeetings = [
    {
      id: 1,
      candidate: "Sarah Johnson",
      position: "Senior Frontend Developer",
      time: "Today, 2:00 PM",
      duration: "45 min",
      status: "upcoming",
    },
    {
      id: 2,
      candidate: "Michael Chen",
      position: "Backend Engineer",
      time: "Today, 4:30 PM",
      duration: "60 min",
      status: "upcoming",
    },
    {
      id: 3,
      candidate: "Emily Rodriguez",
      position: "Full Stack Developer",
      time: "Tomorrow, 10:00 AM",
      duration: "45 min",
      status: "scheduled",
    },
  ];

  const [llmModel, setLlmModel] = useState("GPT-4o");
  const [sttModel, setSttModel] = useState("Whisper Large v3");
  const [ttsModel, setTtsModel] = useState("ElevenLabs Turbo v2");

  return (
    <main className="pt-8 px-8 min-h-screen pb-4">
      <div className=" mx-auto w-full">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Welcome back, Ritesh! 👋
          </h1>
          <p className="text-slate-600">
            Here's what's happening with your interviews today
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-12 h-12 bg-gradient-to-br from-${stat.color}-100 to-${stat.color}-50 rounded-xl flex items-center justify-center`}
                  >
                    <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      stat.trend === "up"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-1">
                  {stat.value}
                </h3>
                <p className="text-sm text-slate-600">{stat.label}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Meetings */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-lg flex items-center justify-center">
                    <Video className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">
                      Upcoming Meetings
                    </h2>
                    <p className="text-xs text-slate-600">
                      Next 3 scheduled interviews
                    </p>
                  </div>
                </div>
                <Link
                  href="/meetings"
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
                >
                  View All
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingMeetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="p-6 hover:bg-slate-50 transition-colors group cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-slate-800">
                          {meeting.candidate}
                        </h3>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            meeting.status === "upcoming"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {meeting.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">
                        {meeting.position}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {meeting.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          {meeting.duration}
                        </span>
                      </div>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-2 rounded-lg">
                      <PlayCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <Link
                href="/schedule"
                className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md shadow-indigo-200 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Schedule New Meeting
              </Link>
            </div>
          </div>

          {/* AI Models Configuration */}
          <div className="space-y-6">
            {/* Current Models */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-100 to-violet-50 rounded-lg flex items-center justify-center">
                    <Settings className="w-5 h-5 text-violet-600" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800">
                    AI Configuration
                  </h2>
                </div>
                <p className="text-xs text-slate-600 ml-[52px]">
                  Current models in use
                </p>
              </div>

              <div className="p-6 space-y-4">
                {/* LLM Model */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                    <Brain className="w-4 h-4 text-indigo-600" />
                    Language Model (LLM)
                  </label>
                  <select
                    value={llmModel}
                    onChange={(e) => setLlmModel(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-sm font-medium text-slate-700"
                  >
                    <option>GPT-4o</option>
                    <option>GPT-4 Turbo</option>
                    <option>Claude 3.5 Sonnet</option>
                    <option>Claude 3 Opus</option>
                    <option>Gemini 1.5 Pro</option>
                  </select>
                </div>

                {/* STT Model */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                    <Mic className="w-4 h-4 text-emerald-600" />
                    Speech-to-Text (STT)
                  </label>
                  <select
                    value={sttModel}
                    onChange={(e) => setSttModel(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white text-sm font-medium text-slate-700"
                  >
                    <option>Whisper Large v3</option>
                    <option>Whisper Medium</option>
                    <option>Azure Speech</option>
                    <option>Google Speech-to-Text</option>
                    <option>Deepgram Nova-2</option>
                  </select>
                </div>

                {/* TTS Model */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                    <Volume2 className="w-4 h-4 text-blue-600" />
                    Text-to-Speech (TTS)
                  </label>
                  <select
                    value={ttsModel}
                    onChange={(e) => setTtsModel(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm font-medium text-slate-700"
                  >
                    <option>ElevenLabs Turbo v2</option>
                    <option>ElevenLabs Multilingual v2</option>
                    <option>Azure Neural TTS</option>
                    <option>Google WaveNet</option>
                    <option>Amazon Polly Neural</option>
                  </select>
                </div>

                <button className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" />
                  Apply Changes
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-indigo-100 p-6">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-600" />
                Quick Actions
              </h3>
              <div className="space-y-2">
                <Link
                  href="/meetings"
                  className="block w-full text-left px-4 py-2.5 bg-white hover:bg-indigo-50 rounded-lg transition-colors text-sm font-medium text-slate-700 border border-slate-200"
                >
                  View All Meetings
                </Link>
                <Link
                  href="/settings"
                  className="block w-full text-left px-4 py-2.5 bg-white hover:bg-indigo-50 rounded-lg transition-colors text-sm font-medium text-slate-700 border border-slate-200"
                >
                  Advanced Settings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}