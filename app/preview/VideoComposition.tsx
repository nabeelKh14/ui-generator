"use client";

import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig } from "remotion";
import { useEffect, useState, useMemo } from "react";
import { continueRender, delayRender } from "remotion";

const groupWordsIntoPhrases = (words: any[], maxWordsPerPhrase: number = 8): any[] => {
  const phrases: any[] = [];
  let currentPhrase: any[] = [];

  words.forEach((word, i) => {
    if (word.type === 'word') {
      currentPhrase.push(word);
      if (currentPhrase.length >= maxWordsPerPhrase || i === words.length - 1 || word.text.endsWith('.') || word.text.endsWith(',')) {
        phrases.push({
          text: currentPhrase.map(w => w.text).join(' '),
          start: currentPhrase[0].start,
          end: currentPhrase[currentPhrase.length - 1].end,
        });
        currentPhrase = [];
      }
    } else if (word.type === 'cue') {
      if (currentPhrase.length > 0) {
        phrases.push({
          text: currentPhrase.map(w => w.text).join(' '),
          start: currentPhrase[0].start,
          end: currentPhrase[currentPhrase.length - 1].end,
        });
        currentPhrase = [];
      }
      phrases.push(word);
    }
  });
  return phrases;
};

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

  const phrases = useMemo(() => groupWordsIntoPhrases(transcript), [transcript]);

  const currentTime = frame / fps;
  const currentPhrase = phrases.find(
    (p) => p.type === 'cue' || currentTime >= p.start && currentTime <= p.end
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "black", justifyContent: "center", alignItems: "center" }}>
      {audioFile && <Audio src={`/${audioFile}`} />}
      
      {currentPhrase ? (
        currentPhrase.type === 'cue' ? (
          <div style={{
            color: "#4DFF6E",
            fontSize: "24px",
            fontFamily: "monospace",
            textAlign: "center",
          }}>
            {currentPhrase.text}
          </div>
        ) : (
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
        )
      ) : (
        <div style={{ color: "white" }}>{/* Empty state when no phrase matches */}</div>
      )}
    </AbsoluteFill>
  );
};