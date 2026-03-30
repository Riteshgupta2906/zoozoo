"use client";

import * as React from "react";
import {
  Track,
  createLocalTracks,
  facingModeFromLocalTrack,
  Mutex,
} from "livekit-client";
import { usePersistentUserChoices } from "@livekit/components-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  User,
  VideoIcon,
  Volume2,
} from "lucide-react";

// Hook to get media devices
function useMediaDevices(kind) {
  const [devices, setDevices] = React.useState([]);

  React.useEffect(() => {
    const getDevices = async () => {
      try {
        const deviceInfos = await navigator.mediaDevices.enumerateDevices();
        const filtered = deviceInfos.filter((device) => device.kind === kind);
        setDevices(filtered);
      } catch (error) {
        console.error("Error getting devices:", error);
      }
    };

    getDevices();

    navigator.mediaDevices.addEventListener("devicechange", getDevices);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", getDevices);
    };
  }, [kind]);

  return devices;
}

// Hook to create preview tracks
function usePreviewTracks(options, onError) {
  const [tracks, setTracks] = React.useState();
  const trackLock = React.useMemo(() => new Mutex(), []);

  React.useEffect(() => {
    let needsCleanup = false;
    let localTracks = [];

    trackLock.lock().then(async (unlock) => {
      try {
        if (options.audio || options.video) {
          localTracks = await createLocalTracks(options);

          if (needsCleanup) {
            localTracks.forEach((tr) => tr.stop());
          } else {
            setTracks(localTracks);
          }
        }
      } catch (e) {
        if (onError && e instanceof Error) {
          onError(e);
        } else {
          console.error(e);
        }
      } finally {
        unlock();
      }
    });

    return () => {
      needsCleanup = true;
      localTracks.forEach((track) => {
        track.stop();
      });
    };
  }, [JSON.stringify(options), onError, trackLock]);

  return tracks;
}

