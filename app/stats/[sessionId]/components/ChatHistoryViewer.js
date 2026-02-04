"use client";

import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { motion } from "motion/react";
import { 
  Bot, 
  User, 
  Terminal, 
  ArrowRightLeft,
  ChevronRight,
  Code,
  Copy,
  X,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RecordingPlayer } from "./RecordingPlayer";

const JsonNode = ({ label, value, isLast }) => {
  if (value === null) return <div><span className="text-purple-600">"{label}"</span>: <span className="text-slate-500">null</span>{!isLast && ","}</div>;
  if (typeof value === 'boolean') return <div><span className="text-purple-600">"{label}"</span>: <span className="text-orange-600">{value.toString()}</span>{!isLast && ","}</div>;
  if (typeof value === 'number') return <div><span className="text-purple-600">"{label}"</span>: <span className="text-blue-600">{value}</span>{!isLast && ","}</div>;
  if (typeof value === 'string') return <div><span className="text-purple-600">"{label}"</span>: <span className="text-emerald-700">"{value}"</span>{!isLast && ","}</div>;
  
  const isArray = Array.isArray(value);
  const isEmpty = isArray ? value.length === 0 : Object.keys(value).length === 0;
  
  if (isEmpty) {
    return (
      <div>
        <span className="text-purple-600">"{label}"</span>: {isArray ? "[]" : "{}"}{!isLast && ","}
      </div>
    );
  }

  return (
    <details className="group" open>
      <summary className="list-none cursor-pointer hover:bg-slate-100 rounded px-1 -ml-1 inline-flex items-center">
        <span className="text-slate-400 text-[10px] mr-1 transition-transform group-open:rotate-90">▶</span>
        <span className="text-purple-600">"{label}"</span>: <span className="text-slate-500">{isArray ? "[" : "{"}</span>
      </summary>
      <div className="pl-4 border-l border-slate-200 ml-1.5">
        {isArray ? (
          value.map((item, idx) => (
             <div key={idx}>
                {typeof item === 'object' && item !== null ? (
                    <JsonNode label={idx} value={item} isLast={idx === value.length - 1} />
                ) : (
                    <div className="font-mono">
                      <span className="text-emerald-700">"{item}"</span>{idx !== value.length - 1 && ","}
                    </div>
                )}
             </div>
          ))
        ) : (
          Object.entries(value).map(([k, v], idx, arr) => (
            <JsonNode key={k} label={k} value={v} isLast={idx === arr.length - 1} />
          ))
        )}
      </div>
      <div className="text-slate-500 hover:bg-slate-100 rounded px-1 -ml-1 w-max">
        {isArray ? "]" : "}"}{!isLast && ","}
      </div>
    </details>
  );
};

const JsonViewer = ({ data }) => {
  return (
    <div className="font-mono text-xs leading-relaxed">
       <div className="text-slate-500 mb-1">{Array.isArray(data) ? "[" : "{"}</div>
       <div className="pl-4 border-l border-slate-200 ml-1.5">
          {Object.entries(data).map(([key, value], idx, arr) => (
             <JsonNode key={key} label={key} value={value} isLast={idx === arr.length - 1} />
          ))}
       </div>
       <div className="text-slate-500 mt-1">{Array.isArray(data) ? "]" : "}"}</div>
    </div>
  );
};

