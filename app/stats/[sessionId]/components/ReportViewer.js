"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { 
  Bot, 
  User, 
  Terminal, 
  Activity, 
  MessageSquare, 
  Zap, 
  Clock 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function ReportViewer({ report }) {
  if (!report || !report.events) {
    return (
      <div className="flex items-center justify-center h-64 border rounded-lg bg-muted/10">
        <p className="text-muted-foreground">No report data available for this session.</p>
      </div>
    );
  }

  // Sort events by created_at just in case
  const events = [...report.events]
    .filter(e => e.type !== 'user_input_transcribed' || e.is_final)
    .sort((a, b) => a.created_at - b.created_at);

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      fractionalSecondDigits: 3 
    });
  };

  const getEventIcon = (type, role) => {
    switch (type) {
      case "function_tools_executed":
      case "function_call":
        return <Terminal className="h-4 w-4 text-purple-500" />;
      case "user_input_transcribed":
        return <User className="h-4 w-4 text-blue-500" />;
      case "conversation_item_added":
        return role === "assistant" ? <Bot className="h-4 w-4 text-green-500" /> : <User className="h-4 w-4 text-blue-500" />;
      case "agent_state_changed":
        return <Activity className="h-4 w-4 text-orange-500" />;
      case "speech_created":
        return <Zap className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex justify-between items-center">
          <span>Session Report Timeline</span>
          <Badge variant="outline" className="font-mono">
            {events.length} Events
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <ScrollArea className="h-[600px] p-4">
          <div className="space-y-4">
            {events.map((event, index) => {
              const isFunctionCall = event.type === "function_tools_executed";
              
              return (
                <div key={index} className="relative pl-6 border-l-2 border-muted hover:bg-muted/5 rounded-r-md transition-colors p-2">
                  <div className="absolute -left-[5px] top-3 bg-background p-0.5 rounded-full border">
                    {getEventIcon(event.type, event.item?.role)}
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                       <span className="font-mono">{formatTime(event.created_at)}</span>
                       <Badge variant="secondary" className="text-[10px] uppercase">{event.type.replace(/_/g, " ")}</Badge>
                    </div>

                    {/* Function Calls - Highlighted */}
                    {isFunctionCall && (
                      <div className="mt-2 space-y-2">
                        {event.function_calls?.map((call) => (
                          <div key={call.id} className="bg-purple-500/10 border border-purple-500/20 rounded-md p-3">
                             <div className="flex items-center gap-2 mb-2">
                               <Terminal className="h-4 w-4 text-purple-600" />
                               <span className="font-semibold text-purple-700 dark:text-purple-300">{call.name}()</span>
                             </div>
                             <div className="bg-background/50 p-2 rounded text-xs font-mono overflow-x-auto">
                               {call.arguments}
                             </div>
                          </div>
                        ))}
                        {event.function_call_outputs?.map((output) => (
                           <div key={output.id} className="bg-slate-100 dark:bg-slate-800 border rounded-md p-3 ml-4">
                              <div className="text-xs font-semibold mb-1 text-muted-foreground">Output:</div>
                              <pre className="text-xs overflow-x-auto whitespace-pre-wrap text-foreground/80">
                                {output.output.replace(/'/g, '"')} 
                              </pre>
                           </div>
                        ))}
                      </div>
                    )}

                    {/* Messages */}
                    {event.type === "conversation_item_added" && event.item && (
                      <div className={cn(
                        "mt-1 p-3 rounded-md text-sm",
                        event.item.role === "assistant" 
                          ? "bg-green-500/10 border border-green-500/20 text-green-900 dark:text-green-100" 
                          : "bg-blue-500/10 border border-blue-500/20 text-blue-900 dark:text-blue-100"
                      )}>
                        <div className="font-semibold text-xs mb-1 opacity-70 uppercase tracking-wider">
                          {event.item.role}
                        </div>
                        {event.item.content?.join(" ")}
                      </div>
                    )}

                    {/* Transcripts */}
                    {event.type === "user_input_transcribed" && (
                         <div className="mt-1 text-sm italic text-muted-foreground bg-muted/30 p-2 rounded">
                           "{event.transcript}"
                           {event.is_final && <Badge variant="outline" className="ml-2 text-[10px] h-4">Final</Badge>}
                         </div>
                    )}

                    {/* State Changes */}
                    {event.type === "agent_state_changed" && (
                      <div className="flex items-center gap-2 mt-1 text-sm">
                        <span className="text-muted-foreground">{event.old_state}</span>
                        <span>→</span>
                        <span className="font-medium">{event.new_state}</span>
                      </div>
                    )}

                    {/* Expandable Technical Details */}
                    {["metrics", "extra"].some(k => event[k] || event.item?.metrics) && (
                      <Accordion type="single" collapsible className="w-full mt-2">
                        <AccordionItem value="details" className="border-none">
                          <AccordionTrigger className="py-1 text-xs text-muted-foreground hover:no-underline">
                             View Details
                          </AccordionTrigger>
                          <AccordionContent>
                             <pre className="text-[10px] bg-muted p-2 rounded overflow-x-auto">
                               {JSON.stringify(event, null, 2)}
                             </pre>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