export function PreJoin({
  defaults = {},
  onValidate,
  onSubmit,
  onError,
  joinLabel = "Join now",
  micLabel = "Microphone",
  camLabel = "Camera",
  userLabel = "Your Name",
  persistUserChoices = true,
}) {
  const {
    userChoices: initialUserChoices,
    saveAudioInputDeviceId,
    saveAudioInputEnabled,
    saveVideoInputDeviceId,
    saveVideoInputEnabled,
    saveUsername,
  } = usePersistentUserChoices({
    defaults,
    preventSave: !persistUserChoices,
    preventLoad: !persistUserChoices,
  });

  const [userChoices, setUserChoices] = React.useState(initialUserChoices);

  // Initialize device settings
  const [audioEnabled, setAudioEnabled] = React.useState(
    userChoices.audioEnabled
  );
  const [videoEnabled, setVideoEnabled] = React.useState(
    userChoices.videoEnabled
  );
  const [audioDeviceId, setAudioDeviceId] = React.useState(
    userChoices.audioDeviceId
  );
  const [videoDeviceId, setVideoDeviceId] = React.useState(
    userChoices.videoDeviceId
  );
  const [username, setUsername] = React.useState(userChoices.username);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Get available devices
  const audioDevices = useMediaDevices("audioinput");
  const videoDevices = useMediaDevices("videoinput");
  const audioOutputDevices = useMediaDevices("audiooutput");

  // Save user choices to persistent storage
  React.useEffect(() => {
    saveAudioInputEnabled(audioEnabled);
  }, [audioEnabled, saveAudioInputEnabled]);

  React.useEffect(() => {
    saveVideoInputEnabled(videoEnabled);
  }, [videoEnabled, saveVideoInputEnabled]);

  React.useEffect(() => {
    saveAudioInputDeviceId(audioDeviceId);
  }, [audioDeviceId, saveAudioInputDeviceId]);

  React.useEffect(() => {
    saveVideoInputDeviceId(videoDeviceId);
  }, [videoDeviceId, saveVideoInputDeviceId]);

  React.useEffect(() => {
    saveUsername(username);
  }, [username, saveUsername]);

  // Create preview tracks
  const tracks = usePreviewTracks(
    {
      audio: audioEnabled ? { deviceId: audioDeviceId } : false,
      video: videoEnabled ? { deviceId: videoDeviceId } : false,
    },
    onError
  );

  const videoEl = React.useRef(null);

  const videoTrack = React.useMemo(
    () => tracks?.filter((track) => track.kind === Track.Kind.Video)[0],
    [tracks]
  );

  const facingMode = React.useMemo(() => {
    if (videoTrack) {
      const { facingMode } = facingModeFromLocalTrack(videoTrack);
      return facingMode;
    }
    return "undefined";
  }, [videoTrack]);

  const audioTrack = React.useMemo(
    () => tracks?.filter((track) => track.kind === Track.Kind.Audio)[0],
    [tracks]
  );

  React.useEffect(() => {
    if (videoEl.current && videoTrack) {
      videoTrack.unmute();
      videoTrack.attach(videoEl.current);
    }

    return () => {
      videoTrack?.detach();
    };
  }, [videoTrack]);

  const [isValid, setIsValid] = React.useState(false);

  const handleValidation = React.useCallback(
    (values) => {
      if (typeof onValidate === "function") {
        return onValidate(values);
      } else {
        return values.username !== "";
      }
    },
    [onValidate]
  );

  React.useEffect(() => {
    const newUserChoices = {
      username,
      videoEnabled,
      videoDeviceId,
      audioEnabled,
      audioDeviceId,
    };
    setUserChoices(newUserChoices);
    setIsValid(handleValidation(newUserChoices));
  }, [
    username,
    videoEnabled,
    handleValidation,
    audioEnabled,
    audioDeviceId,
    videoDeviceId,
  ]);

  function handleSubmit(event) {
    event.preventDefault();
    if (handleValidation(userChoices)) {
      if (typeof onSubmit === "function") {
        onSubmit(userChoices);
      }
    } else {
      console.warn("Validation failed with: ", userChoices);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <VideoIcon className="w-6 h-6 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            AI Interview
          </h1>
          <p className="text-slate-600 text-base font-medium">
            Interview with {isMounted ? username || "Guest" : "Guest"}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Side - Video Preview */}
          <div className="lg:col-span-2 space-y-4">
            {/* Video Preview */}
            <div className="relative aspect-video bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg overflow-hidden border border-slate-200 shadow-xl">
              {videoTrack && videoEnabled ? (
                <video
                  ref={videoEl}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  data-lk-facing-mode={facingMode}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 mx-auto bg-slate-800 rounded-full flex items-center justify-center">
                      <VideoOff className="w-8 h-8 text-slate-400" />
                    </div>
                    <p className="text-slate-400 text-sm">Camera is off</p>
                  </div>
                </div>
              )}

              {/* Video Control Bar */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                <div className="flex items-center justify-center gap-3">
                  <Button
                    type="button"
                    variant={!isMounted || videoEnabled ? "default" : "destructive"}
                    size="icon"
                    onClick={() => setVideoEnabled(!videoEnabled)}
                    className={`w-10 h-10 rounded-full shadow-lg ${
                      !isMounted || videoEnabled
                        ? "bg-slate-700 hover:bg-slate-600"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {!isMounted || videoEnabled ? (
                      <Video className="h-5 w-5 text-white" />
                    ) : (
                      <VideoOff className="h-5 w-5 text-white" />
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant={!isMounted || audioEnabled ? "default" : "destructive"}
                    size="icon"
                    onClick={() => setAudioEnabled(!audioEnabled)}
                    className={`w-10 h-10 rounded-full shadow-lg ${
                      !isMounted || audioEnabled
                        ? "bg-slate-700 hover:bg-slate-600"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {!isMounted || audioEnabled ? (
                      <Mic className="h-5 w-5 text-white" />
                    ) : (
                      <MicOff className="h-5 w-5 text-white" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Camera Selection */}
            <div className="space-y-2">
              <Label className="text-slate-700 text-base font-bold flex items-center gap-2">
                <Video className="w-4 h-4 text-indigo-600" />
                {camLabel}
              </Label>
              <Select
                value={videoDeviceId}
                onValueChange={setVideoDeviceId}
                disabled={!videoTrack}
              >
                <SelectTrigger className="bg-white border-slate-300 text-slate-700 hover:border-indigo-400 h-11 rounded-lg shadow-sm w-full">
                  <SelectValue
                    placeholder="Select camera"
                    className="truncate"
                  />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 rounded-lg shadow-lg max-h-[200px] overflow-y-auto w-full">
                  {videoDevices.filter(device => device.deviceId).map((device) => (
                    <SelectItem
                      key={device.deviceId}
                      value={device.deviceId}
                      className="text-slate-700 hover:bg-slate-100"
                    >
                      <span className="block truncate">
                        {device.label ||
                          `Camera ${device.deviceId.slice(0, 5)}`}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Right Side - Audio Settings */}
          <div className="space-y-4">
            <Card className="bg-white border-slate-200 shadow-lg">
              <CardContent className="p-5 space-y-4">
                {/* Audio Option Header */}
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-full flex items-center justify-center">
                    <Volume2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-slate-800 font-semibold">
                    Audio Settings
                  </span>
                </div>

                {/* Microphone Selection */}
                <div className="space-y-2">
                  <Label className="text-slate-700 text-sm font-bold flex items-center gap-2">
                    <Mic className="w-3.5 h-3.5 text-indigo-600" />
                    {micLabel}
                  </Label>
                  <Select
                    value={audioDeviceId}
                    onValueChange={setAudioDeviceId}
                    disabled={!audioTrack}
                  >
                    <SelectTrigger className="bg-slate-50 border-slate-300 text-slate-700 hover:border-indigo-400 h-10 rounded-lg w-full">
                      <SelectValue
                        placeholder="Select microphone"
                        className="truncate"
                      />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-slate-200 rounded-lg shadow-lg max-h-[200px] overflow-y-auto w-full">
                      {audioDevices.filter(device => device.deviceId).map((device) => (
                        <SelectItem
                          key={device.deviceId}
                          value={device.deviceId}
                          className="text-slate-700 hover:bg-slate-100"
                        >
                          <span className="block truncate">
                            {device.label ||
                              `Microphone ${device.deviceId.slice(0, 5)}`}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Speaker Selection */}
                <div className="space-y-2">
                  <Label className="text-slate-700 text-sm font-bold flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                    Speaker
                  </Label>
                  <Select>
                    <SelectTrigger className="bg-slate-50 border-slate-300 text-slate-700 hover:border-indigo-400 h-10 rounded-lg w-full">
                      <SelectValue
                        placeholder="Select speaker"
                        className="truncate"
                      />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-slate-200 rounded-lg shadow-lg max-h-[200px] overflow-y-auto w-full">
                      {audioOutputDevices.filter(device => device.deviceId).map((device) => (
                        <SelectItem
                          key={device.deviceId}
                          value={device.deviceId}
                          className="text-slate-700 hover:bg-slate-100"
                        >
                          <span className="block truncate">
                            {device.label ||
                              `Speaker ${device.deviceId.slice(0, 5)}`}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Section - Name Input and Join Button */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Input */}
          <div className="space-y-2">
            <Input
              id="username"
              name="username"
              type="text"
              value={isMounted ? username : ""}
              placeholder="Enter your name"
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              className="h-12 bg-white border-slate-300 text-slate-700 placeholder:text-slate-400 rounded-lg text-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              className="h-10 px-6 text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-300"
              onClick={() => window.history.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid}
              className="h-10 px-8 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-bold text-lg rounded-lg shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {joinLabel}
            </Button>
          </div>

          {!isValid && username === "" && (
            <p className="text-xs text-slate-600 text-center flex items-center justify-center gap-1.5">
              <span className="text-amber-500">⚠️</span>
              Please enter your name to continue
            </p>
          )}
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <a
            href="#"
            className="text-indigo-600 hover:text-indigo-700 text-sm underline"
          >
            Need help?
          </a>
        </div>
      </div>
    </div>
  );
}
