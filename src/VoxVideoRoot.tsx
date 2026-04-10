import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  continueRender,
  delayRender,
  Sequence,
  staticFile,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  VoxAnimatedBackground,
  VoxTitleWithAnimation,
  VoxDataCardWithAnimation,
  VoxChartWithAnimation,
} from "./VoxAnimatedElements";

const VOX_COLORS = {
  background: "#0a0a0a",
  surface: "#141414",
  accent: "#ff3b30",
  text: "#ffffff",
  textSecondary: "#8e8e93",
  highlight: "#ffcc00",
  chartGreen: "#34c759",
  chartRed: "#ff3b30",
  overlay: "rgba(0,0,0,0.7)",
};

const timeToFrames = (time: number, fps: number) => Math.floor(time * fps);

const Scene: React.FC<{
  start: number;
  duration: number;
  component: React.FC<any>;
  props: Record<string, any>;
  transitionDuration?: number;
}> = ({ start, duration, component: Component, props, transitionDuration = 15 }) => {
  const frame = useCurrentFrame() ?? 0;
  const fps = 30;
  const startFrame = timeToFrames(start, fps);
  const endFrame = startFrame + timeToFrames(duration, fps);
  const transitionFrames = transitionDuration;

  const opacity = interpolate(
    frame,
    [
      startFrame,
      startFrame + transitionFrames,
      endFrame - transitionFrames,
      endFrame,
    ],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <Sequence
      from={timeToFrames(start, 30)}
      durationInFrames={timeToFrames(duration, 30)}
    >
      <AbsoluteFill style={{ opacity }}>
        <Component {...props} />
      </AbsoluteFill>
    </Sequence>
  );
};

export const VoxVideo: React.FC<{
  audioFile?: string;
  transcriptFile?: string;
  fps?: number;
}> = (props) => {
  const { audioFile, transcriptFile } = props;
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    if (transcriptFile) {
      fetch(transcriptFile)
        .then((res) => res.json())
        .then(() => continueRender(handle))
        .catch((err) => {
          console.error("Error loading transcript:", err);
          continueRender(handle);
        });
    } else {
      continueRender(handle);
    }
  }, [transcriptFile, handle]);

  const scenes = [
    {
      start: 2,
      duration: 5,
      component: VoxTitleWithAnimation,
      props: {
        mainText: "THE FUTURE",
        subText: "of artificial intelligence is here",
        from: 2,
        bgVariant: "aurora" as const,
      },
    },
    {
      start: 9,
      duration: 6,
      component: VoxDataCardWithAnimation,
      props: {
        title: "Global AI Market",
        value: "$196B",
        change: "27%",
        changeType: "up" as const,
        from: 9,
        bgVariant: "gradient" as const,
      },
    },
    {
      start: 17,
      duration: 7,
      component: VoxChartWithAnimation,
      props: {
        title: "AI ADOPTION BY SECTOR",
        data: [45, 62, 38, 75, 55],
        labels: ["Tech", "Finance", "Health", "Retail", "Media"],
        highlightIndex: 3,
        from: 17,
        bgVariant: "grid" as const,
      },
    },
    {
      start: 26,
      duration: 6,
      component: VoxDataCardWithAnimation,
      props: {
        title: "Annual Growth Rate",
        value: "38%",
        change: "12%",
        changeType: "up" as const,
        from: 26,
        bgVariant: "particles" as const,
      },
    },
    {
      start: 34,
      duration: 7,
      component: VoxTitleWithAnimation,
      props: {
        mainText: "GLOBAL REACH",
        subText: "AI research spans every continent",
        from: 34,
        bgVariant: "aurora" as const,
      },
    },
    {
      start: 43,
      duration: 6,
      component: VoxTitleWithAnimation,
      props: {
        mainText: "WHAT'S NEXT",
        from: 43,
        bgVariant: "gradient" as const,
      },
    },
    {
      start: 51,
      duration: 5,
      component: VoxTitleWithAnimation,
      props: {
        mainText: "The revolution",
        subText: "is just beginning.",
        from: 51,
        bgVariant: "aurora" as const,
      },
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.background }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      {scenes.map((scene, index) => (
        <Scene key={index} {...scene} />
      ))}
    </AbsoluteFill>
  );
};

export const VoxVideoRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VoxVideo"
        component={VoxVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

export default VoxVideoRoot;
