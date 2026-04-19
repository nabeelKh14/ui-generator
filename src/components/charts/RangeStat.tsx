"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing, spring } from "remotion";

interface RangeStatProps {
  value: string;
  label: string;
  caveat?: string;
  color?: string;
  startFrame?: number;
}

export const RangeStat: React.FC<RangeStatProps> = ({
  value,
  label,
  caveat,
  color = "#00aaff",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(
    frame,
    [startFrame, startFrame + fps],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const parseRange = (val: string): { low: number; high: number; prefix: string; suffix: string; isEstimate: boolean } => {
    const match = val.match(/([$€£]?)([\d.]+)([KMBT]?)-(?:([$€£]?)([\d.]+)([KMBT]?))?\s*\(?(\w+)?\)?/);
    if (!match) return { low: 0, high: 0, prefix: "", suffix: "", isEstimate: false };

    const parseNum = (num: string, prefix: string, suffix: string) => {
      let n = parseFloat(num);
      if (suffix === "K") n *= 1000;
      if (suffix === "M") n *= 1000000;
      if (suffix === "B") n *= 1000000000;
      return { val: n, prefix, suffix };
    };

    const low = parseNum(match[2], match[1] || "", match[3] || "");
    const high = match[5] ? parseNum(match[5], match[4] || "", match[6] || "") : low;

    return {
      low: low.val,
      high: high.val,
      prefix: low.prefix,
      suffix: low.suffix,
      isEstimate: !!match[7] || val.includes("est") || val.includes("forecast"),
    };
  };

  const range = parseRange(value);
  const rangeWidth = range.high - range.low;
  const midPoint = range.low + rangeWidth / 2;

  const formatNum = (n: number) => {
    const formatted = n.toFixed(n < 100 ? 1 : 0);
    if (range.suffix) {
      return `${range.prefix}${formatted}${range.suffix}`;
    }
    return `${range.prefix}${formatted}`;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          opacity: progress,
        }}
      >
        <span
          style={{
            fontSize: 32,
            fontWeight: "bold",
            color: "#fff",
            fontFamily: "sans-serif",
          }}
        >
          {formatNum(midPoint)}
        </span>
        {range.isEstimate && (
          <span
            style={{
              fontSize: 12,
              color: "#ffcc00",
              background: "rgba(255, 204, 0, 0.2)",
              padding: "2px 6px",
              borderRadius: 4,
              fontFamily: "sans-serif",
            }}
          >
            {value.includes("forecast") ? "FORECAST" : "EST."}
          </span>
        )}
      </div>

      <div
        style={{
          width: 200,
          height: 8,
          background: "rgba(255,255,255,0.1)",
          borderRadius: 4,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `${15 * progress}%`,
            width: `${70 * progress}%`,
            height: "100%",
            background: color,
            borderRadius: 4,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "100%",
            height: "100%",
            border: `1px solid ${color}`,
            borderRadius: 4,
            opacity: 0.3,
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: 200,
          fontSize: 10,
          color: "#666",
          fontFamily: "sans-serif",
        }}
      >
        <span>{formatNum(range.low)}</span>
        <span>{label}</span>
        <span>{formatNum(range.high)}</span>
      </div>

      {caveat && (
        <span
          style={{
            fontSize: 10,
            color: "#888",
            fontStyle: "italic",
            fontFamily: "sans-serif",
            opacity: progress,
          }}
        >
          {caveat}
        </span>
      )}

      <div style={{ fontSize: 14, color: "#aaa", marginTop: 4, fontFamily: "sans-serif" }}>
        {label}
      </div>
    </div>
  );
};

export default RangeStat;