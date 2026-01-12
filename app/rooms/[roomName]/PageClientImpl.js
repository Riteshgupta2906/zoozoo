"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { decodePassphrase } from "@/lib/client-utils";
//import { DebugMode } from "@/lib/debug";
import { KeyboardShortcuts } from "@/lib/keyboardShortcut";
import { RecordingIndicator } from "@/lib/recordingIndicatior";
import { SettingsMenu } from "@/lib/settingMenu";
import {
  formatChatMessageLinks,
  // PreJoin,
  RoomContext,
} from "@livekit/components-react";
import { PreJoin } from "./components/customPreJoin";
import {
  ExternalE2EEKeyProvider,
  VideoPresets,
  Room,
  DeviceUnsupportedError,
  RoomEvent,
} from "livekit-client";
import { useRouter } from "next/navigation";
import { useSetupE2EE } from "@/lib/useSetupE2EE";
import { useLowCPUOptimizer } from "@/lib/usePerformanceOptimiser";
import { CustomVideoConference } from "./components/CustomVideoConference";

const CONN_DETAILS_ENDPOINT =
  process.env.NEXT_PUBLIC_CONN_DETAILS_ENDPOINT ?? "/api/connection-details";
const SHOW_SETTINGS_MENU = process.env.NEXT_PUBLIC_SHOW_SETTINGS_MENU == "true";

export function PageClientImpl(props) {
  const { roomName, region, hq, codec } = props;
  const [preJoinChoices, setPreJoinChoices] = useState(undefined);

  const preJoinDefaults = useMemo(() => {
    return {
      username: "",
      videoEnabled: true,
      audioEnabled: true,
    };
  }, []);

  const [connectionDetails, setConnectionDetails] = useState(undefined);

  const handlePreJoinSubmit = useCallback(
    async (values) => {
      setPreJoinChoices(values);
      const url = new URL(CONN_DETAILS_ENDPOINT, window.location.origin);
      url.searchParams.append("roomName", roomName);
      url.searchParams.append("participantName", values.username);
      if (region) {
        url.searchParams.append("region", region);
      }
      const connectionDetailsResp = await fetch(url.toString());
      const connectionDetailsData = await connectionDetailsResp.json();
      setConnectionDetails(connectionDetailsData);
    },
    [roomName, region]
  );

  const handlePreJoinError = useCallback((e) => console.error(e), []);

  return (
    <main
      data-lk-theme="default"
      style={{ height: "100vh", overflow: "hidden" }}
    >
      {connectionDetails === undefined || preJoinChoices === undefined ? (
        <PreJoin
          defaults={preJoinDefaults}
          onSubmit={handlePreJoinSubmit}
          onError={handlePreJoinError}
        />
      ) : (
        <VideoConferenceComponent
          connectionDetails={connectionDetails}
          userChoices={preJoinChoices}
          options={{ codec, hq }}
        />
      )}
    </main>
  );
}

