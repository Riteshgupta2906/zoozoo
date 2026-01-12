"use client";

import { useState, useEffect } from "react";
import { SessionSidebar } from "./SessionSidebar";
import { 
  getSessionList, 
} from "../actions";

export function DashboardShell({ children, selectedId, onSelect, refreshTrigger }) {
  const [sessions, setSessions] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);

  useEffect(() => {
    const fetchList = async () => {
      const data = await getSessionList();
      setSessions(data.sessions);
      setActiveSessions(data.active);
    };

    fetchList();
    // Auto refresh session list occasionally
    const interval = setInterval(fetchList, 5000);
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  return (
    <div className="flex h-screen w-full bg-background">
      <SessionSidebar 
         sessions={sessions} 
         activeSessions={activeSessions} 
         selectedSession={selectedId}
         onSelectSession={onSelect}
      />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
