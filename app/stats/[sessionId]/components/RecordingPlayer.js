"use client";

import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Rewind, 
  FastForward,
  Loader2,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from "lucide-react";
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.esm.js'
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export function RecordingPlayer({ url, onTimeUpdate }) {
  const containerRef = useRef(null);
  const waveSurferRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [zoom, setZoom] = useState(0);

  useEffect(() => {
    if (!containerRef.current || !url) return;
    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#6366f1", // Indigo-500
      progressColor: "#4f46e5", // Indigo-600
      cursorColor: "#312e81", // Indigo-900
      barWidth: 2,
      barGap: 3,
      barRadius: 3,
      height: 80,
      normalize: true,
      minPxPerSec: zoom,
      cursorWidth: 2,
      fillParent: true,
      mediaControls: false,
      autoplay: false,
      interact: true,
      dragToSeek: true,
      hideScrollbar: false,
      plugins: [
        TimelinePlugin.create({
          // container: '#timeline', // Remove container to let it append to WS wrapper
          insertPosition: 'beforebegin', // Try to insert at top
          formatTimeCallback: (seconds) => {
             const mins = Math.floor(seconds / 60);
             const secs = Math.floor(seconds % 60);
             return `${mins}:${secs.toString().padStart(2, "0")}`;
          },
          style: {
            fontSize: '10px',
            color: '#64748b',
          },
        }),
      ],
    });

    ws.load(url).catch((err) => {
        // Ignore AbortError as it happens when destroying while loading
        if (err.name === 'AbortError' || err.message?.includes('aborted')) return;
        console.error("WaveSurfer load error:", err);
    });

    ws.on("ready", () => {
      setIsReady(true);
      setIsLoading(false);
      setDuration(ws.getDuration());
    });

    ws.on("audioprocess", (time) => {
      setCurrentTime(time);
      if (onTimeUpdate) onTimeUpdate(time);
    });

    ws.on("finish", () => {
      setIsPlaying(false);
      ws.seekTo(0);
    });

    ws.on("decode", () => {
       setLoadingProgress(100);
    });

    ws.on("loading", (percent) => {
        setLoadingProgress(percent);
    });

    ws.on("error", (err) => {
      // Ignore AbortError as it happens when destroying while loading
      if (err.name === 'AbortError' || err.message?.includes('aborted')) return;
      console.error("WaveSurfer error:", err);
      setIsLoading(false);
    });

    waveSurferRef.current = ws;

    return () => {
      try {
        ws.destroy();
      } catch (e) {
        // Ignore errors during cleanup
      }
    };

  }, [url]);

  // Update zoom when state changes
  useEffect(() => {
    if (waveSurferRef.current && isReady) {
       waveSurferRef.current.zoom(zoom);
    }
  }, [zoom, isReady]);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 10, 200));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 10, 0));

  const restart = () => {
    if (waveSurferRef.current) {
        waveSurferRef.current.seekTo(0);
    }
  };

  const togglePlay = () => {
    if (waveSurferRef.current) {
      waveSurferRef.current.playPause();
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (waveSurferRef.current) {
      waveSurferRef.current.setMuted(!isMuted);
      setIsMuted(!isMuted);
    }
  };

  const skipForward = () => {
    if (waveSurferRef.current) {
      waveSurferRef.current.skip(5);
    }
  };

  const skipBackward = () => {
    if (waveSurferRef.current) {
      waveSurferRef.current.skip(-5);
    }
  };

  return (
    <div className="bg-white border border-slate-200  overflow-hidden  p-4">
      <div className="flex items-center justify-between mb-4">
        {/* Controls */}
        <div className="flex items-center gap-2">
           <Button
            variant="outline"
            size="icon"
            className="text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border-slate-200 h-9 w-9"
            onClick={togglePlay}
            disabled={!isReady}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 ml-0.5" />
            )}
          </Button>

           {/* Seek Buttons */}
            <div className="flex items-center gap-1 ml-1">
                 <Button
                    variant="ghost"
                    size="icon"
                    className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 h-8 w-8"
                    onClick={skipBackward}
                    disabled={!isReady}
                    title="-5s"
                >
                    <Rewind className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 h-8 w-8"
                    onClick={skipForward}
                    disabled={!isReady}
                    title="+5s"
                >
                    <FastForward className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 h-8 w-8"
                    onClick={restart}
                    disabled={!isReady}
                    title="Start Over"
                >
                    <RotateCcw className="h-4 w-4" />
                </Button>
                <div className="w-px h-4 bg-slate-200 mx-1" />
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                        "h-8 w-8",
                        isMuted ? "text-red-500 hover:text-red-600 hover:bg-red-50" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                    )}
                    onClick={toggleMute}
                    disabled={!isReady}
                    title={isMuted ? "Unmute" : "Mute"}
                >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
            </div>
        </div>

         {/* Zoom Controls */}
         <div className="flex items-center gap-1 border border-slate-200 rounded-md p-0.5 bg-slate-50">
             <Button
                variant="ghost"
                size="icon"
                className="text-slate-500 hover:text-slate-800 h-6 w-6"
                onClick={handleZoomOut}
                disabled={!isReady || zoom <= 0}
                title="Zoom Out"
             >
                 <ZoomOut className="h-3 w-3" />
             </Button>
             <span className="text-[10px] font-mono text-slate-400 min-w-[3ch] text-center">
                {zoom === 0 ? "Fit" : `${Math.round((zoom/50)*100)}%`}
             </span>
              <Button
                variant="ghost"
                size="icon"
                className="text-slate-500 hover:text-slate-800 h-6 w-6"
                onClick={handleZoomIn}
                disabled={!isReady || zoom >= 200}
                title="Zoom In"
             >
                 <ZoomIn className="h-3 w-3" />
             </Button>
         </div>

        {/* Time Display */}
        <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase hidden sm:inline-block">Audio Recording</span>
            <div className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">
            {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
                <>
                    <span className="text-slate-900 font-semibold">{formatTime(currentTime)}</span>
                    <span className="mx-1 text-slate-400">/</span>
                    <span>{formatTime(duration)}</span>
                </>
            )}
            </div>
        </div>
      </div>
      
      {/* Waveform Container */}
      <div className="relative w-full bg-slate-50 rounded border border-slate-200">
           <div className="relative h-[100px] w-full mt-0">
                 {isLoading && (
                     <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-20 transition-opacity duration-300 backdrop-blur-sm">
                         <div className="flex items-center gap-2 text-indigo-600 text-xs font-medium">
                             <Loader2 className="h-4 w-4 animate-spin" />
                              Loading Audio... {loadingProgress > 0 && `${loadingProgress}%`}
                         </div>
                     </div>
                 )}
                 {/* Scrollbar hiding via standard CSS and Tailwind arbitrary variants */}
                 <div 
                    ref={containerRef} 
                    className="w-full h-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]" 
                 />
           </div>
      </div>

    </div>
  );
}
