import React, { forwardRef, useCallback, useMemo } from 'react';
import { Track } from 'livekit-client';
import { isTrackReference, isTrackReferencePinned } from '@livekit/components-core';
import {
  AudioTrack,
  VideoTrack,
  ConnectionQualityIndicator,
  ParticipantName,
  TrackMutedIndicator,
  ParticipantContext,
  TrackRefContext,
  FocusToggle,
  ParticipantPlaceholder,
  BarVisualizer,
  useEnsureTrackRef,
  useFeatureContext,
  useMaybeLayoutContext,
  useMaybeParticipantContext,
  useMaybeTrackRefContext,
  useParticipantTile,
  useIsEncrypted,
  useVoiceAssistant,
} from '@livekit/components-react';
import { Lock, ScreenShare } from 'lucide-react';

/**
 * The `ParticipantContextIfNeeded` component only creates a `ParticipantContext`
 * if there is no `ParticipantContext` already.
 */
export function ParticipantContextIfNeeded(props) {
  const hasContext = !!useMaybeParticipantContext();
  return props.participant && !hasContext ? (
    <ParticipantContext.Provider value={props.participant}>
      {props.children}
    </ParticipantContext.Provider>
  ) : (
    <>{props.children}</>
  );
}

/**
 * Only create a `TrackRefContext` if there is no `TrackRefContext` already.
 */
export function TrackRefContextIfNeeded(props) {
  const hasContext = !!useMaybeTrackRefContext();
  return props.trackRef && !hasContext ? (
    <TrackRefContext.Provider value={props.trackRef}>{props.children}</TrackRefContext.Provider>
  ) : (
    <>{props.children}</>
  );
}

/**
 * The `ParticipantTile` component is the base utility wrapper for displaying a visual representation of a participant.
 * Shows BarVisualizer for agent participants with audio-only.
 */
export const ParticipantTile = forwardRef(
  function ParticipantTile(
    {
      trackRef,
      children,
      onParticipantClick,
      disableSpeakingIndicator,
      ...htmlProps
    },
    ref,
  ) {
    const trackReference = useEnsureTrackRef(trackRef);

    const { elementProps } = useParticipantTile({
      htmlProps,
      disableSpeakingIndicator,
      onParticipantClick,
      trackRef: trackReference,
    });
    const isEncrypted = useIsEncrypted(trackReference.participant);
    const layoutContext = useMaybeLayoutContext();
    const autoManageSubscription = useFeatureContext()?.autoSubscription;

    // Use the VoiceAssistant hook to get agent's audio/video tracks and state
    const { agent, state, audioTrack, videoTrack } = useVoiceAssistant();

    const handleSubscribe = useCallback(
      (subscribed) => {
        if (
          trackReference.source &&
          !subscribed &&
          layoutContext &&
          layoutContext.pin.dispatch &&
          isTrackReferencePinned(trackReference, layoutContext.pin.state)
        ) {
          layoutContext.pin.dispatch({ msg: 'clear_pin' });
        }
      },
      [trackReference, layoutContext],
    );

    // Check if this tile's participant is the agent
    const isAgent = useMemo(() => {
      if (!agent || !trackReference.participant) return false;
      return trackReference.participant.identity === agent.identity;
    }, [agent, trackReference.participant]);

    // Check if the agent has video
    const hasVideo = useMemo(() => {
      if (!isAgent) return true; // Non-agents show normal tile
      return videoTrack?.publication?.track && !videoTrack.publication.isMuted;
    }, [isAgent, videoTrack]);

    // Determine if we should show the bar visualizer (agent with audio only)
    const showBarVisualizer = isAgent && !hasVideo;

    console.log("ParticipantTile Debug:", {
      isAgent,
      hasVideo,
      showBarVisualizer,
      state,
      audioTrack,
      videoTrack,
      participantIdentity: trackReference.participant?.identity,
      agentIdentity: agent?.identity,
    });

    return (
      <div ref={ref} style={{ position: 'relative' }} {...elementProps}>
        <TrackRefContextIfNeeded trackRef={trackReference}>
          <ParticipantContextIfNeeded participant={trackReference.participant}>
            {children ?? (
              <>
                {showBarVisualizer ? (
                  // Agent audio-only: Show BarVisualizer
                  <div className="lk-agent-visualizer-container" style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    height: '100%',
                    minHeight: '200px',
                    background: 'var(--lk-bg, #1a1a1a)',
                  }}>
                    {audioTrack?.publication?.track ? (
                      <>
                        <BarVisualizer
                          state={state}
                          track={audioTrack.publication.track}
                          barCount={7}
                          options={{
                            minHeight: 10,
                            maxHeight: 100,
                          }}
                          style={{
                            width: '60%',
                            height: '80%',
                          }}
                        />
                        {/* Also render audio track for playback */}
                        <AudioTrack
                          trackRef={audioTrack}
                          onSubscriptionStatusChanged={handleSubscribe}
                        />
                      </>
                    ) : (
                      // Fallback placeholder while waiting for audio track
                      <div style={{ color: 'white', textAlign: 'center' }}>
                        <ParticipantPlaceholder />
                        <p style={{ marginTop: '10px', fontSize: '14px', opacity: 0.7 }}>
                          {state === 'connecting' ? 'Connecting...' : 'Waiting for audio...'}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  // Normal video/audio handling
                  <>
                    {isTrackReference(trackReference) &&
                    (trackReference.publication?.kind === 'video' ||
                      trackReference.source === Track.Source.Camera ||
                      trackReference.source === Track.Source.ScreenShare) ? (
                      <VideoTrack
                        trackRef={trackReference}
                        onSubscriptionStatusChanged={handleSubscribe}
                        manageSubscription={autoManageSubscription}
                      />
                    ) : (
                      isTrackReference(trackReference) && (
                        <AudioTrack
                          trackRef={trackReference}
                          onSubscriptionStatusChanged={handleSubscribe}
                        />
                      )
                    )}
                    <div className="lk-participant-placeholder">
                      <ParticipantPlaceholder />
                    </div>
                  </>
                )}
                <div className="lk-participant-metadata">
                  <div className="lk-participant-metadata-item">
                    {trackReference.source === Track.Source.Camera ? (
                      <>
                        {isEncrypted && <Lock size={12} style={{ marginRight: '0.25rem' }} />}
                        <TrackMutedIndicator
                          trackRef={{
                            participant: trackReference.participant,
                            source: Track.Source.Microphone,
                          }}
                          show={'muted'}
                        ></TrackMutedIndicator>
                        <ParticipantName />
                      </>
                    ) : (
                      <>
                        <ScreenShare size={12} style={{ marginRight: '0.25rem' }} />
                        <ParticipantName>&apos;s screen</ParticipantName>
                      </>
                    )}
                  </div>
                  <ConnectionQualityIndicator className="lk-participant-metadata-item" />
                </div>
              </>
            )}
            <FocusToggle trackRef={trackReference} />
          </ParticipantContextIfNeeded>
        </TrackRefContextIfNeeded>
      </div>
    );
  },
);