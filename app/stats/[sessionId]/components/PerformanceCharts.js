"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export function PerformanceCharts({ metrics }) {
  // Filter for duration metrics and format data
  const durationData = metrics
    .filter(m => m.duration && m.type)
    .map(m => ({
      ...m,
      timestamp: new Date(m.timestamp).getTime(), // Convert to timestamp for numeric axis if needed, or keep as string
      timeStr: new Date(m.timestamp).toLocaleTimeString()
    }));

  const mTypes = ['LLMMetrics', 'TTSMetrics', 'EOUMetrics'];
  const colors = {
      'LLMMetrics': '#8884d8',
      'TTSMetrics': '#82ca9d',
      'EOUMetrics': '#ffc658'
  };

  const getAverage = (type) => {
      const filtered = durationData.filter(d => d.type === type);
      if (filtered.length === 0) return "N/A";
      const sum = filtered.reduce((acc, curr) => acc + curr.duration, 0);
      return (sum / filtered.length).toFixed(3) + "s";
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
         {mTypes.map(type => (
             <Card key={type}>
                 <CardHeader className="p-4 pb-2">
                     <CardTitle className="text-sm font-medium text-muted-foreground">
                         Avg {type.replace('Metrics', '')}
                     </CardTitle>
                 </CardHeader>
                 <CardContent className="p-4 pt-0">
                     <div className="text-2xl font-bold">{getAverage(type)}</div>
                 </CardContent>
             </Card>
         ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Latency (Scatter)</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid />
              <XAxis 
                type="category" 
                dataKey="timeStr" 
                name="Time" 
                tick={{ fontSize: 10 }}
                allowDuplicatedCategory={false}
              />
              <YAxis type="number" dataKey="duration" name="Duration (s)" unit="s" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend />
              {mTypes.map(type => (
                  <Scatter 
                    key={type} 
                    name={type.replace('Metrics', '')} 
                    data={durationData.filter(d => d.type === type)} 
                    fill={colors[type]} 
                  />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
      {/* Could add table of recent metrics below if needed */}
    </div>
  );
}
