"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface GeoLayer {
  value: string;
  label: string;
}

interface GeologicalLayersProps {
  layers?: GeoLayer[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const GeologicalLayers: React.FC<GeologicalLayersProps> = ({
  layers = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const defaultLayers: GeoLayer[] = [
    { value: "$13T", label: "McKinsey forecast" },
    { value: "$1T", label: "Goldman" },
    { value: "$695B", label: "confirmed spend" },
    { value: "$500B", label: "financing hole" },
    { value: "$37B", label: "actual revenue" },
  ];

  const layerData = layers.length > 0 ? layers : defaultLayers;
  const heights = [28, 24, 30, 20, 5];
  const startY = 10;
  const layerColors = [colors.positive, colors.positive, colors.negative, "#D4A574", colors.positive];
  const opacities = [0.07, 0.1, 0.1, 0.1, 0.2];
  const dashed = [false, true, false, false, false];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {layerData.map((layer, i) => {
        const delay = startFrame + i * 200;
        const layerProgress = animate ? interpolate(frame, [delay, delay + 400], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }) : 1;
        const y = startY + heights.slice(0, i).reduce((a, b) => a + b, 0);

        return (
          <g key={i}>
            <rect x={10} y={y} width={260} height={heights[i]} fill={layerColors[i]} opacity={opacities[i] * layerProgress} stroke={layerColors[i]} strokeWidth={1} strokeDasharray={dashed[i] ? "5,3" : undefined} />
            <text x={18} y={y + 18} fontSize={10} fill={layerColors[i]} fontWeight={700} opacity={layerProgress}>{layer.value}</text>
            <text x={100} y={y + 18} fontSize={8} fill={colors.muted} opacity={layerProgress}>{layer.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default GeologicalLayers;