"use client";

import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

interface QuotePullProps {
  quote: string;
  attribution?: string;
  role?: string;
  accentColor?: string;
  fontSize?: number;
  startFrame?: number;
}

export const QuotePull: React.FC<QuotePullProps> = ({
  quote,
  attribution,
  role,
  accentColor = "#E3120B",
  fontSize = 48,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();

  const quoteProgress = interpolate(
    frame,
    [startFrame, startFrame + 30],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  const scale = interpolate(quoteProgress, [0, 1], [0.9, 1]);
  const quoteMarkScale = interpolate(quoteProgress, [0.2, 0.6], [0, 1]);

  const attributionProgress = interpolate(
    frame,
    [startFrame + 20, startFrame + 40],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 80px",
        position: "relative",
      }}
    >
      <svg
        width={80 * quoteMarkScale}
        height={60 * quoteMarkScale}
        viewBox="0 0 80 60"
        style={{
          position: "absolute",
          top: 20,
          left: 40,
          opacity: quoteMarkScale * 0.3,
          fill: accentColor,
        }}
      >
        <path d="M0 60V36C0 16.118 13.49 4.765 40.47 1.03L42 6.18C28 8.94 21 16.118 19 25.412H28V60H0ZM46 60V36C46 16.118 59.49 4.765 86.47 1.03L88 6.18C74 8.94 67 16.118 65 25.412H74V60H46Z" />
      </svg>

      <blockquote
        style={{
          fontSize,
          fontFamily: "'DM Serif Display', Georgia, serif",
          fontStyle: "italic",
          color: "#F0EDE6",
          textAlign: "center",
          lineHeight: 1.4,
          margin: 0,
          padding: "20px 60px",
          opacity: quoteProgress,
          transform: `scale(${scale})`,
          maxWidth: "900px",
        }}
      >
        {quote}
      </blockquote>

      {(attribution || role) && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: 30,
            opacity: attributionProgress,
            transform: `translateY(${(1 - attributionProgress) * 20}px)`,
          }}
        >
          {attribution && (
            <span
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: "#F0EDE6",
                letterSpacing: 1,
              }}
            >
              {attribution}
            </span>
          )}
          {role && (
            <span
              style={{
                fontSize: 14,
                color: "#888",
                marginTop: 4,
                letterSpacing: 0.5,
              }}
            >
              {role}
            </span>
          )}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 60,
          height: 2,
          backgroundColor: accentColor,
          opacity: attributionProgress,
        }}
      />
    </div>
  );
};

export default QuotePull;
