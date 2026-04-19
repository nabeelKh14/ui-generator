"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface EditorialNewsProps {
  headline: string;
  subheadline?: string;
  byline?: string;
  date?: string;
  category?: string;
  accentColor?: string;
  startFrame?: number;
}

export const EditorialNews: React.FC<EditorialNewsProps> = ({
  headline,
  subheadline,
  byline,
  date,
  category,
  accentColor = "#E3120B",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headlineProgress = interpolate(
    frame,
    [startFrame, startFrame + fps * 0.3],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  const subheadlineProgress = interpolate(
    frame,
    [startFrame + fps * 0.2, startFrame + fps * 0.5],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  const metaProgress = interpolate(
    frame,
    [startFrame + fps * 0.4, startFrame + fps * 0.7],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  const headlineScale = interpolate(headlineProgress, [0, 1], [0.95, 1]);
  const headlineY = interpolate(headlineProgress, [0, 1], [10, 0]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "60px",
        fontFamily: "Georgia, 'Times New Roman', serif",
        color: "#F0EDE6",
      }}
    >
      {category && (
        <div
          style={{
            fontSize: 12,
            fontWeight: "bold",
            letterSpacing: 3,
            color: accentColor,
            marginBottom: 20,
            opacity: metaProgress,
            transform: `translateY(${10 * (1 - metaProgress)}px)`,
            textTransform: "uppercase",
          }}
        >
          {category}
        </div>
      )}

      <h1
        style={{
          fontSize: 72,
          fontWeight: "normal",
          lineHeight: 1.1,
          textAlign: "center",
          margin: 0,
          opacity: headlineProgress,
          transform: `scale(${headlineScale}) translateY(${headlineY}px)`,
          letterSpacing: -1,
        }}
      >
        {headline}
      </h1>

      {subheadline && (
        <h2
          style={{
            fontSize: 28,
            fontWeight: "normal",
            fontStyle: "italic",
            color: "#aaa",
            marginTop: 24,
            marginBottom: 0,
            textAlign: "center",
            opacity: subheadlineProgress,
            transform: `translateY(${20 * (1 - subheadlineProgress)}px)`,
            maxWidth: "80%",
          }}
        >
          {subheadline}
        </h2>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          marginTop: 40,
          opacity: metaProgress,
          transform: `translateY(${15 * (1 - metaProgress)}px)`,
        }}
      >
        {byline && (
          <span style={{ fontSize: 14, color: "#888", letterSpacing: 1 }}>
            By {byline}
          </span>
        )}
        {byline && date && (
          <span style={{ color: "#555", fontSize: 14 }}>
            |
          </span>
        )}
        {date && (
          <span style={{ fontSize: 14, color: "#666", letterSpacing: 0.5 }}>
            {date}
          </span>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          top: 40,
          left: 40,
          width: 60,
          height: 4,
          backgroundColor: accentColor,
          opacity: metaProgress,
        }}
      />
    </div>
  );
};

export default EditorialNews;
