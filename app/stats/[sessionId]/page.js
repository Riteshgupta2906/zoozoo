"use client";

import { useState, useEffect, useCallback, use } from "react";
import { LiveTranscript } from "@/app/stats/[sessionId]/components/LiveTranscript";
import { PerformanceCharts } from "@/app/stats/[sessionId]/components/PerformanceCharts";
import { ReportViewer } from "@/app/stats/[sessionId]/components/ReportViewer";
import { ChatHistoryViewer } from "@/app/stats/[sessionId]/components/ChatHistoryViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { 
    getSessionStatus, 
    getCurrentQuestionIndex, 
    getSessionUsage, 
    getSessionTranscript, 
    getSessionMetrics,
    getSessionReport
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
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!sessionId) return;

    try {
        const [
        sStatus, sQuestion, sUsage, sTranscript, sMetrics, sReport
        ] = await Promise.all([
        getSessionStatus(sessionId),
        getCurrentQuestionIndex(sessionId),
        getSessionUsage(sessionId),
        getSessionTranscript(sessionId),
        getSessionMetrics(sessionId),
        getSessionReport(sessionId)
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

  // Auto-refresh interval
  useEffect(() => {
    if (!autoRefresh || !sessionId) return;
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [autoRefresh, sessionId, fetchData]);

  // Status Badge Component
  const StatusBadges = () => (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200">
        <div className={`w-1.5 h-1.5 rounded-full ${
          status === 'ACTIVE' ? 'bg-green-500 animate-pulse' : 
          status === 'COMPLETED' ? 'bg-blue-500' : 
          status === 'SCHEDULED' ? 'bg-yellow-500' :
          'bg-slate-400'
        }`}></div>
        <span className="text-xs font-medium text-slate-700">{status}</span>
      </div>
      
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200">
        <span className="text-[10px] text-slate-500">Q</span>
        <span className="text-xs font-bold text-slate-800">{currentQuestion}</span>
      </div>
      
      {usage.total_tokens && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200">
          <span className="text-[10px] text-slate-500">Tokens</span>
          <span className="text-xs font-bold text-slate-800">{usage.total_tokens.toLocaleString()}</span>
        </div>
      )}
      
      {usage.estimated_cost && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-200">
          <span className="text-[10px] text-emerald-600 font-medium">Cost</span>
          <span className="text-xs font-bold text-emerald-700">${usage.estimated_cost}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-slate-50 ">
      <div className="mx-auto">
        {loading ? (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
            <div className="flex items-center justify-center h-96">
              <p className="text-slate-500 animate-pulse">Loading session data...</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            {/* Header inside the unified card */}
            <div className="px-6 py-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <Link href="/meetings">
                      <Button variant="ghost" size="sm" className="hover:bg-white gap-2 text-slate-600 -ml-2">
                        <ArrowLeft className="h-4 w-4" />
                        Back
                      </Button>
                    </Link>
                    <div className="h-4 w-px bg-slate-300"></div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-800">Session Analytics</h1>
                  </div>
                  <p className="text-xs text-slate-500 font-mono ml-20">{sessionId}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setAutoRefresh(!autoRefresh)}
                    className={autoRefresh ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "hover:bg-slate-50"}
                  >
                    {autoRefresh ? "Auto-Refresh On" : "Auto-Refresh Off"}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={fetchData} className="hover:bg-slate-100">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <Tabs defaultValue="chat_history" className="space-y-0">
              {/* Tabs Navigation */}
              <div className="border-b border-slate-200 px-1 pt-1 bg-slate-50/50">
                <TabsList className="w-full grid grid-cols-5 bg-transparent p-0 h-auto gap-1">
                  <TabsTrigger 
                    value="chat_history" 
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm rounded-t-md rounded-b-none py-2.5 text-sm font-medium transition-all border-b-2 border-transparent data-[state=active]:border-b-white text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  >
                    Chat History
                  </TabsTrigger>
                  <TabsTrigger 
                    value="live"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm rounded-t-md rounded-b-none py-2.5 text-sm font-medium transition-all border-b-2 border-transparent data-[state=active]:border-b-white text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  >
                    Questions & Scores
                  </TabsTrigger>
                  <TabsTrigger 
                    value="performance"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm rounded-t-md rounded-b-none py-2.5 text-sm font-medium transition-all border-b-2 border-transparent data-[state=active]:border-b-white text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  >
                     Performance
                  </TabsTrigger>
                  <TabsTrigger 
                    value="usage"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm rounded-t-md rounded-b-none py-2.5 text-sm font-medium transition-all border-b-2 border-transparent data-[state=active]:border-b-white text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  >
                     Usage & Cost
                  </TabsTrigger>
                  <TabsTrigger 
                    value="report"
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm rounded-t-md rounded-b-none py-2.5 text-sm font-medium transition-all border-b-2 border-transparent data-[state=active]:border-b-white text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  >
                    Full Report
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Tab Content with Status Badges */}
              <div className="p-6 bg-white">
                <TabsContent value="chat_history" className="mt-0 space-y-0">
                  <StatusBadges />
                  <ChatHistoryViewer report={report} />
                </TabsContent>
                
                <TabsContent value="live" className="mt-0 space-y-0">
                  <StatusBadges />
                  <LiveTranscript transcript={transcript} />
                </TabsContent>
                
                <TabsContent value="performance" className="mt-0 space-y-0">
                  <StatusBadges />
                  <PerformanceCharts metrics={metrics} />
                </TabsContent>
                
                <TabsContent value="usage" className="mt-0 space-y-0">
                  <StatusBadges />
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {Object.entries(usage).map(([k, v]) => (
                      <div key={k} className="group p-6 bg-slate-50 rounded-lg border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all duration-200">
                        <div className="text-xs text-slate-500 uppercase font-semibold tracking-wide mb-2">{k.replace(/_/g, " ")}</div>
                        <div className="text-2xl font-bold text-slate-800">{typeof v === 'number' ? v.toLocaleString() : v}</div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="report" className="mt-0 space-y-0">
                  <StatusBadges />
                  <ReportViewer report={report} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}