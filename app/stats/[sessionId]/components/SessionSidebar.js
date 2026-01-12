"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Activity, History } from "lucide-react";

export function SessionSidebar({ 
  sessions, 
  activeSessions, 
  selectedSession, 
  onSelectSession 
}) {
  return (
    <div className="w-64 border-r bg-muted/10 flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-lg tracking-tight">Sessions</h2>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sessions.length === 0 ? (
            <div className="text-sm text-muted-foreground p-4 text-center">
              No sessions found
            </div>
          ) : (
            sessions.map((sessionId) => {
              const isActive = activeSessions.includes(sessionId);
              return (
                <Button
                  key={sessionId}
                  variant={selectedSession === sessionId ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start font-mono text-sm",
                    selectedSession === sessionId && "bg-secondary"
                  )}
                  onClick={() => onSelectSession(sessionId)}
                >
                  {isActive ? (
                    <Activity className="mr-2 h-4 w-4 text-green-500 animate-pulse" />
                  ) : (
                    <History className="mr-2 h-4 w-4 text-muted-foreground" />
                  )}
                  {sessionId.substring(0, 8)}...
                </Button>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
