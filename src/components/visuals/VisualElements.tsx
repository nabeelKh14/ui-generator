"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from "remotion";

interface GlobeProps {
  style?: "wireframe" | "solid" | "minimal";
  position?: "background" | "left" | "right" | "center";
  highlightRegion?: string;
  rotationSpeed?: number;
}

export const GlobeElement: React.FC<GlobeProps> = ({
  style = "wireframe",
  position = "background",
  highlightRegion,
  rotationSpeed = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const posStyles: Record<string, React.CSSProperties> = {
    background: { opacity: 0.15, transform: "scale(1.5)" },
    left: { left: "-20%", top: "10%", width: "60%", opacity: 0.3 },
    right: { right: "-20%", top: "10%", width: "60%", opacity: 0.3 },
    center: { left: "10%", top: "10%", width: "80%", opacity: 0.25 },
  };

  const baseStyle = posStyles[position] || posStyles.background;
  const rotation = (frame * rotationSpeed * 0.5) % 360;

  const pathData = useMemo(() => {
    const steps = 12;
    const latLines: string[] = [];
    const lngLines: string[] = [];

    for (let i = 1; i < steps; i++) {
      const lat = (i / steps) * Math.PI;
      const r = Math.sin(lat) * 100;
      const y = 100 - Math.cos(lat) * 100;
      latLines.push(`M ${100 - r} ${y} A ${r} ${r} 0 0 0 ${100 + r} ${y} A ${r} ${r} 0 0 0 ${100 - r} ${y}`);
    }

    for (let i = 0; i < steps; i++) {
      const lng = (i / steps) * 2 * Math.PI;
      const x1 = 100 + Math.sin(lng) * 100;
      const y1 = 100 - Math.cos(lng) * 100;
      const x2 = 100 + Math.sin(lng + Math.PI) * 100;
      const y2 = 100 - Math.cos(lng + Math.PI) * 100;
      lngLines.push(`M ${x1} ${y1} L ${x2} ${y2}`);
    }

    return { latLines, lngLines };
  }, []);

  const strokeColor = style === "solid" ? "#1a5fff" : style === "minimal" ? "#3a7fff" : "#2a4fff";
  const fillColor = style === "wireframe" ? "none" : "#0a2a6a";

  return (
    <svg
      viewBox="0 0 200 200"
      style={{
        position: "absolute",
        ...baseStyle,
      }}
    >
      <defs>
        <linearGradient id="globeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.8" />
          <stop offset="100%" stopColor={fillColor} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {style !== "wireframe" && <circle cx="100" cy="100" r="98" fill="url(#globeGrad)" />}
      {pathData.latLines.map((d, i) => (
        <path key={`lat-${i}`} d={d} stroke={strokeColor} strokeWidth="0.8" fill="none" opacity="0.6" />
      ))}
      {pathData.lngLines.map((d, i) => (
        <path key={`lng-${i}`} d={d} stroke={strokeColor} strokeWidth="0.8" fill="none" opacity="0.6" />
      ))}
    </svg>
  );
};

interface MapProps {
  countries?: string[];
  highlightedCountries?: string[];
  style?: "outline" | "filled" | "minimal";
  position?: "background" | "left" | "right" | "center";
}

export const MapElement: React.FC<MapProps> = ({
  countries = [],
  highlightedCountries = [],
  style = "outline",
  position = "background",
}) => {
  const frame = useCurrentFrame();

  const posStyles: Record<string, React.CSSProperties> = {
    background: { opacity: 0.1, transform: "scale(1.3)" },
    left: { left: "-25%", top: "5%", width: "55%", opacity: 0.2 },
    right: { right: "-25%", top: "5%", width: "55%", opacity: 0.2 },
    center: { left: "5%", top: "0%", width: "90%", opacity: 0.15 },
  };

  const baseStyle = posStyles[position] || posStyles.background;

  const countryPaths: Record<string, string> = {
    usa: "M 50 80 L 80 75 L 90 85 L 85 110 L 70 115 L 55 105 Z",
    china: "M 140 70 L 165 65 L 170 90 L 160 110 L 145 105 L 135 85 Z",
    europe: "M 95 55 L 115 50 L 120 70 L 110 85 L 95 80 Z",
    brazil: "M 70 130 L 90 125 L 95 150 L 80 165 L 65 155 Z",
    india: "M 130 90 L 150 85 L 155 110 L 145 130 L 130 120 L 125 100 Z",
    australia: "M 155 140 L 175 135 L 180 155 L 165 165 L 155 155 Z",
  };

  return (
    <svg
      viewBox="0 0 200 200"
      style={{ position: "absolute", ...baseStyle }}
    >
      {Object.entries(countryPaths).map(([code, path], i) => {
        const isHighlighted = highlightedCountries.includes(code);
        const isIncluded = countries.length === 0 || countries.includes(code);
        const inList = isIncluded || isHighlighted;
        return (
          <path
            key={code}
            d={path}
            fill={style === "filled" || isHighlighted ? (isHighlighted ? "#00aaff" : "#1a3a5a") : "none"}
            stroke={isHighlighted ? "#00ddff" : "#2a5a8a"}
            strokeWidth={isHighlighted ? 1.5 : 0.8}
            fillOpacity={isHighlighted ? 0.4 : 0.2}
          />
        );
      })}
    </svg>
  );
};

interface ChartProps {
  type?: "bar" | "line" | "pie" | "area";
  data?: number[];
  labels?: string[];
  position?: "background" | "left" | "right" | "center";
}

export const ChartElement: React.FC<ChartProps> = ({
  type = "bar",
  data = [30, 60, 45, 80, 55],
  labels = [],
  position = "left",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const progress = interpolate(frame, [0, 60], [0, 1], { extrapolateRight: "clamp" });

  const posStyles: Record<string, React.CSSProperties> = {
    background: { opacity: 0.2, width: "40%", left: "5%", top: "20%" },
    left: { left: "5%", top: "25%", width: "35%" },
    right: { right: "5%", top: "25%", width: "35%" },
    center: { left: "25%", top: "20%", width: "50%" },
  };

  const baseStyle = posStyles[position] || posStyles.left;

  if (type === "bar") {
    const maxVal = Math.max(...data);
    const barWidth = 100 / data.length - 10;

    return (
      <svg viewBox="0 0 200 120" style={{ position: "absolute", ...baseStyle }}>
        {data.map((val, i) => {
          const barHeight = (val / maxVal) * 80 * progress;
          const x = (i * 100) / data.length + 20;
          const y = 100 - barHeight;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill="#00aaff"
              opacity={0.7}
              rx={2}
            />
          );
        })}
      </svg>
    );
  }

  if (type === "line" || type === "area") {
    const points = data
      .map((val, i) => {
        const x = (i * 180) / (data.length - 1) + 10;
        const y = 100 - (val / Math.max(...data)) * 80 * progress;
        return `${x},${y}`;
      })
      .join(" ");

    return (
      <svg viewBox="0 0 200 120" style={{ position: "absolute", ...baseStyle }}>
        <polyline
          points={points}
          fill="none"
          stroke="#00ddff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {type === "area" && (
          <polygon
            points={`0,120 ${points} 200,120`}
            fill="url(#areaGrad)"
            opacity={0.3}
          />
        )}
      </svg>
    );
  }

  return null;
};

