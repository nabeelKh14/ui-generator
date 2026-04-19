"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

type CellSize = "1x1" | "2x1" | "1x2" | "2x2";
type AnimationType = "fade" | "scale" | "slide-up" | "bounce";

interface BentoCell {
  id: string;
  content: React.ReactNode;
  size?: CellSize;
  animationType?: AnimationType;
  backgroundColor?: string;
  borderColor?: string;
}

interface BentoGridProps {
  cells: BentoCell[];
  columns?: number;
  gap?: number;
  backgroundColor?: string;
  startFrame?: number;
}

const CELL_SIZES: Record<CellSize, { width: number; height: number }> = {
  "1x1": { width: 1, height: 1 },
  "2x1": { width: 2, height: 1 },
  "1x2": { width: 1, height: 2 },
  "2x2": { width: 2, height: 2 },
};

export const BentoGrid: React.FC<BentoGridProps> = ({
  cells,
  columns = 4,
  gap = 16,
  backgroundColor = "#111",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cellSize = 180;
  const totalWidth = columns * cellSize + (columns - 1) * gap;
  const totalHeight = 2 * cellSize + gap;

  const animateCell = (index: number, animationType: AnimationType) => {
    const delay = startFrame + index * 8;
    const progress = interpolate(
      frame,
      [delay, delay + fps * 0.4],
      [0, 1],
      { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }
    );

    let opacity = progress;
    let scale = 1;
    let y = 0;

    switch (animationType) {
      case "fade":
        opacity = progress;
        break;
      case "scale":
        scale = 0.8 + progress * 0.2;
        opacity = progress;
        break;
      case "slide-up":
        y = (1 - progress) * 40;
        opacity = progress;
        break;
      case "bounce":
        scale = progress < 0.5 ? progress * 2 : 1 + Math.sin((progress - 0.5) * Math.PI) * 0.1;
        break;
    }

    return { opacity, scale, y };
  };

  const calculatePosition = (cell: BentoCell, index: number) => {
    let col = 0;
    let row = 0;
    
    for (let i = 0; i < index; i++) {
      const prevCell = cells[i];
      const prevSize = CELL_SIZES[prevCell.size || "1x1"];
      col += prevSize.width;
      
      if (col >= columns) {
        col = 0;
        row += 2;
      }
    }

    const size = CELL_SIZES[cell.size || "1x1"];
    
    if (col + size.width > columns) {
      col = 0;
      row += size.height;
    }

    return {
      x: col * (cellSize + gap),
      y: row * (cellSize + gap),
      width: size.width * cellSize + (size.width - 1) * gap,
      height: size.height * cellSize + (size.height - 1) * gap,
    };
  };

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        width: totalWidth,
        height: totalHeight,
        gap: gap,
        backgroundColor: "transparent",
      }}
    >
      {cells.map((cell, index) => {
        const { x, y, width, height } = calculatePosition(cell, index);
        const anim = animateCell(index, cell.animationType || "slide-up");

        return (
          <div
            key={cell.id}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: width,
              height: height,
              backgroundColor: cell.backgroundColor || backgroundColor,
              border: `1px solid ${cell.borderColor || "rgba(255,255,255,0.1)"}`,
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: anim.opacity,
              transform: `scale(${anim.scale}) translateY(${anim.y}px)`,
              overflow: "hidden",
              padding: 20,
            }}
          >
            {cell.content}
          </div>
        );
      })}
    </div>
  );
};

export default BentoGrid;