function VideoConferenceComponent(props) {
  const { userChoices, connectionDetails, options } = props;
  const keyProvider = useMemo(() => new ExternalE2EEKeyProvider(), []);
  const { worker, e2eePassphrase } = useSetupE2EE();
  const e2eeEnabled = !!(e2eePassphrase && worker);
  const [e2eeSetupComplete, setE2eeSetupComplete] = useState(false);
  const [transcriptions, setTranscriptions] = useState([]);

  // State for the question ID
  const [currentQuestionId, setCurrentQuestionId] = useState(null);

  // Create a Ref to hold the currentQuestionId
  const questionIdRef = useRef(currentQuestionId);

  // Keep the Ref in sync with the state
  useEffect(() => {
    questionIdRef.current = currentQuestionId;
  }, [currentQuestionId]);

  const roomOptions = useMemo(() => {
    let videoCodec = options.codec ? options.codec : "vp9";
    if (e2eeEnabled && (videoCodec === "av1" || videoCodec === "vp9")) {
      videoCodec = undefined;
    }
    const videoCaptureDefaults = {
      deviceId: userChoices.videoDeviceId ?? undefined,
      resolution: options.hq ? VideoPresets.h2160 : VideoPresets.h720,
    };
    const publishDefaults = {
      dtx: false,
      videoSimulcastLayers: options.hq
        ? [VideoPresets.h1080, VideoPresets.h720]
        : [VideoPresets.h540, VideoPresets.h216],
      red: !e2eeEnabled,
      videoCodec,
    };
    return {
      videoCaptureDefaults: videoCaptureDefaults,
      publishDefaults: publishDefaults,
      audioCaptureDefaults: {
        deviceId: userChoices.audioDeviceId ?? undefined,
      },
      adaptiveStream: true,
      dynacast: true,
      e2ee:
        keyProvider && worker && e2eeEnabled
          ? { keyProvider, worker }
          : undefined,
      singlePeerConnection: true,
    };
  }, [userChoices, options, e2eeEnabled, keyProvider, worker]);

  const room = useMemo(() => new Room(roomOptions), [roomOptions]);

  useEffect(() => {
    if (e2eeEnabled) {
      keyProvider
        .setKey(decodePassphrase(e2eePassphrase))
        .then(() => {
          room.setE2EEEnabled(true).catch((e) => {
            if (e instanceof DeviceUnsupportedError) {
              alert(
                `You're trying to join an encrypted meeting, but your browser does not support it. Please update it to the latest version and try again.`
              );
              console.error(e);
            } else {
              throw e;
            }
          });
        })
        .then(() => setE2eeSetupComplete(true));
    } else {
      setE2eeSetupComplete(true);
    }
  }, [e2eeEnabled, room, e2eePassphrase, keyProvider]);

  const connectOptions = useMemo(() => {
    return {
      autoSubscribe: true,
    };
  }, []);

  const router = useRouter();
  const handleOnLeave = useCallback(() => router.push("/"), [router]);

  const handleError = useCallback((error) => {
    console.error(error);
    alert(
      `Encountered an unexpected error, check the console logs for details: ${error.message}`
    );
  }, []);

  const handleEncryptionError = useCallback((error) => {
    console.error(error);
    alert(
      `Encountered an unexpected encryption error, check the console logs for details: ${error.message}`
    );
  }, []);

  const handleDataReceived = useCallback(
    (payload, participant, kind, topic) => {
      try {
        const decoder = new TextDecoder();
        const data = JSON.parse(decoder.decode(payload));

        console.log("Data message received:", data);

        // Handle metadata updates (like question_id tracking)
        if (data.type === "transcription" && data.question_id) {
          setCurrentQuestionId(data.question_id);
          console.log("Current question ID updated:", data.question_id);
        }
      } catch (error) {
        console.error("Error parsing data message:", error);
      }
    },
    []
  );

  useEffect(() => {
    room.on(RoomEvent.Disconnected, handleOnLeave);
    room.on(RoomEvent.EncryptionError, handleEncryptionError);
    room.on(RoomEvent.MediaDevicesError, handleError);
    room.on(RoomEvent.DataReceived, handleDataReceived);

    // Track cleanup functions
    const cleanupFns = [];
    // --- 1. Agent Streaming Handler ---
    try {
      const unregisterAgentStream = room.registerTextStreamHandler(
        "agent_transcription",
        async (reader, participantInfo) => {
          const streamId = reader.info.id;
          console.log("Agent transcription stream started:", streamId);

          // Add a new transcription entry for this stream
          setTranscriptions((prev) => [
            ...prev,
            {
              speaker: "interviewer",
              text: "", // Start empty
              timestamp: new Date().toISOString(),
              isFinal: false,
              questionId: questionIdRef.current || undefined,
              _streamId: streamId, // Internal tracking ID
            },
          ]);

          // Iterate over chunks as they arrive
          for await (const chunk of reader) {
            console.log("Agent transcription chunk:", chunk);
            setTranscriptions((prev) => {
              const newArr = [...prev];
              // Find the entry corresponding to this stream
              const index = newArr.findIndex((t) => t._streamId === streamId);
              if (index !== -1) {
                newArr[index] = {
                  ...newArr[index],
                  text: newArr[index].text + chunk,
                };
              }
              return newArr;
            });
          }

          // Mark as final when stream closes
          setTranscriptions((prev) => {
            const newArr = [...prev];
            const index = newArr.findIndex((t) => t._streamId === streamId);
            if (index !== -1) {
              newArr[index] = {
                ...newArr[index],
                isFinal: true,
              };
            }
            return newArr;
          });
        }
      );
      cleanupFns.push(unregisterAgentStream);
    } catch (error) {
      console.warn("Failed to register agent text stream handler:", error);
    }

    // --- 2. Regular/Legacy Transcription Handler (for user speech or fallbacks) ---
    try {
      const unregisterLkStream = room.registerTextStreamHandler(
        "lk.transcription",
        async (reader, participantInfo) => {
          try {
            const message = await reader.readAll();
            console.log("Regular transcription message:", message);

            const isFinal =
              reader.info.attributes["lk.transcription_final"] === "true";

            // Avoid adding agent transcripts here if they are already handled by agent_transcription
            // We can check if speaker is local (user)
            const isLocalParticipant =
              participantInfo.identity === room.localParticipant.identity;

            // Only proceed if it's the user OR if it's the agent but not covered by our stream (fallback logic)
            // Ideally, we prefer the 'agent_transcription' for the agent.

            if (isFinal && message.trim()) {
              setTranscriptions((prev) => [
                ...prev,
                {
                  speaker: isLocalParticipant ? "candidate" : "interviewer",
                  text: message,
                  timestamp: new Date().toISOString(),
                  isFinal: true,
                  questionId: questionIdRef.current || undefined,
                },
              ]);
            }
          } catch (error) {
            console.error("Error reading text stream:", error);
          }
        }
      );
      cleanupFns.push(unregisterLkStream);
    } catch (error) {
      console.warn("Failed to register text stream handler:", error);
    }

    if (e2eeSetupComplete) {
      room
        .connect(
          connectionDetails.serverUrl,
          connectionDetails.participantToken,
          connectOptions
        )
        .catch((error) => {
          handleError(error);
        });

      if (userChoices.videoEnabled) {
        room.localParticipant.setCameraEnabled(true).catch((error) => {
          handleError(error);
        });
      }
      if (userChoices.audioEnabled) {
        room.localParticipant.setMicrophoneEnabled(true).catch((error) => {
          handleError(error);
        });
      }
    }

    return () => {
      room.off(RoomEvent.Disconnected, handleOnLeave);
      room.off(RoomEvent.EncryptionError, handleEncryptionError);
      room.off(RoomEvent.MediaDevicesError, handleError);
      room.off(RoomEvent.DataReceived, handleDataReceived);
      cleanupFns.forEach((fn) => fn && fn());
      room.disconnect();
    };
  }, [
    e2eeSetupComplete,
    room,
    connectionDetails,
    userChoices,
    connectOptions,
    handleOnLeave,
    handleError,
    handleEncryptionError,
    handleDataReceived,
  ]);

  const lowPowerMode = useLowCPUOptimizer(room);

  useEffect(() => {
    if (lowPowerMode) {
      console.warn("Low power mode enabled");
    }
  }, [lowPowerMode]);

  // State for transcription drawer
  const [showTranscription, setShowTranscription] = useState(false);

  const CustomSettingsMenu = useCallback(
    (props) => (
      <SettingsMenu
        {...props}
        onOpenTranscription={() => setShowTranscription(true)}
      />
    ),
    []
  );

  return (
    <div className="lk-room-container" style={{ height: "100%" }}>
      <RoomContext.Provider value={room}>
        <KeyboardShortcuts />
        <CustomVideoConference
          chatMessageFormatter={formatChatMessageLinks}
          SettingsComponent={SHOW_SETTINGS_MENU ? SettingsMenu : undefined}
          transcriptions={transcriptions} // Pass transcriptions here
        />
        {/* <DebugMode /> */}
        <RecordingIndicator />
      </RoomContext.Provider>
    </div>
  );
}
