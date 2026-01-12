"use client";

import { useState, useEffect, useCallback } from "react";
import { DashboardShell } from "../stats/[sessionId]/components/DashboardShell";
import { MetricsOverview } from "../stats/[sessionId]/components/MetricsOverview";
import { LiveTranscript } from "../stats/[sessionId]/components/LiveTranscript";
import { PerformanceCharts } from "../stats/[sessionId]/components/PerformanceCharts";
import { ReportViewer } from "../stats/[sessionId]/components/ReportViewer";
import { ChatHistoryViewer } from "../stats/[sessionId]/components/ChatHistoryViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { 
    getSessionStatus, 
    getCurrentQuestionIndex, 
    getSessionUsage, 
    getSessionTranscript, 
    getSessionMetrics,
    getSessionReport
} from "../stats/[sessionId]/actions";


export default function DashboardPage() {
  const [selectedSession, setSelectedSession] = useState(null);
  
  // Data states
  const [status, setStatus] = useState("UNKNOWN");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [usage, setUsage] = useState({});
  const [transcript, setTranscript] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [report, setReport] = useState(null);
  
  // Refresh control

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const fetchData = useCallback(async () => {
    if (!selectedSession) return;

    const [
      sStatus, sQuestion, sUsage, sTranscript, sMetrics, sReport
    ] = await Promise.all([
      getSessionStatus(selectedSession),
      getCurrentQuestionIndex(selectedSession),
      getSessionUsage(selectedSession),
      getSessionTranscript(selectedSession),
      getSessionMetrics(selectedSession),
      getSessionReport(selectedSession)
    ]);

    setStatus(sStatus);
    setCurrentQuestion(sQuestion);
    setUsage(sUsage);
    setTranscript(sTranscript);
    setMetrics(sMetrics);
    setReport(sReport);
    setLastRefreshed(new Date());
  }, [selectedSession]);


  // Initial fetch on selection change
  useEffect(() => {
    fetchData();
  }, [selectedSession, fetchData]);

  // Auto-refresh interval
  useEffect(() => {
    if (!autoRefresh || !selectedSession) return;
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [autoRefresh, selectedSession, fetchData]);

  return (
    <DashboardShell 
      selectedId={selectedSession} 
      onSelect={setSelectedSession}
      refreshTrigger={lastRefreshed} // Just to keep sidebar somewhat in sync
    >
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Interview Observability</h1>
            <p className="text-muted-foreground">
              {selectedSession ? `Session: ${selectedSession}` : "Select a session to view details"}
            </p>
          </div>
          <div className="flex items-center space-x-2">
             <Button 
               variant="outline" 
               size="sm" 
               onClick={() => setAutoRefresh(!autoRefresh)}
               className={autoRefresh ? "bg-secondary" : ""}
             >
               {autoRefresh ? "Auto-Refresh On" : "Auto-Refresh Off"}
             </Button>
             <Button variant="ghost" size="icon" onClick={fetchData}>
               <RefreshCw className="h-4 w-4" />
             </Button>
          </div>
        </div>

        {selectedSession ? (
          <>
            <MetricsOverview 
              status={status} 
              currentQuestion={currentQuestion} 
              usage={usage} 
            />

            <Tabs defaultValue="live" className="space-y-4">
              <TabsList>
                <TabsTrigger value="live">🔴 Live Interview</TabsTrigger>
                <TabsTrigger value="performance">📈 Performance</TabsTrigger>
                <TabsTrigger value="usage">💰 Usage & Cost</TabsTrigger>
                <TabsTrigger value="report">📋 Report</TabsTrigger>
                <TabsTrigger value="chat_history">💬 Chat History</TabsTrigger>
              </TabsList>
              
              <TabsContent value="live" className="space-y-4">

                <LiveTranscript transcript={transcript} />
              </TabsContent>
              
              <TabsContent value="performance" className="space-y-4">
                <PerformanceCharts metrics={metrics} />
              </TabsContent>
              
              <TabsContent value="usage" className="space-y-4">
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                     {Object.entries(usage).map(([k, v]) => (
                         <div key={k} className="p-4 border rounded-lg bg-card text-card-foreground shadow-sm">
                             <div className="text-xs text-muted-foreground uppercase font-semibold">{k.replace(/_/g, " ")}</div>
                             <div className="text-xl font-bold mt-1">{v}</div>
                         </div>
                     ))}
                 </div>
              </TabsContent>

              <TabsContent value="report" className="space-y-4">
                 <ReportViewer report={report} />
              </TabsContent>

              <TabsContent value="chat_history" className="space-y-4">
                 <ChatHistoryViewer report={report} />
              </TabsContent>
            </Tabs>


          </>
        ) : (
          <div className="flex items-center justify-center h-[400px] border-2 border-dashed rounded-lg">
            <div className="text-center">
                <h3 className="text-lg font-semibold">No Session Selected</h3>
                <p className="text-muted-foreground">Please select a session from the sidebar to view data.</p>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