interface DataVizProps {
  type?: "circle_pulse" | "wave" | "particles";
  position?: "background" | "left" | "right" | "center";
  color?: string;
}

export const DataVizElement: React.FC<DataVizProps> = ({
  type = "circle_pulse",
  position = "background",
  color = "#00aaff",
}) => {
  const frame = useCurrentFrame();

  const posStyles: Record<string, React.CSSProperties> = {
    background: { opacity: 0.15, transform: "scale(1.2)" },
    left: { left: "0%", width: "50%", opacity: 0.2 },
    right: { right: "0%", width: "50%", opacity: 0.2 },
    center: { left: "15%", width: "70%", opacity: 0.2 },
  };

  const baseStyle = posStyles[position] || posStyles.background;

  if (type === "circle_pulse") {
    const scale = 1 + Math.sin(frame * 0.05) * 0.1;
    return (
      <svg viewBox="0 0 100 100" style={{ position: "absolute", ...baseStyle }}>
        <circle cx="50" cy="50" r={30 * scale} fill="none" stroke={color} strokeWidth="2" opacity="0.5" />
        <circle cx="50" cy="50" r={20 * scale} fill="none" stroke={color} strokeWidth="3" />
      </svg>
    );
  }

  if (type === "wave") {
    const offset = frame * 2;
    return (
      <svg viewBox="0 0 200 60" style={{ position: "absolute", ...baseStyle }}>
        <path
          d={`M 0 30 ${Array.from({ length: 20 })
            .map((_, i) => {
              const x = i * 10;
              const y = 30 + Math.sin((i + offset) * 0.3) * 15;
              return `L ${x} ${y}`;
            })
            .join(" ")}`}
          fill="none"
          stroke={color}
          strokeWidth="2"
        />
      </svg>
    );
  }

  return null;
};

