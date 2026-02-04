"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRefresh } from "@/app/context/RefreshContext";
import { LiveTranscript } from "@/app/stats/[sessionId]/components/LiveTranscript";
import { PerformanceCharts } from "@/app/stats/[sessionId]/components/PerformanceCharts";
import { ReportViewer } from "@/app/stats/[sessionId]/components/ReportViewer";
import { ChatHistoryViewer } from "@/app/stats/[sessionId]/components/ChatHistoryViewer";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { RefreshCw, ArrowLeft, Clock, DollarSign, Brain } from "lucide-react";
import Link from "next/link";
import {
  getSessionStatus,
  getCurrentQuestionIndex,
  getSessionUsage,
  getSessionTranscript,
  getSessionMetrics,
  getSessionReport,
} from "./actions";

export default function SessionStatsPage({ params }) {
  // Unwrap params using React.use()
  const { sessionId } = use(params);

  // Data states
  const [status, setStatus] = useState("UNKNOWN");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [usage, setUsage] = useState({});
  const [transcript, setTranscript] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [report, setReport] = useState(null);

  // Refresh control
  const { autoRefresh } = useRefresh();
  const [loading, setLoading] = useState(true);

  // Tab selection state
  const [activeTab, setActiveTab] = useState("chat_history");

  const fetchData = useCallback(async () => {
    if (!sessionId) return;

    try {
      const [sStatus, sQuestion, sUsage, sTranscript, sMetrics, sReport] =
        await Promise.all([
          getSessionStatus(sessionId),
          getCurrentQuestionIndex(sessionId),
          getSessionUsage(sessionId),
          getSessionTranscript(sessionId),
          getSessionMetrics(sessionId),
          getSessionReport(sessionId),
        ]);

      setStatus(sStatus);
      setCurrentQuestion(sQuestion);
      setUsage(sUsage);
      setTranscript(sTranscript);
      setMetrics(sMetrics);
      setReport(sReport);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [sessionId, fetchData]);

  // Auto-refresh interval (2 minutes)
  useEffect(() => {
    if (!autoRefresh || !sessionId) return;
    const interval = setInterval(fetchData, 120000);
    return () => clearInterval(interval);
  }, [autoRefresh, sessionId, fetchData]);

  // Status Badge Component
  const StatusBadges = () => (
    <div className="flex items-center gap-2 flex-wrap mb-6">
      <Badge
        variant="outline"
        className={`gap-1.5 ${
          status === "ACTIVE"
            ? "border-green-200 bg-green-50 text-green-700"
            : status === "COMPLETED"
            ? "border-blue-200 bg-blue-50 text-blue-700"
            : "border-slate-200 bg-slate-50 text-slate-700"
        }`}
      >
        <div
          className={`w-1.5 h-1.5 rounded-full ${
            status === "ACTIVE"
              ? "bg-green-500 animate-pulse"
              : status === "COMPLETED"
              ? "bg-blue-500"
              : "bg-slate-400"
          }`}
        />
        {status}
      </Badge>

      <Badge variant="outline" className="border-slate-200 bg-white gap-1.5">
        <span className="text-slate-500 font-normal">Question</span>
        <span className="font-semibold text-slate-900">{currentQuestion}</span>
      </Badge>

      {usage.total_tokens && (
        <Badge variant="outline" className="border-slate-200 bg-white gap-1.5">
          <Brain className="w-3 h-3 text-slate-500" />
          <span className="text-slate-500 font-normal">Tokens</span>
          <span className="font-semibold text-slate-900">
            {usage.total_tokens.toLocaleString()}
          </span>
        </Badge>
      )}

      {usage.estimated_cost && (
        <Badge
          variant="outline"
          className="border-emerald-200 bg-emerald-50 text-emerald-800 gap-1.5"
        >
          <DollarSign className="w-3 h-3" />
          <span className="font-normal opacity-80">Cost</span>
          <span className="font-bold">${usage.estimated_cost}</span>
        </Badge>
      )}
    </div>
  );

  const tabs = [
    { id: "chat_history", label: "Chat History" },
    { id: "live", label: "Questions & Scores" },
    { id: "performance", label: "Performance" },
    { id: "usage", label: "Usage & Cost" },
    { id: "report", label: "Full Report" },
  ];

  return (
    <div className="pt-4 min-h-screen pb-8">
      <div className="mx-auto">
        <div className="px-8">
          <StatusBadges />
        </div>

        {loading ? (
          <Card className="mx-6 border-slate-200 shadow-sm">
            <div className="flex flex-col items-center justify-center py-32">
              <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Loading session data...</p>
            </div>
          </Card>
        ) : (
          <>
            {/* Tab Selection */}
            <div className="flex gap-8 mb-8 border-b border-slate-200 px-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 px-2 font-semibold transition-all duration-200 text-sm ${
                    activeTab === tab.id
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content Container */}
            <div className="px-6">
              {activeTab === "chat_history" && (
                 <ChatHistoryViewer report={report} sessionId={sessionId} />
              )}

              {activeTab === "live" && (
                <Card className="border-slate-200 shadow-lg bg-white">
                    <div className="p-6">
                        <LiveTranscript transcript={transcript} />
                    </div>
                </Card>
              )}

              {activeTab === "performance" && (
                <Card className="border-slate-200 shadow-lg bg-white">
                    <div className="p-6">
                        <PerformanceCharts metrics={metrics} />
                    </div>
                </Card>
              )}

              {activeTab === "usage" && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {Object.entries(usage).map(([k, v]) => (
                    <Card
                      key={k}
                      className="shadow-sm border-slate-200 hover:border-blue-300 transition-colors"
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          {k.replace(/_/g, " ")}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                          {typeof v === "number" ? v.toLocaleString() : v}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {activeTab === "report" && (
                <Card className="border-slate-200 shadow-lg bg-white">
                  <div className="p-6">
                    <ReportViewer report={report} />
                  </div>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}