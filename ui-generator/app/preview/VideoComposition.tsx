"use client";

import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig } from "remotion";
import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

export const VideoComposition: React.FC<{
  audioFile: string;
  transcriptFile: string;
}> = ({ audioFile, transcriptFile }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const [transcript, setTranscript] = useState<any[]>([]);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(`/${transcriptFile}`)
      .then(res => res.json())
      .then(data => {
        setTranscript(data);
        continueRender(handle);
      })
      .catch(err => {
        console.error("Failed to load transcript", err);
        continueRender(handle);
      });
  }, [transcriptFile, handle]);

  // Find the current phrase based on the frame
  const currentTime = frame / fps;
  const currentPhrase = transcript.find(
    (t) => currentTime >= t.start && currentTime <= t.end
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "black", justifyContent: "center", alignItems: "center" }}>
      {audioFile && <Audio src={`/${audioFile}`} />}
      
      {currentPhrase ? (
        <div style={{
          color: "white",
          fontSize: "48px",
          fontWeight: "bold",
          textAlign: "center",
          fontFamily: "sans-serif",
          padding: "0 40px",
          textShadow: "0 4px 8px rgba(0,0,0,0.5)"
        }}>
          {currentPhrase.text}
        </div>
      ) : (
        <div style={{ color: "white" }}>{/* Empty state when no phrase matches */}</div>
      )}
    </AbsoluteFill>
  );
};