interface IconClusterProps {
  icons?: string[];
  type?: "logo" | "social" | "tech";
  position?: "background" | "left" | "right" | "center";
}

export const IconClusterElement: React.FC<IconClusterProps> = ({
  icons = ["google", "apple", "microsoft"],
  type = "tech",
  position = "center",
}) => {
  const frame = useCurrentFrame();

  const iconPaths: Record<string, string> = {
    google: "M 12 2 C 6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z",
    apple: "M 12 7 a 5 5 0 1 0 0 10 a 5 5 0 0 0 0-10",
    microsoft: "M 2 2 h 10 v 10 H 2 V 2zm 0 12 h 10 v 10 H 2 V 14z m 12 0 h 10 v 10 h-10 V 14z m 0-12 h 10 v 10 h-10 V 2z",
    meta: "M 12 4 a 8 8 0 1 0 0 16 a 8 8 0 0 0 0-16",
    amazon: "M 4 4 h 8 v 8 H 4 V 4zm 0 8 h 8 v 8 H 4 v-8zm 8-8 h 8 v 8 h-8 V 4zm 0 8 h 8 v 8 h-8 v-8z",
    openai: "M 6 4 L 12 8 L 6 12 L 4 8 L 6 4z M 14 4 L 18 8 L 14 12 L 16 8 L 14 4z M 8 14 L 12 18 L 16 14 L 12 12 L 8 14z",
  };

  const posStyles: Record<string, React.CSSProperties> = {
    background: { opacity: 0.3 },
    left: { left: "5%", top: "30%" },
    right: { right: "5%", top: "30%" },
    center: { left: "30%", top: "25%" },
  };

  const baseStyle = posStyles[position] || posStyles.center;

  return (
    <svg viewBox="0 0 24 24" style={{ position: "absolute", ...baseStyle, width: "60px" }}>
      {icons.map((name, i) => (
        <path
          key={name}
          d={iconPaths[name] || iconPaths.google}
          transform={`translate(${(i % 3) * 8 - 4}, ${Math.floor(i / 3) * 8 - 4}) scale(0.8)`}
          fill="#4a9aff"
        />
      ))}
    </svg>
  );
};

export const visualComponents = {
  GlobeElement: GlobeElement,
  MapElement: MapElement,
  ChartElement: ChartElement,
  DataVizElement: DataVizElement,
  IconClusterElement: IconClusterElement,
};

export type VisualComponentType = keyof typeof visualComponents;