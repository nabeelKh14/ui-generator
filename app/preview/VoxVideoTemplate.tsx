"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  staticFile,
  interpolate,
  registerRoot,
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

const VOX_FONTS = {
  display: "'Vox Grotesk', 'SF Pro Display', -apple-system, sans-serif",
  body: "'Vox Grotesk', 'SF Pro Text', -apple-system, sans-serif",
  mono: "'SF Mono', Menlo, monospace",
};

const timeToFrames = (time: number, fps: number) => Math.floor(time * fps);

const FadeIn: React.FC<{
  children: React.ReactNode;
  from: number;
  duration?: number;
}> = ({ children, from, duration = 30 }) => {
  const frame = useCurrentFrame() ?? 0;
  const opacity = interpolate(frame, [from, from + duration], [0, 1], {
    extrapolateRight: "clamp",
  });

  return <div style={{ opacity, transition: "opacity 0.1s" }}>{children}</div>;
};

const SlideUp: React.FC<{
  children: React.ReactNode;
  from: number;
  duration?: number;
  delay?: number;
}> = ({ children, from, duration = 30, delay = 0 }) => {
  const frame = useCurrentFrame() ?? 0;
  const progress = interpolate(
    frame,
    [from + delay, from + delay + duration],
    [0, 1],
    { extrapolateRight: "clamp" },
  );
  const y = interpolate(progress, [0, 1], [50, 0]);

  return <div style={{ transform: `translateY(${y}px)` }}>{children}</div>;
};

const VoxTitleCard: React.FC<{
  title: string;
  subtitle?: string;
  from: number;
}> = ({ title, subtitle, from }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const frameNum = frame ?? 0;
  const titleOpacity = interpolate(frameNum, [from, from + 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frameNum, [from, from + 20], [30, 0], {
    extrapolateRight: "clamp",
  });
  const subtitleOpacity = interpolate(
    frameNum,
    [from + 15, from + 35],
    [0, 1],
    {
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.background }}>
      <div
        style={{
          position: "absolute",
          bottom: height * 0.35,
          left: width * 0.1,
          width: width * 0.8,
        }}
      >
        <h1
          style={{
            fontFamily: VOX_FONTS.display,
            fontSize: "96px",
            fontWeight: 700,
            color: VOX_COLORS.text,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            margin: 0,
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              fontFamily: VOX_FONTS.body,
              fontSize: "36px",
              color: VOX_COLORS.textSecondary,
              marginTop: 20,
              opacity: subtitleOpacity,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 80,
          left: width * 0.1,
          width: 100,
          height: 4,
          backgroundColor: VOX_COLORS.accent,
          opacity: titleOpacity,
        }}
      />
    </AbsoluteFill>
  );
};

