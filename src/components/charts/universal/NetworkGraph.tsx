"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface NetworkNode {
  id: string;
  label: string;
  x: number;
  y: number;
  isHub?: boolean;
}

interface NetworkGraphProps {
  nodes?: NetworkNode[];
  edges?: { from: string; to: string; isDashed?: boolean }[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({
  nodes = [],
  edges = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 800) : 1;

  const defaultNodes: NetworkNode[] = [
    { id: "hub", label: "NVDA", x: 140, y: 65, isHub: true },
    { id: "n1", label: "OAI", x: 55, y: 40 },
    { id: "n2", label: "CW", x: 225, y: 40 },
    { id: "n3", label: "META", x: 75, y: 115 },
    { id: "n4", label: "AMZN", x: 205, y: 115 },
  ];

  const graphNodes = nodes.length > 0 ? nodes : defaultNodes;
  const getNode = (id: string) => graphNodes.find((n) => n.id === id);
  const graphEdges: { from: string; to: string; isDashed?: boolean }[] = edges.length > 0 ? edges : graphNodes.slice(1).map((_, i) => ({ from: "hub", to: graphNodes[i + 1].id, isDashed: false }));

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke={colors.negative} strokeWidth={1.5} />
        </marker>
      </defs>

      {graphEdges.map((edge, i) => {
        const from = getNode(edge.from);
        const to = getNode(edge.to);
        if (!from || !to) return null;
        return (
          <path key={i} d={`M ${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${from.y} ${to.x} ${to.y}`} fill="none" stroke={colors.accent} strokeWidth={1.5} markerEnd={edge.isDashed ? undefined : "url(#arrow)"} strokeDasharray={edge.isDashed ? "4,3" : undefined} opacity={animationProgress} />
        );
      })}

      {graphNodes.map((node, i) => {
        const delay = startFrame + i * 100;
        const nodeProgress = animate ? interpolate(frame, [delay, delay + 400], [0, 1], { extrapolateRight: "clamp" }) : 1;

        return (
          <g key={node.id}>
            <circle cx={node.x} cy={node.y} r={node.isHub ? 24 : 18} fill={node.isHub ? colors.negative : colors.surface} stroke={colors.borderHi} strokeWidth={1} opacity={nodeProgress} />
            <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize={node.isHub ? 9 : 8} fill={colors.primary} fontWeight={700} opacity={nodeProgress}>{node.label}</text>
          </g>
        );
      })}

      {animationProgress > 0.8 && (
        <>
          <line x1={38} y1={28} x2={50} y2={40} stroke={colors.negative} strokeWidth={3} />
          <line x1={50} y1={28} x2={38} y2={40} stroke={colors.negative} strokeWidth={3} />
          <text x={140} y={142} textAnchor="middle" fontSize={8} fill={colors.muted}>× = broken contract</text>
        </>
      )}
    </svg>
  );
};

export default NetworkGraph;