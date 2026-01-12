"use client";
import * as React from "react";
import { Track } from "livekit-client";
import {
  useMaybeLayoutContext,
  MediaDeviceMenu,
  TrackToggle,
  useRoomContext,
  useIsRecording,
} from "@livekit/components-react";
import { CameraSettings } from "./cameraSetting";
import { MicrophoneSettings } from "./microphoneSetting";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Video, Mic, Speaker, PlayCircle, FileText } from "lucide-react";

/**
 * @alpha
 */
export function SettingsMenu({
  onOpenTranscription,
  transcriptionOpen,
  ...props
}) {
  const layoutContext = useMaybeLayoutContext();
  const room = useRoomContext();
  const recordingEndpoint = process.env.NEXT_PUBLIC_LK_RECORD_ENDPOINT;

  const settings = React.useMemo(() => {
    return {
      media: {
        camera: true,
        microphone: true,
        label: "Media Devices",
        speaker: true,
      },
      session: {
        label: "Session",
        recording: recordingEndpoint,
        transcription: true,
      },
    };
  }, [recordingEndpoint]);

  const tabs = React.useMemo(
    () => Object.keys(settings).filter((t) => settings[t] !== undefined),
    [settings]
  );
  const [activeTab, setActiveTab] = React.useState(tabs[0]);

  const isRecording = useIsRecording();
  const [initialRecStatus, setInitialRecStatus] = React.useState(isRecording);
  const [processingRecRequest, setProcessingRecRequest] = React.useState(false);

  React.useEffect(() => {
    if (initialRecStatus !== isRecording) {
      setProcessingRecRequest(false);
    }
  }, [isRecording, initialRecStatus]);

  const toggleRoomRecording = async () => {
    if (!recordingEndpoint) {
      throw TypeError("No recording endpoint specified");
    }
    if (room.isE2EEEnabled) {
      throw Error("Recording of encrypted meetings is currently not supported");
    }
    setProcessingRecRequest(true);
    setInitialRecStatus(isRecording);
    let response;
    if (isRecording) {
      response = await fetch(recordingEndpoint + `/stop?roomName=${room.name}`);
    } else {
      response = await fetch(
        recordingEndpoint + `/start?roomName=${room.name}`
      );
    }
    if (response.ok) {
      // Success
    } else {
      console.error(
        "Error handling recording request, check server logs:",
        response.status,
        response.statusText
      );
      setProcessingRecRequest(false);
    }
  };

  return (
    <div
      className={cn(
        "settings-menu relative flex flex-col h-full max-h-[700px]",
        "bg-zinc-950 text-zinc-100"
      )}
      {...props}
    >
      {/* Header with gradient */}
      <div className="px-6 py-4 border-b border-zinc-800 bg-gradient-to-r from-zinc-900 to-zinc-950">
        <h2 className="m-0 text-xl font-bold text-zinc-50 tracking-tight">
          Settings
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Configure your meeting preferences
        </p>
      </div>

      {/* Tabs Navigation with enhanced styling */}
      <div className="flex gap-2 px-6 py-4 border-b border-zinc-800 bg-zinc-950">
        {tabs.map(
          (tab) =>
            settings[tab] && (
              <Button
                key={tab}
                onClick={() => setActiveTab(tab)}
                variant="ghost"
                size="sm"
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                  "hover:scale-105 active:scale-95",
                  tab === activeTab
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500"
                    : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                )}
                aria-pressed={tab === activeTab}
              >
                {settings[tab].label}
              </Button>
            )
        )}
      </div>

      {/* Tab Content - Scrollable with custom scrollbar */}
      <div className="tab-content flex-1 overflow-y-auto p-6 bg-zinc-950 space-y-6 custom-scrollbar">
        {/* MEDIA TAB */}
        {activeTab === "media" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            {settings.media && settings.media.camera && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-zinc-800 rounded-md">
                    <Video className="w-4 h-4 text-blue-400" />
                  </div>
                  <h3 className="m-0 text-sm font-semibold text-zinc-100 uppercase tracking-wider">
                    Camera
                  </h3>
                </div>
                {/* Center camera preview */}
                <div className="flex justify-center bg-zinc-900/50 rounded-lg p-4 border border-zinc-800">
                  <div className="camera-preview-wrapper max-w-md w-full">
                    <CameraSettings />
                  </div>
                </div>
              </div>
            )}

            {settings.media && settings.media.microphone && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-zinc-800 rounded-md">
                    <Mic className="w-4 h-4 text-green-400" />
                  </div>
                  <h3 className="m-0 text-sm font-semibold text-zinc-100 uppercase tracking-wider">
                    Microphone
                  </h3>
                </div>
                <div className="bg-zinc-900/50 rounded-lg p-4 border border-zinc-800">
                  <MicrophoneSettings />
                </div>
              </div>
            )}

            {settings.media && settings.media.speaker && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-zinc-800 rounded-md">
                    <Speaker className="w-4 h-4 text-purple-400" />
                  </div>
                  <h3 className="m-0 text-sm font-semibold text-zinc-100 uppercase tracking-wider">
                    Speaker & Headphones
                  </h3>
                </div>
                <div className="bg-zinc-900/50 rounded-lg p-4 border border-zinc-800">
                  <section className="lk-button-group">
                    <span className="lk-button text-zinc-300">
                      Audio Output
                    </span>
                    <div className="lk-button-group-menu">
                      <MediaDeviceMenu kind="audiooutput"></MediaDeviceMenu>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SESSION TAB - Recording + Transcription */}
        {activeTab === "session" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            {/* Recording Section */}
            {recordingEndpoint && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-zinc-800 rounded-md">
                    <PlayCircle className="w-4 h-4 text-red-400" />
                  </div>
                  <h3 className="m-0 text-sm font-semibold text-zinc-100 uppercase tracking-wider">
                    Recording
                  </h3>
                </div>

                {/* Recording Status Card */}
                <div
                  className={cn(
                    "p-4 rounded-lg border backdrop-blur-sm transition-all duration-300",
                    isRecording
                      ? "bg-red-500/10 border-red-500/30 shadow-lg shadow-red-500/10"
                      : "bg-zinc-900/50 border-zinc-800"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-3 h-3 rounded-full flex-shrink-0 mt-0.5",
                        isRecording
                          ? "bg-red-500 animate-pulse shadow-lg shadow-red-500/50"
                          : "bg-zinc-600"
                      )}
                    />
                    <div className="flex-1">
                      <div
                        className={cn(
                          "text-sm font-semibold mb-1",
                          isRecording ? "text-red-400" : "text-zinc-400"
                        )}
                      >
                        {isRecording
                          ? "🔴 Recording Active"
                          : "Recording Ready"}
                      </div>
                      <div className="text-xs text-zinc-500 leading-relaxed">
                        {isRecording
                          ? "Your session is being recorded and will be available after the meeting ends."
                          : "Start recording to capture this session for future reference."}
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  disabled={processingRecRequest}
                  onClick={() => toggleRoomRecording()}
                  className={cn(
                    "w-full text-sm font-semibold h-11 rounded-lg transition-all duration-200",
                    "hover:scale-[1.02] active:scale-[0.98]",
                    isRecording
                      ? "bg-red-500/15 text-red-400 border-2 border-red-500/40 hover:bg-red-500/25 hover:border-red-500/60"
                      : "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20"
                  )}
                  variant={isRecording ? "outline" : "default"}
                >
                  {processingRecRequest ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : isRecording ? (
                    "⏹ Stop Recording"
                  ) : (
                    "⏺ Start Recording"
                  )}
                </Button>
              </div>
            )}

            {/* Divider */}
            {recordingEndpoint && (
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-800" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-zinc-950 px-3 text-xs text-zinc-600 uppercase tracking-wider">
                    OR
                  </span>
                </div>
              </div>
            )}

            {/* Transcription Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-zinc-800 rounded-md">
                  <FileText className="w-4 h-4 text-blue-400" />
                </div>
                <h3 className="m-0 text-sm font-semibold text-zinc-100 uppercase tracking-wider">
                  Transcription
                </h3>
              </div>

              {/* Transcription Status Card */}
              <div
                className={cn(
                  "p-4 rounded-lg border backdrop-blur-sm transition-all duration-300",
                  transcriptionOpen
                    ? "bg-blue-500/10 border-blue-500/30 shadow-lg shadow-blue-500/10"
                    : "bg-zinc-900/50 border-zinc-800"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full flex-shrink-0 mt-0.5",
                      transcriptionOpen
                        ? "bg-blue-500 shadow-lg shadow-blue-500/50"
                        : "bg-zinc-600"
                    )}
                  />
                  <div className="flex-1">
                    <div
                      className={cn(
                        "text-sm font-semibold mb-1",
                        transcriptionOpen ? "text-blue-400" : "text-zinc-400"
                      )}
                    >
                      {transcriptionOpen
                        ? "📝 Transcription Active"
                        : "Transcription Available"}
                    </div>
                    <div className="text-xs text-zinc-500 leading-relaxed">
                      {transcriptionOpen
                        ? "Real-time text is visible in the sidebar for easy reference during conversation."
                        : "View live captions and conversation text in a dedicated panel."}
                    </div>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => {
                  if (onOpenTranscription) {
                    onOpenTranscription();
                    layoutContext?.widget.dispatch?.({
                      msg: "toggle_settings",
                    });
                  }
                }}
                className={cn(
                  "w-full text-sm font-semibold h-11 rounded-lg transition-all duration-200",
                  "hover:scale-[1.02] active:scale-[0.98]",
                  transcriptionOpen
                    ? "bg-blue-500/15 text-blue-400 border-2 border-blue-500/40 hover:bg-blue-500/25 hover:border-blue-500/60"
                    : "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20"
                )}
                variant={transcriptionOpen ? "outline" : "default"}
              >
                {transcriptionOpen
                  ? "👁️ Hide Transcription"
                  : "👁️ Show Transcription"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer with gradient - FIXED */}
      <div className="px-6 py-3 border-t border-zinc-800 bg-zinc-950">
        <Button
          onClick={() =>
            layoutContext?.widget.dispatch?.({ msg: "toggle_settings" })
          }
          size="sm"
          className={cn(
            "w-full text-xs font-medium h-8 rounded-lg",
            "bg-zinc-900 border border-zinc-700 text-zinc-300",
            "hover:bg-zinc-800 hover:text-zinc-100 hover:border-zinc-600",
            "transition-all duration-200"
          )}
        >
          Close Settings
        </Button>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgb(24 24 27);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgb(63 63 70);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgb(82 82 91);
        }

        /* Center camera preview and constrain width */
        .camera-preview-wrapper video,
        .camera-preview-wrapper .lk-participant-tile {
          max-width: 100%;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
}
