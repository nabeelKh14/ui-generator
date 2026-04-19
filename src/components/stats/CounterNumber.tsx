"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, interpolate, Easing, spring } from "remotion";

interface CounterNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimalPlaces?: number;
  easing?: "linear" | "ease" | "spring";
  startFrame?: number;
  fontSize?: number;
  color?: string;
}

export const CounterNumber: React.FC<CounterNumberProps> = ({
  value,
  prefix = "",
  suffix = "",
  duration = 60,
  decimalPlaces = 0,
  easing = "spring",
  startFrame = 0,
  fontSize = 96,
  color = "#F0EDE6",
}) => {
  const frame = useCurrentFrame();

  const easedProgress = useMemo(() => {
    const rawProgress = interpolate(
      frame,
      [startFrame, startFrame + duration],
      [0, 1],
      { extrapolateRight: "clamp" }
    );

    if (easing === "ease") {
      return Easing.out(Easing.ease)(rawProgress);
    }

    return rawProgress;
  }, [frame, startFrame, duration, easing]);

  const springProgress = spring({
    frame: frame - startFrame,
    fps: 30,
    config: {
      damping: 15,
      stiffness: 100,
      mass: 1,
    },
  });

  const progress = easing === "spring" && frame >= startFrame ? springProgress : easedProgress;

  const displayValue = useMemo(() => {
    const currentValue = value * progress;
    
    if (decimalPlaces > 0) {
      return currentValue.toFixed(decimalPlaces);
    }
    
    return Math.round(currentValue).toLocaleString();
  }, [value, progress, decimalPlaces]);

  const formatWithSuffix = (num: number) => {
    const absNum = Math.abs(num);
    if (absNum >= 1e12) return (num / 1e12).toFixed(1) + "T";
    if (absNum >= 1e9) return (num / 1e9).toFixed(1) + "B";
    if (absNum >= 1e6) return (num / 1e6).toFixed(1) + "M";
    if (absNum >= 1e3) return (num / 1e3).toFixed(1) + "K";
    return num.toString();
  };

  const formattedValue = value >= 1000 ? formatWithSuffix(parseFloat(displayValue)) : displayValue;

  const scale = interpolate(progress, [0, 0.8, 1], [0.8, 1.1, 1]);
  const opacity = interpolate(progress, [0, 0.2], [0, 1]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "center",
        fontFamily: "'Syne', sans-serif",
        fontWeight: 800,
        color: color,
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      {prefix && (
        <span
          style={{
            fontSize: fontSize * 0.5,
            marginRight: 8,
            opacity: 0.7,
          }}
        >
          {prefix}
        </span>
      )}
      <span style={{ fontSize, letterSpacing: -2 }}>
        {formattedValue}
      </span>
      {suffix && (
        <span
          style={{
            fontSize: fontSize * 0.5,
            marginLeft: 8,
            opacity: 0.7,
          }}
        >
          {suffix}
        </span>
      )}
    </div>
  );
};

export default CounterNumber;
