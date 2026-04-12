"use client";

import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
} from "remotion";
import { useMemo } from "react";
import type { DesignSystem } from "../../styles/taste-engine";
import type { CryptoPriceData, NewsArticle } from "../../data/fetchers";

// ============================================================
// CHART SCENE - Sparkline, Bar, or Area
// ============================================================

interface ChartSceneProps {
  data: CryptoPriceData;
  chartType: "sparkline" | "bar" | "area";
  designSystem: DesignSystem;
  showAnnotations?: boolean;
}

export const ChartScene: React.FC<ChartSceneProps> = ({
  data,
  chartType = "sparkline",
  designSystem,
  showAnnotations = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const { palette, typography, effects } = designSystem;

  // Normalize price data for charting
  const normalizedData = useMemo(() => {
    if (!data?.prices?.length) return { points: [], min: 0, max: 100, range: 100 };
    const prices = data.prices.map(p => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    return {
      points: prices,
      min,
      max,
      range,
      normalized: prices.map(p => ((p - min) / range) * 100),
    };
  }, [data]);

  // Animation progress
  const drawProgress = interpolate(time, [0, 2], [0, 1], { extrapolateRight: "clamp" });

  // Current price display
  const currentDisplay = data?.currentPrice || 0;
  const changeDisplay = data?.priceChange24h || 0;
  const isPositive = changeDisplay >= 0;

  // SVG path generator
  const generateSparklinePath = (points: number[], width: number, height: number) => {
    if (points.length === 0) return "";
    const step = width / points.length;
    return points.reduce((path, point, i) => {
      const x = i * step;
      const y = height - (point / 100) * height;
      return i === 0 ? `M ${x} ${y}` : `${path} L ${x} ${y}`;
    }, "");
  };

  const svgWidth = 800;
  const svgHeight = 400;
  const sparklinePath = generateSparklinePath(
    normalizedData.normalized.slice(0, Math.floor(normalizedData.normalized.length * drawProgress)),
    svgWidth,
    svgHeight
  );

  // Generate area fill path
  const generateAreaPath = () => {
    if (normalizedData.normalized.length === 0) return "";
    const step = svgWidth / normalizedData.normalized.length;
    const linePath = normalizedData.normalized
      .slice(0, Math.floor(normalizedData.normalized.length * drawProgress))
      .reduce((path, point, i) => {
        const x = i * step;
        const y = svgHeight - (point / 100) * svgHeight;
        return i === 0 ? `M ${x} ${y}` : `${path} L ${x} ${y}`;
      }, "");
    const lastX = (Math.floor(normalizedData.normalized.length * drawProgress) - 1) * step;
    return `${linePath} L ${lastX} ${svgHeight} L 0 ${svgHeight} Z`;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: palette.background }}>
      {/* Chart container */}
      <div style={{ 
        position: "absolute", 
        top: "10%", 
        left: "10%", 
        width: "80%", 
        height: "50%" 
      }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: "100%", height: "100%" }}
        >
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(y => (
            <line
              key={y}
              x1="0"
              y1={(y / 100) * svgHeight}
              x2={svgWidth}
              y2={(y / 100) * svgHeight}
              stroke={palette.secondary}
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity="0.2"
            />
          ))}

          {/* The chart line/area */}
          {chartType === "sparkline" && (
            <path
              d={sparklinePath}
              fill="none"
              stroke={palette.accent}
              strokeWidth="3"
              style={{
                filter: effects.textGlow ? `drop-shadow(0 0 8px ${palette.accent})` : "none",
              }}
            />
          )}

          {chartType === "area" && (
            <>
              <path
                d={generateAreaPath()}
                fill={`url(#areaGradient-${designSystem.id})`}
                opacity="0.3"
              />
              <path
                d={sparklinePath}
                fill="none"
                stroke={palette.accent}
                strokeWidth="3"
              />
              <defs>
                <linearGradient id={`areaGradient-${designSystem.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.accent} stopOpacity="0.8" />
                  <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
                </linearGradient>
              </defs>
            </>
          )}

          {/* Endpoint glow */}
          {drawProgress >= 1 && (
            <circle
              cx={sparklinePath.split(" ").slice(-2)[0].replace("L", "")}
              cy={sparklinePath.split(" ").slice(-1)}
              r="8"
              fill={palette.accent}
              style={{
                filter: `drop-shadow(0 0 12px ${palette.accent})`,
              }}
            />
          )}
        </svg>
      </div>

      {/* Price annotation */}
      {showAnnotations && (
        <div style={{ 
          position: "absolute", 
          top: "65%", 
          left: "10%",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}>
          <div style={{ 
            fontSize: 64, 
            fontFamily: typography.mono, 
            color: palette.primary,
            fontWeight: 700,
          }}>
            ${currentDisplay.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
          <div style={{ 
            fontSize: 24, 
            fontFamily: typography.body,
            color: isPositive ? "#10B981" : "#EF4444",
          }}>
            {isPositive ? "▲" : "▼"} {Math.abs(changeDisplay).toFixed(2)}% (24h)
          </div>
          <div style={{ 
            fontSize: 14, 
            fontFamily: typography.mono, 
            color: palette.secondary,
            marginTop: 8,
          }}>
            {data?.symbol?.toUpperCase()} • {data?.lastUpdated ? new Date(data.lastUpdated).toLocaleDateString() : "LIVE"}
          </div>
        </div>
      )}

      {/* Time axis labels */}
      <div style={{
        position: "absolute",
        bottom: "15%",
        left: "10%",
        right: "10%",
        display: "flex",
        justifyContent: "space-between",
        fontSize: 12,
        fontFamily: typography.mono,
        color: palette.secondary,
      }}>
        <span>{time > 1 ? "7d ago" : "Now"}</span>
        <span>5d</span>
        <span>4d</span>
        <span>3d</span>
        <span>2d</span>
        <span>1d</span>
        <span>Now</span>
      </div>
    </AbsoluteFill>
  );
};

// ============================================================
// EDITORIAL NEWS SCENE
// ============================================================

interface EditorialNewsSceneProps {
  articles: NewsArticle[];
  topic: string;
  designSystem: DesignSystem;
}

export const EditorialNewsScene: React.FC<EditorialNewsSceneProps> = ({
  articles,
  topic,
  designSystem,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const { palette, typography } = designSystem;

  const visibleArticles = articles.slice(0, 4);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.background }}>
      {/* Header */}
      <div style={{
        position: "absolute",
        top: "5%",
        left: "10%",
        right: "10%",
      }}>
        <div style={{
          fontSize: 14,
          fontFamily: typography.mono,
          color: palette.secondary,
          textTransform: "uppercase",
          letterSpacing: "0.2em",
          marginBottom: 8,
        }}>
          Latest Headlines
        </div>
        <div style={{
          fontSize: 48,
          fontFamily: typography.heading,
          color: palette.primary,
          fontWeight: 700,
        }}>
          {topic}
        </div>
      </div>

      {/* News cards */}
      <div style={{
        position: "absolute",
        top: "20%",
        left: "10%",
        right: "10%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}>
        {visibleArticles.map((article, index) => {
          const itemOpacity = interpolate(time, [0.5 + index * 0.2, 1 + index * 0.2], [0, 1]);
          return (
            <div
              key={index}
              style={{
                display: "flex",
                gap: 16,
                padding: 16,
                backgroundColor: palette.surface,
                borderRadius: 8,
                border: `1px solid ${palette.secondary}20`,
                opacity: itemOpacity,
              }}
            >
              <div style={{
                width: 80,
                height: 60,
                borderRadius: 4,
                overflow: "hidden",
                flexShrink: 0,
              }}>
                {article.image && (
                  <img
                    src={article.image}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                )}
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{
                  fontSize: 16,
                  fontFamily: typography.heading,
                  color: palette.primary,
                  fontWeight: 600,
                  lineHeight: 1.3,
                }}>
                  {article.title?.slice(0, 100)}...
                </div>
                <div style={{
                  fontSize: 12,
                  fontFamily: typography.mono,
                  color: palette.secondary,
                }}>
                  {article.source} • {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ============================================================
// BENTO GRID SCENE
// ============================================================

interface BentoGridSceneProps {
  items: Array<{
    label: string;
    value: string;
    trend?: number;
    subtext?: string;
  }>;
  designSystem: DesignSystem;
}

export const BentoGridScene: React.FC<BentoGridSceneProps> = ({
  items,
  designSystem,
}) => {
  const { palette, typography, layout } = designSystem;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.background }}>
      <div style={{
        position: "absolute",
        top: "15%",
        left: "10%",
        right: "10%",
        bottom: "15%",
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(2, 1fr)",
        gap: layout.grid.gap,
      }}>
        {items.slice(0, 6).map((item, index) => {
          const colSpan = index === 0 ? 2 : 1;
          const rowSpan = index === 3 ? 2 : 1;
          
          return (
            <div
              key={index}
              style={{
                gridColumn: `span ${colSpan}`,
                gridRow: `span ${rowSpan}`,
                backgroundColor: palette.surface,
                borderRadius: layout.borderRadius.lg,
                border: `1px solid ${palette.secondary}20`,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{
                fontSize: 14,
                fontFamily: typography.mono,
                color: palette.secondary,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}>
                {item.label}
              </div>
              <div style={{
                fontSize: 56,
                fontFamily: typography.heading,
                color: palette.primary,
                fontWeight: 700,
              }}>
                {item.value}
              </div>
              {item.trend !== undefined && (
                <div style={{
                  fontSize: 14,
                  fontFamily: typography.mono,
                  color: item.trend >= 0 ? "#10B981" : "#EF4444",
                }}>
                  {item.trend >= 0 ? "▲" : "▼"} {Math.abs(item.trend).toFixed(1)}%
                </div>
              )}
              {item.subtext && (
                <div style={{
                  fontSize: 12,
                  fontFamily: typography.body,
                  color: palette.secondary,
                }}>
                  {item.subtext}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ============================================================
// KINETIC TYPOGRAPHY SCENE
// ============================================================

interface KineticTypographySceneProps {
  phrases: string[];
  designSystem: DesignSystem;
}

export const KineticTypographyScene: React.FC<KineticTypographySceneProps> = ({
  phrases,
  designSystem,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const { palette, typography, effects } = designSystem;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.background }}>
      <div style={{
        position: "absolute",
        top: "50%",
        left: "10%",
        right: "10%",
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}>
        {phrases.map((phrase, index) => {
          // Stagger the reveal
          const phraseStart = index * 1.5;
          const opacity = time > phraseStart 
            ? Math.min(1, (time - phraseStart) / 0.5)
            : 0;
          const yOffset = time > phraseStart
            ? interpolate(time - phraseStart, [0, 0.5], [30, 0])
            : 30;

          if (opacity === 0) return null;

          return (
            <div
              key={index}
              style={{
                opacity,
                transform: `translateY(${yOffset}px)`,
                textAlign: index % 2 === 0 ? "left" : "right",
              }}
            >
              <span
                style={{
                  fontSize: index === 0 ? 80 : 48,
                  fontFamily: typography.heading,
                  color: palette.primary,
                  fontWeight: 700,
                  letterSpacing: index === 0 ? "-0.03em" : "normal",
                  textShadow: effects.textGlow
                    ? `0 0 40px ${palette.accent}, 0 0 80px ${palette.accent}40`
                    : "none",
                }}
              >
                {phrase}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ============================================================
// DATA CARD SCENE
// ============================================================

interface DataCardSceneProps {
  label: string;
  value: string;
  subtext?: string;
  trend?: number;
  designSystem: DesignSystem;
}

export const DataCardScene: React.FC<DataCardSceneProps> = ({
  label,
  value,
  subtext,
  trend,
  designSystem,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const { palette, typography, effects, layout } = designSystem;

  const opacity = Math.min(1, time / 0.5);
  const scale = interpolate(time, [0, 0.5], [0.9, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.background }}>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity,
          backgroundColor: palette.surface,
          borderRadius: layout.borderRadius.xl,
          border: `1px solid ${palette.secondary}20`,
          padding: "48px 64px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          boxShadow: effects.glass
            ? `0 25px 50px -12px ${palette.background}80, inset 0 1px 0 ${palette.primary}10`
            : "none",
          backdropFilter: effects.glass ? "blur(20px)" : "none",
        }}
      >
        <div style={{
          fontSize: 14,
          fontFamily: typography.mono,
          color: palette.secondary,
          textTransform: "uppercase",
          letterSpacing: "0.2em",
        }}>
          {label}
        </div>
        <div style={{
          fontSize: 120,
          fontFamily: typography.heading,
          color: palette.primary,
          fontWeight: 700,
          lineHeight: 1,
        }}>
          {value}
        </div>
        {trend !== undefined && (
          <div style={{
            fontSize: 24,
            fontFamily: typography.mono,
            color: trend >= 0 ? "#10B981" : "#EF4444",
          }}>
            {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}%
          </div>
        )}
        {subtext && (
          <div style={{
            fontSize: 16,
            fontFamily: typography.body,
            color: palette.secondary,
            textAlign: "center",
            maxWidth: 400,
          }}>
            {subtext}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export default {
  ChartScene,
  EditorialNewsScene,
  BentoGridScene,
  KineticTypographyScene,
  DataCardScene,
};