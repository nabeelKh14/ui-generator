"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

type AnimationType = "explode" | "collapse" | "wave" | "stagger";

interface KineticTypographyProps {
  text: string;
  animationType?: AnimationType;
  staggerDelay?: number;
  direction?: "center" | "random" | "inward" | "outward";
  fontSize?: number;
  highlightWords?: string[];
  highlightColor?: string;
  startFrame?: number;
  color?: string;
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  text,
  animationType = "stagger",
  staggerDelay = 8,
  direction = "center",
  fontSize = 80,
  highlightWords = [],
  highlightColor = "#E3120B",
  startFrame = 0,
  color = "#F0EDE6",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = useMemo(() => text.split(" "), [text]);
  const totalDuration = words.length * staggerDelay + fps * 2;

  const getWordAnimation = (index: number) => {
    const wordProgress = interpolate(
      frame,
      [startFrame + index * staggerDelay, startFrame + index * staggerDelay + fps],
      [0, 1],
      { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) }
    );

    let x = 0, y = 0, scale = 1;
    const rotation = 0;

    switch (animationType) {
      case "explode":
        const angle = (index / words.length) * Math.PI * 2;
        const distance = 200;
        x = Math.cos(angle) * distance * (1 - wordProgress);
        y = Math.sin(angle) * distance * (1 - wordProgress);
        scale = wordProgress;
        break;

      case "collapse":
        const collapseAngle = (index / words.length) * Math.PI * 2;
        const collapseDist = 300;
        x = Math.cos(collapseAngle) * collapseDist * (1 - wordProgress);
        y = Math.sin(collapseAngle) * collapseDist * (1 - wordProgress);
        scale = 0.5 + wordProgress * 0.5;
        break;

      case "wave":
        y = Math.sin(index * 0.8) * 30 * (1 - wordProgress);
        scale = 0.8 + wordProgress * 0.2;
        break;

      case "stagger":
      default:
        const totalWidth = words.length * 60;
        const centerX = totalWidth / 2;
        const wordCenterX = index * 60;
        
        if (direction === "center") {
          const offset = centerX - wordCenterX;
          x = offset * (1 - wordProgress);
        } else if (direction === "inward") {
          const distFromCenter = Math.abs(index - words.length / 2);
          x = distFromCenter * 20 * (1 - wordProgress) * (index < words.length / 2 ? 1 : -1);
        } else if (direction === "outward") {
          const distFromCenter = Math.abs(index - words.length / 2);
          x = distFromCenter * -20 * (1 - wordProgress) * (index < words.length / 2 ? 1 : -1);
        }
        y = 20 * (1 - wordProgress);
        scale = wordProgress;
        break;
    }

    return { x, y, scale, rotation, progress: wordProgress };
  };

  const isHighlighted = (word: string) => {
    const cleanWord = word.replace(/[^\w]/g, "").toLowerCase();
    return highlightWords.some(hw => hw.toLowerCase() === cleanWord);
  };

  const containerWidth = words.length * 80;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        maxWidth: containerWidth,
        fontFamily: "'Syne', sans-serif",
        fontWeight: 800,
        color: color,
        lineHeight: 1.2,
      }}
    >
      {words.map((word, index) => {
        const anim = getWordAnimation(index);
        const highlighted = isHighlighted(word);

        return (
          <span
            key={index}
            style={{
              display: "inline-block",
              marginRight: "0.25em",
              marginBottom: "0.1em",
              fontSize,
              transform: `translate(${anim.x}px, ${anim.y}px) scale(${anim.scale}) rotate(${anim.rotation}deg)`,
              opacity: anim.progress,
              color: highlighted ? highlightColor : color,
              textShadow: highlighted ? `0 0 20px ${highlightColor}` : "none",
              whiteSpace: "nowrap",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export default KineticTypography;
