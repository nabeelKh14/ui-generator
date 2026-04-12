"use client";

import { Player } from "@remotion/player";
import { GeneratedVideo } from "./GeneratedVideo";
import { useEffect, useState } from "react";

export const PlayerWrapper: React.FC<{
  audioFile: string;
  transcriptFile: string;
  style?: string;
}> = ({ audioFile, transcriptFile, style = "taste" }) => {
  const [durationInFrames, setDurationInFrames] = useState<number | null>(null);
  const [transcriptData, setTranscriptData] = useState<any[] | null>(null);

  useEffect(() => {
    fetch(`/${transcriptFile}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch transcript: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        setTranscriptData(data);
        if (data && data.length > 0) {
          const lastPhrase = data[data.length - 1];
          // Add a small buffer of 1 second (30 frames) to the end
          setDurationInFrames(Math.ceil(lastPhrase.end * 30) + 30);
        } else {
          setDurationInFrames(300); // fallback
        }
      })
      .catch(err => {
        console.error("Failed to load transcript", err);
        setDurationInFrames(300); // fallback
      });
  }, [transcriptFile]);

  if (durationInFrames === null || transcriptData === null) {
    return <div className="aspect-video bg-black rounded-xl mb-8 flex items-center justify-center text-white/50">Loading player...</div>;
  }

  return (
    <div className="w-full aspect-video rounded-xl overflow-hidden mb-8 border border-gray-200 shadow-sm bg-black relative">
      <Player
        component={GeneratedVideo}
        inputProps={{ audioFile, transcriptFile, transcriptData, style }}
        durationInFrames={durationInFrames}
        fps={30}
        compositionWidth={1920}
        compositionHeight={1080}
        style={{
          width: "100%",
          height: "100%",
          position: "absolute",
          top: 0,
          left: 0
        }}
        controls
      />
    </div>
  );
};
