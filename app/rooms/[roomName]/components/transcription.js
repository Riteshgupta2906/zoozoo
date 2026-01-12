import * as React from "react";

const StreamingText = ({ text, wpm = 200 }) => {
  const [displayedText, setDisplayedText] = React.useState("");

  React.useEffect(() => {
    const speed = 12000 / wpm;

    let index = 0;
    if (text.startsWith(displayedText) && displayedText !== "") {
      index = displayedText.length;
    } else {
      setDisplayedText("");
      index = 0;
    }

    const intervalId = setInterval(() => {
      if (index < text.length) {
        setDisplayedText((prev) => text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(intervalId);
      }
    }, speed);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, wpm]);

  return <span>{displayedText}</span>;
};

export function Transcription({ transcriptions, onClose }) {
  const ulRef = React.useRef(null); // ✅ Actually fixed - removed TypeScript syntax

  React.useEffect(() => {
    if (ulRef.current) {
      ulRef.current.scrollTo({ top: ulRef.current.scrollHeight });
    }
  }, [transcriptions]);

  return (
    <>
      {/* Header with close button - matches Chat component */}
      <div className="lk-chat-header">
        Transcription
        <button className="lk-close-button" onClick={onClose}>
          ✕
        </button>
      </div>

      {/* Scrollable transcript list - matches Chat component */}
      <ul className="lk-list lk-chat-messages" ref={ulRef}>
        {transcriptions.map((transcript, idx) => (
          <li key={idx} className="lk-chat-entry">
            <div className="lk-meta-data">
              <span className="lk-participant-name">
                {transcript.speaker === "candidate" ? "You" : "Interviewer"}
              </span>
              <span className="lk-timestamp">
                {new Date(transcript.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="lk-message-body">
              <StreamingText text={transcript.text} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
