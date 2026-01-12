"use client";

import React, { useEffect, useState } from "react";
import {
  Video,
  Calendar,
  Loader2,
  ExternalLink,
  Clock,
  Info,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { checkSessionsBatch } from "@/app/actions/session";
import { BarChart3 } from "lucide-react";

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availableStats, setAvailableStats] = useState({});
  const router = useRouter();

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await fetch("/api/meeting");
        if (!res.ok) throw new Error("Failed to fetch meetings");
        const data = await res.json();
        setMeetings(data);

        // Check for stats availability
        const sessionIds = data.map(m => m.sessionId).filter(Boolean);
        if (sessionIds.length > 0) {
            const statsMap = await checkSessionsBatch(sessionIds);
            setAvailableStats(statsMap);
        }
      } catch (error) {
        console.error("Error fetching meetings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetings();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <main className="pt-10 ">
      <div className=" mx-auto px-6 w-full">
        {/* Header */}
        <div className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">
              My Interview Sessions
            </h1>
            <p className="text-slate-600">
              Track and manage all your interview sessions in one place
            </p>
          </div>
          <Link
            href="/schedule"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-indigo-200"
          >
            <Calendar className="w-4 h-4" />
            Schedule New
          </Link>
        </div>

        {/* Content */}
        {meetings.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Video className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">
              No meetings found
            </h3>
            <p className="text-slate-500 mb-6">
              You haven't conducted any interview sessions yet.
            </p>
            <Link
              href="/"
              className="text-indigo-600 font-medium hover:text-indigo-700 hover:underline"
            >
              Start an instant meeting →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Sr. No
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Topic
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Job Description
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Session ID
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Candidate
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {meetings.map((meeting, index) => (
                    <tr
                      key={meeting.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-slate-600">
                          {index + 1}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <Video className="w-4 h-4" />
                          </div>
                          <span
                            className="font-medium text-slate-900 truncate max-w-[200px] block"
                            title={meeting.jobDescription}
                          >
                            {meeting.jobDescription || "Untitled Session"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="group relative flex items-center justify-center w-fit">
                          <Info className="w-5 h-5 text-indigo-500 cursor-help" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900/90 backdrop-blur-sm text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none transform origin-bottom">
                            <p className="font-medium mb-1 border-b border-white/10 pb-1">
                              Job Description
                            </p>
                            <p className="leading-relaxed">
                              {meeting.jobDescription ||
                                "No description available for this session."}
                            </p>
                            {/* Arrow */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/90" />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                          {meeting.sessionId?.slice(0, 8)}...
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {formatDate(meeting.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {meeting.userEmail ? (
                          <span className="text-sm text-slate-600">
                            {meeting.userEmail}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400 italic">
                            Anonymous
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/rooms/${meeting.sessionId}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 transition-all font-medium text-sm shadow-sm"
                        >
                          View
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        {availableStats[meeting.sessionId] && (
                           <Link
                             href={`/stats/${meeting.sessionId}`}
                             className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-all font-medium text-sm shadow-sm ml-2"
                           >
                             <BarChart3 className="w-3.5 h-3.5" />
                             Stats
                           </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
