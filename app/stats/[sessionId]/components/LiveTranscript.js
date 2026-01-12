"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";

export function LiveTranscript({ transcript }) {
  const averageScore = transcript.length > 0 
    ? (transcript.reduce((acc, curr) => acc + curr.score, 0) / transcript.length).toFixed(1)
    : "0.0";

  const getScoreColor = (score) => {
    if (score >= 7) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 4) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getScoreIcon = (score) => {
    if (score >= 7) return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    if (score >= 4) return <AlertCircle className="h-4 w-4 text-amber-500" />;
    return <XCircle className="h-4 w-4 text-rose-500" />;
  };

  const getPerformanceLabel = () => {
    const avg = parseFloat(averageScore);
    if (avg >= 7) return { text: "Excellent", color: "text-emerald-600" };
    if (avg >= 5) return { text: "Good", color: "text-blue-600" };
    if (avg >= 3) return { text: "Fair", color: "text-amber-600" };
    return { text: "Needs Improvement", color: "text-rose-600" };
  };

  const performance = getPerformanceLabel();

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      {/* Main Transcript Section */}
      <div className="lg:col-span-3">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-800">Questions & Scores</h3>
          <Badge variant="outline" className="font-mono text-slate-600 border-slate-300">
            {transcript.length} Questions
          </Badge>
        </div>

        {transcript.length === 0 ? (
          <div className="flex items-center justify-center h-64 border border-dashed border-slate-300 rounded-lg bg-slate-50">
            <p className="text-slate-500">No questions scored yet.</p>
          </div>
        ) : (
          <ScrollArea className="h-[600px]">
            <div className="space-y-4 pr-4">
              {transcript.map((item, index) => (
                <div 
                  key={item.questionId || index}
                  className="group bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-4">
                    {/* Question Number Circle */}
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                        <span className="text-sm font-bold text-slate-700">Q{index + 1}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Score Badge */}
                      <div className="flex items-center gap-2 mb-2">
                        {getScoreIcon(item.score)}
                        <Badge 
                          variant="outline" 
                          className={`font-semibold border ${getScoreColor(item.score)}`}
                        >
                          {item.score}/10
                        </Badge>
                      </div>

                      {/* Explanation */}
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
      
      {/* Scoreboard Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-lg p-6 sticky top-6">
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-6">Scoreboard</h3>
          
          {/* Average Score Display */}
          <div className="text-center mb-6 pb-6 border-b border-slate-200">
            <div className="text-5xl font-bold text-slate-800 mb-2">{averageScore}</div>
            <div className="text-xs text-slate-500 mb-3">Average Score</div>
            <Badge variant="outline" className={`${performance.color} font-semibold`}>
              {performance.text}
            </Badge>
          </div>
          
          {/* Individual Question Bars */}
          {transcript.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Question Breakdown
              </h4>
              {transcript.map((item, index) => (
                <div key={item.questionId || index} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">Question {index + 1}</span>
                    <span className="font-bold text-slate-800">{item.score}/10</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        item.score >= 7 ? 'bg-emerald-500' :
                        item.score >= 4 ? 'bg-amber-500' :
                        'bg-rose-500'
                      }`}
                      style={{ width: `${item.score * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {transcript.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">📊</span>
              </div>
              <p className="text-xs text-slate-500">
                Scores will appear here as questions are answered
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}