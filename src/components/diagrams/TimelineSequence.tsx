"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description?: string;
}

interface TimelineSequenceProps {
  events: TimelineEvent[];
  direction?: "horizontal" | "vertical";
  lineColor?: string;
  nodeColor?: string;
  animationDelay?: number;
  startFrame?: number;
  height?: number;
}

export const TimelineSequence: React.FC<TimelineSequenceProps> = ({
  events,
  direction = "horizontal",
  lineColor = "#333",
  nodeColor = "#E3120B",
  animationDelay = 15,
  startFrame = 0,
  height = 300,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalWidth = events.length * 200;
  const lineY = height / 2;

  const animateNode = (index: number) => {
    const delay = startFrame + index * animationDelay;
    const progress = interpolate(
      frame,
      [delay, delay + fps * 0.3],
      [0, 1],
      { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) }
    );

    const lineProgress = index > 0
      ? interpolate(
          frame,
          [startFrame + (index - 1) * animationDelay + fps * 0.2, startFrame + index * animationDelay],
          [0, 1],
          { extrapolateRight: "clamp" }
        )
      : 0;

    return { scale: progress, lineProgress };
  };

  const textOpacity = (index: number) => {
    const delay = startFrame + index * animationDelay + fps * 0.2;
    return interpolate(
      frame,
      [delay, delay + fps * 0.3],
      [0, 1],
      { extrapolateRight: "clamp" }
    );
  };

  if (direction === "vertical") {
    return (
      <div style={{ width: "100%", padding: "20px 40px" }}>
        {events.map((event, index) => {
          const anim = animateNode(index);
          const opacity = textOpacity(index);

          return (
            <div
              key={event.id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                marginBottom: index < events.length - 1 ? 40 : 0,
                position: "relative",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  marginRight: 30,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    backgroundColor: nodeColor,
                    transform: `scale(${anim.scale})`,
                    boxShadow: `0 0 20px ${nodeColor}`,
                  }}
                />
                {index < events.length - 1 && (
                  <div
                    style={{
                      width: 2,
                      height: 60,
                      backgroundColor: lineColor,
                      marginTop: 8,
                      transformOrigin: "top",
                      transform: `scaleY(${anim.lineProgress})`,
                    }}
                  />
                )}
              </div>

              <div
                style={{
                  opacity,
                  transform: `translateY(${(1 - opacity) * 20}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    color: nodeColor,
                    fontWeight: 600,
                    fontFamily: "monospace",
                    marginBottom: 4,
                  }}
                >
                  {event.date}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    color: "#F0EDE6",
                    fontWeight: 600,
                    marginBottom: event.description ? 4 : 0,
                  }}
                >
                  {event.title}
                </div>
                {event.description && (
                  <div
                    style={{
                      fontSize: 14,
                      color: "#888",
                      maxWidth: 400,
                    }}
                  >
                    {event.description}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <svg width={totalWidth + 100} height={height} style={{ overflow: "visible" }}>
      <line
        x1={50}
        y1={lineY}
        x2={totalWidth + 50}
        y2={lineY}
        stroke={lineColor}
        strokeWidth={2}
      />

      {events.map((event, index) => {
        const x = 50 + index * 200 + 100;
        const anim = animateNode(index);
        const opacity = textOpacity(index);

        return (
          <g key={event.id}>
            <circle
              cx={x}
              cy={lineY}
              r={8 * anim.scale}
              fill={nodeColor}
              opacity={anim.scale}
            />

            <circle
              cx={x}
              cy={lineY}
              r={16}
              fill="none"
              stroke={nodeColor}
              strokeWidth={1}
              opacity={anim.scale * 0.3}
            />

            <text
              x={x}
              y={lineY - 30}
              textAnchor="middle"
              fill={nodeColor}
              fontSize={12}
              fontFamily="monospace"
              fontWeight={600}
              opacity={opacity}
            >
              {event.date}
            </text>

            <text
              x={x}
              y={lineY + 40}
              textAnchor="middle"
              fill="#F0EDE6"
              fontSize={14}
              fontFamily="sans-serif"
              fontWeight={600}
              opacity={opacity}
            >
              {event.title}
            </text>

            {event.description && (
              <text
                x={x}
                y={lineY + 60}
                textAnchor="middle"
                fill="#888"
                fontSize={11}
                fontFamily="sans-serif"
                opacity={opacity * 0.8}
              >
                {event.description.length > 30
                  ? event.description.substring(0, 30) + "..."
                  : event.description}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default TimelineSequence;
