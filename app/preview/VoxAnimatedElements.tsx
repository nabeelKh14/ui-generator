"use client";
import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  AbsoluteFill,
} from "remotion";

export const VoxAnimatedBackground: React.FC<{
  variant?: "gradient" | "particles" | "grid" | "aurora";
}> = ({ variant = "gradient" }) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  if (variant === "gradient") {
    const gradientOpacity = interpolate(frame, [0, 30], [0.15, 0.4], {
      extrapolateRight: "clamp",
    });
    const hue = interpolate(frame, [0, 600], [0, 20], {
      extrapolateRight: "clamp",
    });

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(
          ${135 + Math.sin(frame * 0.015) * 8}deg,
          hsl(${180 + hue}, 20%, 5%) 0%,
          hsl(${200 + hue * 0.3}, 15%, 8%) 50%,
          hsl(${220 + hue}, 10%, 4%) 100%
        )`,
          opacity: gradientOpacity,
        }}
      />
    );
  }

  if (variant === "particles") {
    const particles = Array.from({ length: 50 }, (_, i) => ({
      x: (Math.sin(frame * 0.008 + i * 0.4) * 0.5 + 0.5) * width,
      y: (Math.cos(frame * 0.012 + i * 0.6) * 0.5 + 0.5) * height,
      size: 1 + (i % 2),
      opacity: interpolate(frame + i * 8, [0, 100], [0.05, 0.3], {
        extrapolateRight: "clamp",
      }),
    }));

    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {particles.map((p, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: "#ffffff",
              opacity: p.opacity,
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === "grid") {
    const gridOffset = interpolate(frame, [0, 600], [0, 60], {
      extrapolateRight: "clamp",
    });
    const gridOpacity = interpolate(frame, [0, 30], [0.03, 0.06], {
      extrapolateRight: "clamp",
    });
    const cellSize = 60;

    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <pattern
              id="grid"
              width={cellSize}
              height={cellSize}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="0.3"
                opacity={gridOpacity}
              />
            </pattern>
          </defs>
          <rect
            width={width}
            height={height}
            fill="url(#grid)"
            style={{ transform: `translate(${gridOffset}px, ${gridOffset}px)` }}
          />
        </svg>
      </div>
    );
  }

  if (variant === "aurora") {
    const wave1 = interpolate(frame, [0, 300], [0, height * 0.3], {
      extrapolateRight: "clamp",
    });
    const wave2 = interpolate(frame, [0, 400], [height * 0.2, height * 0.55], {
      extrapolateRight: "clamp",
    });
    const wave3 = interpolate(frame, [0, 350], [height * 0.4, height * 0.5], {
      extrapolateRight: "clamp",
    });

    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <linearGradient id="aurora1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="aurora2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d={`M 0 ${wave1} Q ${width * 0.25} ${wave1 - 50} ${width * 0.5} ${wave1 + 25} T ${width} ${wave1 - 20} V 0 H 0 Z`}
            fill="url(#aurora1)"
          />
          <path
            d={`M 0 ${wave2} Q ${width * 0.3} ${wave2 + 40} ${width * 0.6} ${wave2 - 25} T ${width} ${wave2 + 20} V 0 H 0 Z`}
            fill="url(#aurora2)"
          />
          <path
            d={`M 0 ${wave3} Q ${width * 0.4} ${wave3 - 60} ${width * 0.7} ${wave3 + 35} T ${width} ${wave3 - 10} V 0 H 0 Z`}
            fill="url(#aurora1)"
            opacity={0.6}
          />
        </svg>
      </div>
    );
  }

  return null;
};

export const VoxTitleWithAnimation: React.FC<{
  mainText: string;
  subText?: string;
  from: number;
  bgVariant?: "gradient" | "particles" | "grid" | "aurora";
}> = ({ mainText, subText, from, bgVariant = "aurora" }) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  const mainTextOpacity = interpolate(frame, [0, 5], [0, 1], {
    extrapolateRight: "clamp",
  });
  const mainTextY = interpolate(frame, [0, 10], [30, 0], {
    extrapolateRight: "clamp",
  });
  const subTextOpacity = interpolate(frame, [3, 10], [0, 1], {
    extrapolateRight: "clamp",
  });
  const subTextY = interpolate(frame, [3, 10], [15, 0], {
    extrapolateRight: "clamp",
  });
  const accentWidth = interpolate(frame, [5, 15], [0, 120], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <VoxAnimatedBackground variant={bgVariant} />
      <div
        style={{
          position: "absolute",
          left: width * 0.1,
          top: height * 0.5,
          width: width * 0.8,
          transform: "translateY(-50%)",
        }}
      >
        <div
          style={{
            fontFamily:
              "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: "96px",
            fontWeight: 900,
            color: "#ffffff",
            lineHeight: 0.95,
            letterSpacing: "-0.03em",
            margin: 0,
            opacity: mainTextOpacity,
            transform: `translateY(${mainTextY}px)`,
          }}
        >
          {mainText}
        </div>
        {subText && (
          <div
            style={{
              fontFamily:
                "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
              fontSize: "36px",
              fontWeight: 300,
              fontStyle: "italic",
              color: "rgba(255,255,255,0.6)",
              marginTop: 24,
              opacity: subTextOpacity,
              transform: `translateY(${subTextY}px)`,
            }}
          >
            {subText}
          </div>
        )}
        <div
          style={{
            width: accentWidth,
            height: 3,
            backgroundColor: "#ffffff",
            marginTop: 40,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const VoxDataCardWithAnimation: React.FC<{
  title: string;
  value: string;
  change?: string;
  changeType?: "up" | "down";
  from: number;
  bgVariant?: "gradient" | "particles" | "grid" | "aurora";
}> = ({
  title,
  value,
  change,
  changeType = "up",
  from,
  bgVariant = "gradient",
}) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  const contentOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });
  const contentY = interpolate(frame, [0, 12], [25, 0], {
    extrapolateRight: "clamp",
  });
  const valueOpacity = interpolate(frame, [3, 12], [0, 1], {
    extrapolateRight: "clamp",
  });
  const changeOpacity = interpolate(frame, [8, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <VoxAnimatedBackground variant={bgVariant} />
      <div
        style={{
          position: "absolute",
          left: width * 0.1,
          top: height * 0.5,
          transform: "translateY(-50%)",
          opacity: contentOpacity,
        }}
      >
        <div
          style={{
            fontFamily: "'SF Pro Display', -apple-system, sans-serif",
            fontSize: "18px",
            fontWeight: 500,
            color: "rgba(255,255,255,0.5)",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            marginBottom: 20,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily:
              "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: "140px",
            fontWeight: 800,
            color: "#ffffff",
            lineHeight: 0.9,
            letterSpacing: "-0.04em",
            transform: `translateY(${contentY}px)`,
          }}
        >
          {value}
        </div>
        {change && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginTop: 32,
            }}
          >
            <span
              style={{
                fontFamily: "'SF Pro Display', -apple-system, sans-serif",
                fontSize: "24px",
                fontWeight: 600,
                color:
                  changeType === "up" ? "#ffffff" : "rgba(255,255,255,0.6)",
                opacity: changeOpacity,
              }}
            >
              {changeType === "up" ? "↑" : "↓"} {change}
            </span>
            <span
              style={{
                fontSize: "18px",
                color: "rgba(255,255,255,0.4)",
                opacity: changeOpacity,
              }}
            >
              vs last period
            </span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const VoxChartWithAnimation: React.FC<{
  title: string;
  data: number[];
  labels: string[];
  from: number;
  highlightIndex?: number;
  bgVariant?: "gradient" | "particles" | "grid" | "aurora";
}> = ({ title, data, labels, from, highlightIndex, bgVariant = "grid" }) => {
  const frame = useCurrentFrame() ?? 0;
  const { width, height } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [0, 10], [15, 0], {
    extrapolateRight: "clamp",
  });

  const chartHeight = height * 0.4;
  const chartWidth = width * 0.6;
  const maxValue = Math.max(...data);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <VoxAnimatedBackground variant={bgVariant} />
      <div
        style={{
          position: "absolute",
          left: width * 0.1,
          top: height * 0.45,
          width: chartWidth,
          transform: "translateY(-50%)",
          opacity: titleOpacity,
        }}
      >
        <div
          style={{
            fontFamily: "'SF Pro Display', -apple-system, sans-serif",
            fontSize: "18px",
            fontWeight: 500,
            color: "rgba(255,255,255,0.5)",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            marginBottom: 48,
            transform: `translateY(${titleY}px)`,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            height: chartHeight,
            gap: 24,
          }}
        >
          {data.map((value, index) => {
            const isHighlighted = highlightIndex === index;
            const barHeight = (value / maxValue) * chartHeight;
            const barProgress = interpolate(
              frame,
              [5 + index * 8, 20 + index * 8],
              [0, 1],
              { extrapolateRight: "clamp" },
            );
            const currentHeight = barHeight * barProgress;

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
                    width: "100%",
                    maxWidth: 80,
                    height: currentHeight,
                    backgroundColor: isHighlighted
                      ? "#ffffff"
                      : "rgba(255,255,255,0.3)",
                    opacity: isHighlighted ? 1 : 0.6,
                  }}
                />
                <span
                  style={{
                    fontFamily: "'SF Pro Display', -apple-system, sans-serif",
                    fontSize: "16px",
                    color: isHighlighted ? "#ffffff" : "rgba(255,255,255,0.4)",
                    marginTop: 16,
                    fontWeight: isHighlighted ? 500 : 400,
                    letterSpacing: "0.05em",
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
