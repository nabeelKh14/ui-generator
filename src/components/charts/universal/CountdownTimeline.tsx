"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface TimelineEvent {
  quarter: string;
  label: string;
  value?: string;
  isUnknown?: boolean;
}

interface CountdownTimelineProps {
  events?: TimelineEvent[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const CountdownTimeline: React.FC<CountdownTimelineProps> = ({
  events = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const defaultEvents: TimelineEvent[] = [
    { quarter: "Q1", label: "$555B peak" },
    { quarter: "Q3", label: "cracks emerge" },
    { quarter: "Q4", label: "−$200B", value: "−$200B" },
    { quarter: "?2025", label: "", isUnknown: true },
  ];

  const timelineEvents = events.length > 0 ? events : defaultEvents;
  const spineX = 50;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={spineX} y1={10} x2={spineX} y2={140} stroke={colors.negative} strokeWidth={2.5} strokeDasharray={200} />

      {timelineEvents.map((event, i) => {
        const y = 25 + i * 45;
        const delay = startFrame + i * 200;
        const progress = animate ? interpolate(frame, [delay, delay + 400], [0, 1], { extrapolateRight: "clamp" }) : 1;

        return (
          <g key={i}>
            <circle cx={spineX} cy={y} r={10} fill={event.isUnknown ? "none" : colors.negative} stroke={colors.negative} strokeWidth={event.isUnknown ? 2 : 0} strokeDasharray={event.isUnknown ? "3,2" : undefined} opacity={progress} />
            <text x={spineX} y={y + 4} textAnchor="middle" fontSize={7} fill={colors.primary} fontWeight={700} opacity={progress}>{event.quarter}</text>

            {!event.isUnknown && <text x={68} y={y + 3} fontSize={9} fill={colors.primary} fontWeight={700} opacity={progress}>{event.label}</text>}
            {event.value && !event.isUnknown && (
              <>
                <rect x={68} y={y - 13} width={78} height={24} rx={4} fill={colors.negative} opacity={progress} />
                <text x={107} y={y + 3} textAnchor="middle" fontSize={11} fill={colors.primary} fontWeight={700} opacity={progress}>{event.value}</text>
              </>
            )}
            {event.isUnknown && <text x={68} y={y + 3} fontSize={9} fill={colors.negative} style={{ animation: "pulse 1.4s infinite" }}>??? {event.quarter}</text>}
          </g>
        );
      })}
    </svg>
  );
};

export default CountdownTimeline;