const VoxDataCard: React.FC<{
  title: string;
  value: string;
  change?: string;
  changeType?: "up" | "down";
  from: number;
  duration?: number;
}> = ({ title, value, change, changeType = "up", from, duration = 60 }) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  const opacity = interpolate(frame, [from, from + 15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [from, from + 20], [0.95, 1], {
    extrapolateRight: "clamp",
  });
  const valueScale = interpolate(frame, [from + 15, from + 35], [0.8, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.surface }}>
      <div
        style={{
          position: "absolute",
          top: height * 0.3,
          left: width * 0.1,
          width: width * 0.35,
          padding: 40,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <p
          style={{
            fontFamily: VOX_FONTS.body,
            fontSize: "24px",
            color: VOX_COLORS.textSecondary,
            marginBottom: 16,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          {title}
        </p>
        <p
          style={{
            fontFamily: VOX_FONTS.display,
            fontSize: "96px",
            fontWeight: 700,
            color: VOX_COLORS.text,
            margin: 0,
            transform: `scale(${valueScale})`,
            transformOrigin: "left center",
          }}
        >
          {value}
        </p>
        {change && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 16,
            }}
          >
            <span
              style={{
                fontFamily: VOX_FONTS.mono,
                fontSize: "24px",
                color:
                  changeType === "up"
                    ? VOX_COLORS.chartGreen
                    : VOX_COLORS.chartRed,
              }}
            >
              {changeType === "up" ? "↑" : "↓"} {change}
            </span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const VoxChart: React.FC<{
  title: string;
  data: number[];
  labels: string[];
  from: number;
  highlightIndex?: number;
}> = ({ title, data, labels, from, highlightIndex }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const chartHeight = height * 0.35;
  const chartWidth = width * 0.7;
  const barWidth = (chartWidth / data.length) * 0.7;
  const gap = (chartWidth / data.length) * 0.3;
  const maxValue = Math.max(...data);

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.background }}>
      <div
        style={{
          position: "absolute",
          top: height * 0.15,
          left: width * 0.15,
          width: chartWidth,
          height: chartHeight + 80,
        }}
      >
        <h3
          style={{
            fontFamily: VOX_FONTS.body,
            fontSize: "28px",
            color: VOX_COLORS.textSecondary,
            marginBottom: 30,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          {title}
        </h3>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            height: chartHeight,
            gap,
          }}
        >
          {data.map((value, index) => {
            const isHighlighted = highlightIndex === index;
            const barHeight = (value / maxValue) * chartHeight;
            const barOpacity = interpolate(
              frame,
              [from + index * 5, from + index * 5 + 20],
              [0, 1],
              { extrapolateRight: "clamp" },
            );

            return (
              <div
                key={index}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: barWidth,
                    height: barHeight,
                    backgroundColor: isHighlighted
                      ? VOX_COLORS.accent
                      : VOX_COLORS.text,
                    opacity: barOpacity * (isHighlighted ? 1 : 0.6),
                    borderRadius: isHighlighted ? 8 : 4,
                  }}
                />
                <span
                  style={{
                    fontFamily: VOX_FONTS.mono,
                    fontSize: "16px",
                    color: isHighlighted
                      ? VOX_COLORS.text
                      : VOX_COLORS.textSecondary,
                    marginTop: 12,
                  }}
                >
                  {labels[index]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VoxMapAnimation: React.FC<{
  from: string;
  to: string;
  label: string;
  animStart: number;
}> = ({ from: fromLabel, to: toLabel, label, animStart }) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  const fromX = width * 0.25;
  const toX = width * 0.75;
  const progress = interpolate(frame, [animStart + 20, animStart + 60], [0, 1], {
    extrapolateRight: "clamp",
  });
  const dotX = fromX + (toX - fromX) * progress;

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.background }}>
      <div
        style={{
          position: "absolute",
          top: height * 0.3,
          left: width * 0.15,
          width: width * 0.7,
        }}
      >
        <div
          style={{
            height: 2,
            backgroundColor: VOX_COLORS.textSecondary,
            position: "relative",
            opacity: interpolate(frame, [animStart, animStart + 10], [0, 0.3], {
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              position: "absolute",
              left: dotX - 12,
              top: -12,
              width: 24,
              height: 24,
              borderRadius: "50%",
              backgroundColor: VOX_COLORS.accent,
              boxShadow: `0 0 20px ${VOX_COLORS.accent}`,
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 40,
          }}
        >
          <span
            style={{
              fontFamily: VOX_FONTS.display,
              fontSize: "48px",
              fontWeight: 700,
              color: VOX_COLORS.text,
            }}
          >
            {fromLabel}
          </span>
          <span
            style={{
              fontFamily: VOX_FONTS.display,
              fontSize: "48px",
              fontWeight: 700,
              color: VOX_COLORS.text,
            }}
          >
            {toLabel}
          </span>
        </div>
        <p
          style={{
            fontFamily: VOX_FONTS.body,
            fontSize: "24px",
            color: VOX_COLORS.textSecondary,
            textAlign: "center",
            marginTop: 20,
          }}
        >
          {label}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const VoxClosingCard: React.FC<{
  text: string;
  from: number;
}> = ({ text, from }) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  const opacity = interpolate(frame, [from, from + 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.background }}>
      <div
        style={{
          position: "absolute",
          top: height * 0.4,
          left: width * 0.1,
          width: width * 0.8,
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: VOX_FONTS.display,
            fontSize: "56px",
            fontWeight: 500,
            color: VOX_COLORS.text,
            lineHeight: 1.3,
            opacity,
          }}
        >
          {text}
        </p>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: width * 0.4,
          width: width * 0.2,
          height: 3,
          backgroundColor: VOX_COLORS.accent,
          opacity,
        }}
      />
    </AbsoluteFill>
  );
};

type Scene = {
  start: number;
  duration: number;
  component: React.FC<any>;
  props?: Record<string, any>;
};

const defaultScenes: Scene[] = [
  {
    start: 2,
    duration: 5,
    component: VoxTitleWithAnimation,
    props: {
      mainText: "THE FUTURE",
      subText: "of artificial intelligence is here",
      from: 2,
      bgVariant: "aurora",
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
      changeType: "up",
      from: 9,
      bgVariant: "gradient",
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
      bgVariant: "grid",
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
      changeType: "up",
      from: 26,
      bgVariant: "particles",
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
      bgVariant: "aurora",
    },
  },
  {
    start: 43,
    duration: 6,
    component: VoxTitleWithAnimation,
    props: {
      mainText: "WHAT'S NEXT",
      from: 43,
      bgVariant: "gradient",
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
      bgVariant: "aurora",
    },
  },
];

export const GeneratedVideo: React.FC<{
  audioFile?: string;
  transcriptFile?: string;
  fps?: number;
  width?: number;
  height?: number;
}> = (props) => {
  const videoConfig = useVideoConfig();
  const fps = props.fps || videoConfig.fps || 30;
  const { audioFile, transcriptFile } = props;
  const [transcript, setTranscript] = useState<any[] | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    if (transcriptFile) {
      fetch(transcriptFile)
        .then((res) => res.json())
        .then((data) => {
          setTranscript(data);
          continueRender(handle);
        })
        .catch((err) => {
          console.error("Error loading transcript:", err);
          continueRender(handle);
        });
    } else {
      continueRender(handle);
    }
  }, [transcriptFile, handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: VOX_COLORS.background }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}

      {defaultScenes.map((scene, index) => {
        const startFrame = timeToFrames(scene.start, fps);
        const durationInFrames = timeToFrames(scene.duration, fps);

        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <scene.component {...scene.props} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const VoxVideoRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GeneratedVideo"
        component={GeneratedVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(() => <VoxVideoRoot />);