export function ChatHistoryViewer({ report,sessionId }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [copied, setCopied] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState(null);
  const [activeItemIndex, setActiveItemIndex] = useState(-1);
  const itemRefs = useRef({});
  const listRef = useRef(null);

  useEffect(() => {
    if (!sessionId) return;
    const fetchRecording = async () => {
      try {
        const res = await fetch("/api/recordings/sas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        if (res.ok) {
          const data = await res.json();
          setRecordingUrl(data.url);
        }
      } catch (e) {
        console.error("Failed to fetch recording", e);
      }
    };
    fetchRecording();
  }, [sessionId]);

  if (!report || !report.chat_history || !report.chat_history.items) {
    return (
      <div className="flex items-center justify-center h-64 border rounded-lg bg-slate-50">
        <p className="text-slate-500">No chat history available for this session.</p>
      </div>
    );
  }

  const items = report.chat_history.items;
  const startTime = items.length > 0 ? items[0].created_at : 0;

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return "00:00:00";
    const diff = Math.max(0, timestamp - startTime);
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = Math.floor(diff % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const copyToClipboard = () => {
    if (!selectedItem) return;
    navigator.clipboard.writeText(JSON.stringify(selectedItem, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const handleTimeUpdate = (time) => {
    // Find index of item where item.created_at <= time
    // Items are sorted chronologically
    let newIndex = -1;
    for (let i = 0; i < items.length; i++) {
        const itemTime = items[i].created_at - startTime;
        if (time >= itemTime) {
            newIndex = i;
        } else {
            break; 
        }
    }
    
    setActiveItemIndex(prev => (prev !== newIndex ? newIndex : prev));
  };

  // Auto-scroll effect - runs only when active item changes
  useEffect(() => {
    if (activeItemIndex >= 0 && itemRefs.current[activeItemIndex]) {
        itemRefs.current[activeItemIndex].scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
  }, [activeItemIndex]);
  return (
    <div className="h-[800px] flex flex-col border rounded-lg overflow-hidden bg-white shadow-sm">
      {recordingUrl && (
          <div className=" border-b border-slate-200 bg-slate-50">
           <RecordingPlayer 
                url={recordingUrl} 
                onTimeUpdate={handleTimeUpdate}
             />
          </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white z-10 shrink-0">
        <h3 className="text-base font-semibold text-slate-800">Conversation Items</h3>
        <Badge variant="outline" className="font-mono text-slate-600 border-slate-300">
          {items.length} Items
        </Badge>
      </div>
      
      <div className="flex flex-1 min-h-0 overflow-hidden relative pb-2">
        {/* Left Side: Chat List */}
        <div className={cn(
           "h-full transition-all duration-300 ease-in-out flex flex-col",
           selectedItem ? "w-1/2 border-r border-slate-200" : "w-full"
        )}>
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent  px-2">
            <div className={cn(
                "space-y-4 transition-all duration-300",
                selectedItem ? "w-full" : "max-w-3xl mx-auto"
            )}>
              {items.map((item, index) => {
                  const isUser = item.role === "user";
                  const isFunctionCall = item.type === "function_call";
                  const isFunctionOutput = item.type === "function_call_output";
                  const isHandoff = item.type === "agent_handoff";
                  const isSelected = selectedItem?.id === item.id || (selectedItem === item);
                  
                  const isActive = index === activeItemIndex;
                  
                  const animationProps = {
                    initial: { opacity: 0, y: 15 },
                    whileInView: { opacity: 1, y: 0 },
                    viewport: { once: true, margin: "-20px" },
                    transition: { duration: 0.3, ease: "easeOut" }
                  };
                  
                  if (isHandoff) {
                      return (
                          <motion.div 
                            key={item.id || index} 
                            ref={el => itemRefs.current[index] = el}
                            className={cn(
                                "flex justify-start my-6 transition-all duration-300",
                                isActive && "scale-[1.02]"
                            )}
                            {...animationProps}
                          >
                              <div 
                                className={cn(
                                    "px-4 py-2 rounded-lg text-xs text-slate-600 flex items-center gap-2 border shadow-sm cursor-pointer transition-all",
                                    isSelected 
                                        ? "bg-indigo-50 border-indigo-300 ring-1 ring-indigo-200" 
                                        : "bg-white border-slate-200 hover:border-indigo-300 hover:shadow",
                                    isActive && "ring-2 ring-indigo-400 border-indigo-400 shadow-md bg-indigo-50/50"
                                )}
                                onClick={() => setSelectedItem(item)}
                              >
                                  <ArrowRightLeft className="h-3 w-3 text-indigo-500" />
                                  <span>Agent Handoff: <span className="font-semibold text-slate-800">{item.new_agent_id}</span></span>
                                  <span className="opacity-50 ml-2 font-mono text-[10px]">{formatRelativeTime(item.created_at)}</span>
                              </div>
                          </motion.div>
                      );
                  }

                  if (isFunctionCall) {
                      return (
                          <motion.div 
                             key={item.id || index} 
                             ref={el => itemRefs.current[index] = el}
                             className={cn("flex flex-col gap-2 my-3 transition-all duration-300", isActive && "scale-[1.02]")}
                             {...animationProps}
                          >
                               <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                                  {formatRelativeTime(item.created_at)}
                               </div>
                               
                               <div 
                                  className={cn(
                                      "group border rounded-lg overflow-hidden transition-all cursor-pointer",
                                      isSelected
                                          ? "border-blue-400 ring-1 ring-blue-200 bg-blue-50/50"
                                          : "border-slate-200 hover:border-blue-300 hover:shadow-md bg-white",
                                      isActive && "ring-2 ring-blue-400 border-blue-500 shadow-md bg-white"
                                  )}
                                  onClick={() => setSelectedItem(item)}
                               >
                                  <div className="bg-blue-50 px-4 py-2.5 flex items-center gap-2 border-b border-blue-100">
                                      <Terminal className="h-4 w-4 text-blue-500" />
                                      <span className="text-sm font-semibold text-blue-700">Tool Call: {item.name}</span>
                                      <ChevronRight className="h-4 w-4 ml-auto text-slate-400 group-hover:text-blue-500 transition-colors" />
                                  </div>
                                  <div className="p-3 bg-blue-50/30 font-mono text-xs text-slate-600 whitespace-pre-wrap break-all">
                                      {item.arguments}
                                  </div>
                               </div>
                          </motion.div>
                      );
                  }

                  if (isFunctionOutput) {
                       return (
                          <motion.div 
                             key={item.id || index} 
                             ref={el => itemRefs.current[index] = el}
                             className={cn("flex flex-col gap-2 mb-3 pl-8 transition-all duration-300", isActive && "scale-[1.02]")}
                             {...animationProps}
                          >
                               <div 
                                  className={cn(
                                      "group border rounded-lg overflow-hidden transition-all cursor-pointer",
                                      isSelected
                                          ? "border-emerald-400 ring-1 ring-emerald-200 bg-emerald-50/50"
                                          : "border-slate-200 hover:border-emerald-300 hover:shadow-md bg-white",
                                      isActive && "ring-2 ring-emerald-400 border-emerald-500 shadow-md bg-white"
                                  )}
                                  onClick={() => setSelectedItem(item)}
                               >
                                  <div className="bg-emerald-50 px-4 py-2.5 flex items-center gap-2 border-b border-emerald-100">
                                      <Code className="h-4 w-4 text-emerald-500" />
                                      <span className="text-sm font-semibold text-emerald-700">Tool Output</span>
                                      <ChevronRight className="h-4 w-4 ml-auto text-slate-400 group-hover:text-emerald-500 transition-colors" />
                                  </div>
                                  <div className="p-3 font-mono text-xs text-slate-600 bg-emerald-50/30 whitespace-pre-wrap break-all">
                                      {item.output}
                                  </div>
                               </div>
                          </motion.div>
                       )
                  }

                  // Normal messages
                  return (
                    <motion.div 
                      key={item.id || index} 
                      ref={el => itemRefs.current[index] = el}
                      className={cn(
                          "group flex items-start gap-3 p-4 border rounded-lg transition-all cursor-pointer",
                          isSelected 
                              ? "bg-slate-50 border-slate-400 ring-1 ring-slate-200" 
                              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-md",
                          isActive && "ring-2 ring-slate-400 border-slate-500 shadow-md bg-slate-50 scale-[1.02]"
                      )}
                      onClick={() => setSelectedItem(item)}
                      {...animationProps}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {isUser ? (
                            <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                                <User className="h-4 w-4" />
                            </div>
                        ) : (
                            <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                                <Bot className="h-4 w-4" />
                            </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={cn(
                            "text-sm font-semibold",
                            isUser ? "text-blue-700" : "text-emerald-700"
                          )}>
                            {isUser ? "User" : "Assistant"}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {formatRelativeTime(item.created_at)}
                          </span>
                        </div>

                        <div className="text-sm text-slate-700 leading-relaxed line-clamp-3">
                          {Array.isArray(item.content) 
                             ? item.content.map((c, i) => (
                                 <span key={i}>{typeof c === 'string' ? c : JSON.stringify(c)}</span>
                               ))
                             : item.content
                          }
                        </div>
                      </div>

                      <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600 transition-colors flex-shrink-0 mt-1" />
                    </motion.div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right Side: Details Panel */}
        {selectedItem && (
             <div className="w-1/2 h-full flex flex-col bg-slate-50 animate-in slide-in-from-right duration-300 border-l border-slate-200">
                 {/* Details Header */}
                  <div className="px-4 py-3 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm shrink-0">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                            "h-6 w-6 rounded flex items-center justify-center",
                            selectedItem.type === 'function_call' ? "bg-blue-100 text-blue-600" :
                            selectedItem.type === 'function_call_output' ? "bg-emerald-100 text-emerald-600" :
                            selectedItem.role === 'user' ? "bg-blue-100 text-blue-600" :
                            "bg-emerald-100 text-emerald-600"
                        )}>
                            {selectedItem.type === 'function_call' ? <Terminal className="h-3 w-3" /> :
                             selectedItem.type === 'function_call_output' ? <Code className="h-3 w-3" /> :
                             selectedItem.role === 'user' ? <User className="h-3 w-3" /> :
                             <Bot className="h-3 w-3" />}
                        </div>
                        <span className="font-semibold text-sm text-slate-800">Item Details</span>
                      </div>
                      <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-700 hover:bg-slate-100" onClick={copyToClipboard} title="Copy JSON">
                              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-500 hover:bg-red-50" onClick={() => setSelectedItem(null)} title="Close">
                              <X className="h-4 w-4" />
                          </Button>
                      </div>
                  </div>

                  {/* JSON Content */}
                  <div className="flex-1 overflow-y-auto">
                      <div className="p-6">
                          <JsonViewer data={selectedItem} />
                      </div>
                  </div>
             </div>
        )}
      </div>
    </div>
  );
}