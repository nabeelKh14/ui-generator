"use client";
import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';

export const BRAND_COLORS = {
  dark: {
    background: '#080808',
    surface: '#0e0e0e',
    card: '#111111',
    accentRed: '#E3120B',
    accentBlue: '#0033FF',
    dataGreen: '#4DFF6E',
    dataRed: '#FF4D4D',
    textPrimary: '#F0EDE6',
    textSecondary: '#555555',
    textMuted: '#333333',
    border: 'rgba(255, 255, 255, 0.07)',
  },
};

export const FONTS = {
  display: 'Syne, sans-serif',
  headline: 'Syne, sans-serif',
  body: 'Syne, sans-serif',
  quote: 'DM Serif Display, serif',
  mono: 'Syne Mono, monospace',
};

export const FONT_WEIGHTS = {
  display: 800,
  headline: 700,
  body: 400,
};

export const textStyle = {
  fontFamily: FONTS.body,
  color: BRAND_COLORS.dark.textPrimary,
  fontWeight: FONT_WEIGHTS.body,
};

export const headlineStyle = {
  fontFamily: FONTS.headline,
  color: BRAND_COLORS.dark.textPrimary,
  fontWeight: FONT_WEIGHTS.headline,
};

export const displayStyle = {
  fontFamily: FONTS.display,
  color: BRAND_COLORS.dark.textPrimary,
  fontWeight: FONT_WEIGHTS.display,
};

export const quoteStyle = {
  fontFamily: FONTS.quote,
  color: BRAND_COLORS.dark.textPrimary,
  fontStyle: 'italic',
};

export const monoStyle = {
  fontFamily: FONTS.mono,
  color: BRAND_COLORS.dark.textSecondary,
};

export const timeToFrame = (timeInSeconds: number, fps: number) =>
  Math.round(timeInSeconds * fps);

// ==============================================
// CORE ANIMATION UTILITIES
// ==============================================

export const Scene: React.FC<{
  start: number;
  duration: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  transitionDuration?: number;
}> = ({start, duration, children, style, transitionDuration = 20}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  const endFrame = startFrame + timeToFrame(duration, fps);

  const opacity = interpolate(
    frame,
    [
      startFrame,
      startFrame + transitionDuration,
      endFrame - transitionDuration,
      endFrame,
    ],
    [0, 1, 1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill style={{opacity, ...style}}>{children}</AbsoluteFill>
  );
};

export const FadeIn: React.FC<{
  start: number;
  duration?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  yOffset?: number;
}> = ({start, duration = 20, children, style, yOffset = 20}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.ease),
  });
  const y = interpolate(frame, [start, start + duration], [yOffset, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.ease),
  });

  return (
    <div style={{opacity, transform: `translateY(${y}px)`, ...style}}>
      {children}
    </div>
  );
};

export const softSpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {
      damping: 18,
      stiffness: 90,
      mass: 0.9,
    },
  });

// ==============================================
// SCRIPT VISUAL COMPONENTS
// ==============================================

/**
 * Montage Component
 * Renders fast-paced montage sequences with quick cuts
 */
export const Montage: React.FC<{
  images: string[];
  start: number;
  duration: number;
  cutSpeed?: number; // frames per cut
}> = ({images, start, duration, cutSpeed = 10}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  
  const currentImageIndex = Math.floor((frame - startFrame) / cutSpeed) % images.length;
  const opacity = interpolate(frame, [startFrame, startFrame + 5, startFrame + timeToFrame(duration, fps) - 5, startFrame + timeToFrame(duration, fps)], [0, 1, 1, 0], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{opacity}}>
      <Img 
        src={images[currentImageIndex]} 
        style={{width: '100%', height: '100%', objectFit: 'cover'}} 
      />
    </AbsoluteFill>
  );
};

/**
 * TitleCard Component
 * Renders centered title cards with optional subtitles
 */
export const TitleCard: React.FC<{
  title: string;
  subtitle?: string;
  start: number;
  duration: number;
  color?: string;
}> = ({title, subtitle, start, duration, color = BRAND_COLORS.dark.textPrimary}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  
  const opacity = interpolate(frame, [startFrame, startFrame + 15, startFrame + timeToFrame(duration, fps) - 15, startFrame + timeToFrame(duration, fps)], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
  const scale = interpolate(frame, [startFrame, startFrame + 20], [0.9, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.ease)});

  return (
    <AbsoluteFill style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      opacity,
      transform: `scale(${scale})`
    }}>
      <div style={{...displayStyle, fontSize: 120, color, textAlign: 'center'}}>
        {title}
      </div>
      {subtitle && (
        <div style={{...textStyle, fontSize: 40, marginTop: 20, opacity: 0.8}}>
          {subtitle}
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * PatternInterrupt Component
 * Flashes text/graphic with screen flash effect
 */
export const PatternInterrupt: React.FC<{
  text: string;
  start: number;
  duration?: number;
  flashColor?: string;
}> = ({text, start, duration = 3, flashColor = BRAND_COLORS.dark.accentRed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  
  const flash = interpolate(frame, [startFrame, startFrame + 5, startFrame + 10], [1, 0.3, 0], {extrapolateRight: 'clamp'});
  const textOpacity = interpolate(frame, [startFrame + 3, startFrame + 10], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{
      backgroundColor: flashColor,
      opacity: flash,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        ...displayStyle,
        fontSize: 100,
        color: BRAND_COLORS.dark.textPrimary,
        opacity: textOpacity,
        textAlign: 'center'
      }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

/**
 * SplitScreen Component
 * Renders split screen VS battle scenes
 */
export const SplitScreen: React.FC<{
  left: React.ReactNode;
  right: React.ReactNode;
  vsText?: string;
  start: number;
  duration: number;
}> = ({left, right, vsText = "VERSUS", start, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  
  const leftX = interpolate(frame, [startFrame, startFrame + 20], [-50, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.ease)});
  const rightX = interpolate(frame, [startFrame, startFrame + 20], [50, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.ease)});
  const vsOpacity = interpolate(frame, [startFrame + 25, startFrame + 35], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{display: 'flex'}}>
      <div style={{
        width: '50%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translateX(${leftX}%)`,
        opacity: 1 - Math.abs(leftX) / 100
      }}>
        {left}
      </div>
      
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%) rotate(-10deg)',
        opacity: vsOpacity
      }}>
        <div style={{
          ...displayStyle,
          fontSize: 120,
          color: BRAND_COLORS.dark.accentRed,
          textShadow: '0 4px 20px rgba(227, 18, 11, 0.5)'
        }}>
          {vsText}
        </div>
      </div>
      
      <div style={{
        width: '50%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translateX(${rightX}%)`,
        opacity: 1 - Math.abs(rightX) / 100
      }}>
        {right}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Timeline Component
 * Renders chronological event timelines
 */
export const Timeline: React.FC<{
  events: Array<{
    date: string;
    text: string;
    start: number;
  }>;
  start: number;
}> = ({events, start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);

  return (
    <AbsoluteFill style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 15%',
      gap: 0
    }}>
      {events.map((event, index) => {
        const eventStart = timeToFrame(event.start, fps);
        const animDuration = 25;
        
        const scale = interpolate(frame, [eventStart, eventStart + animDuration], [0, 1], {
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.ease),
        });
        const lineProgress = interpolate(
          frame,
          [eventStart, eventStart + animDuration],
          [0, 1],
          {extrapolateRight: 'clamp', easing: Easing.out(Easing.ease)}
        );
        const textOpacity = interpolate(frame, [eventStart + 10, eventStart + animDuration], [0, 1], {extrapolateRight: 'clamp'});

        return (
          <div key={index} style={{display: 'flex', alignItems: 'flex-start', gap: 30, minHeight: 100}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: BRAND_COLORS.dark.accentBlue,
                border: `2px solid ${BRAND_COLORS.dark.textPrimary}`,
                transform: `scale(${scale})`,
                flexShrink: 0
              }} />
              {index < events.length - 1 && (
                <div style={{
                  width: 2,
                  height: 80,
                  backgroundColor: BRAND_COLORS.dark.textSecondary,
                  transformOrigin: 'top',
                  transform: `scaleY(${lineProgress})`,
                }} />
              )}
            </div>
            <div style={{opacity: textOpacity, marginTop: -5}}>
              <p style={{...monoStyle, margin: 0, fontSize: 20}}>{event.date}</p>
              <p style={{...textStyle, margin: '10px 0 0 0', fontSize: 28, maxWidth: 600, lineHeight: 1.4}}>
                {event.text}
              </p>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Logo Component
 * Renders branded logos with consistent styling
 */
export const Logo: React.FC<{name: string; size: number}> = ({name, size}) => {
  const style: React.CSSProperties = {
    width: size,
    height: size,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: `1px solid ${BRAND_COLORS.dark.border}`,
    backgroundColor: BRAND_COLORS.dark.surface,
    borderRadius: '50%',
  };
  const textStyle: React.CSSProperties = {
    ...monoStyle,
    fontSize: size * 0.2,
    color: BRAND_COLORS.dark.textPrimary,
  };

  let content;
  switch (name.toLowerCase()) {
    case 'openai':
      content = 'OAI';
      break;
    case 'google':
      content = 'GGL';
      break;
    case 'anthropic':
      content = 'ANT';
      break;
    case 'palantir':
      content = 'PLTR';
      break;
    case 'anduril':
      content = 'ANDR';
      break;
    case 'pentagon':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <polygon
            points="50,5 95,35 80,95 20,95 5,35"
            fill={BRAND_COLORS.dark.surface}
            stroke={BRAND_COLORS.dark.border}
            strokeWidth="2"
          />
        </svg>
      );
    default:
      content = name.substring(0, 3).toUpperCase();
  }

  return (
    <div style={style}>
      <span style={textStyle}>{content}</span>
    </div>
  );
};

/**
 * VisualCallout Component
 * Renders highlighted callouts/annotations
 */
export const VisualCallout: React.FC<{
  text: string;
  start: number;
  x?: number;
  y?: number;
}> = ({text, start, x = '50%', y = '50%'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  
  const opacity = interpolate(frame, [startFrame, startFrame + 15], [0, 1], {extrapolateRight: 'clamp'});
  const scale = interpolate(frame, [startFrame, startFrame + 20], [0.8, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back())});

  return (
    <div style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) scale(${scale})`,
      opacity,
      padding: '10px 20px',
      backgroundColor: BRAND_COLORS.dark.surface,
      border: `1px solid ${BRAND_COLORS.dark.border}`,
      borderRadius: 5,
      ...monoStyle,
      fontSize: 24
    }}>
      {text}
    </div>
  );
};

/**
 * FinalScreen Component
 * Renders end screen with logo and subscribe button
 */
export const FinalScreen: React.FC<{
  logo?: string;
  ctaText?: string;
  start: number;
  duration: number;
}> = ({logo = "YOUR LOGO", ctaText = "SUBSCRIBE", start, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);
  
  const logoOpacity = interpolate(frame, [startFrame, startFrame + 15], [0, 1], {extrapolateRight: 'clamp'});
  const ctaOpacity = interpolate(frame, [startFrame + 15, startFrame + 30], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 40
    }}>
      <div style={{...displayStyle, fontSize: 80, opacity: logoOpacity}}>
        {logo}
      </div>
      <div style={{
        ...headlineStyle,
        fontSize: 40,
        padding: '20px 60px',
        backgroundColor: BRAND_COLORS.dark.accentRed,
        color: BRAND_COLORS.dark.textPrimary,
        borderRadius: 5,
        opacity: ctaOpacity
      }}>
        {ctaText}
      </div>
    </AbsoluteFill>
  );
};

/**
 * BulletPoints Component
 * Renders animated bullet point lists
 */
export const BulletPoints: React.FC<{
  points: Array<{
    text: string;
    delay?: number;
  }>;
  start: number;
}> = ({points, start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const startFrame = timeToFrame(start, fps);

  return (
    <AbsoluteFill style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 10%',
      gap: 30
    }}>
      {points.map((point, index) => {
        const pointStart = startFrame + (index * 15) + (point.delay || 0);
        const opacity = interpolate(frame, [pointStart, pointStart + 20], [0, 1], {extrapolateRight: 'clamp'});
        const x = interpolate(frame, [pointStart, pointStart + 20], [-30, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.ease)});

        return (
          <div key={index} style={{
            ...headlineStyle,
            fontSize: 40,
            opacity,
            transform: `translateX(${x}px)`
          }}>
            • {point.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ==============================================
// SCRIPT PARSER
// ==============================================

/**
 * Parses script text to extract visual directives
 * Example directive formats:
 * **(VIDEO OPENS ON STYLIZED, FAST-PACED MONTAGE)**
 * **(TITLE CARD appears: THE NEW AI GATEKEEPERS)**
 * **(PATTERN INTERRUPT - Screen flashes with a graphic: "PRINCIPLES OR PROFIT?")**
 * **(IMPLICATIONS - Visuals broaden to a global map with data flowing between countries.)**
 * **(FINAL SCREEN: Logo + SUBSCRIBE button)**
 */
export interface ParsedVisual {
  line: number;
  raw: string;
  type: string;
  content: Record<string, string | string[]>;
}

type VisualContent = Record<string, string | string[]>;

export const parseScriptVisuals = (script: string): ParsedVisual[] => {
  if (!script || typeof script !== 'string' || !script.trim()) {
    return [];
  }

  const visuals: ParsedVisual[] = [];
  const lines = script.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const visualMatch = line.match(/\*\*\((.*?)\)\*\*/);
    
    if (visualMatch) {
      const directive = visualMatch[1].trim();
      visuals.push({
        line: i,
        raw: directive,
        type: parseVisualType(directive),
        content: parseVisualContent(directive)
      });
    }
  }
  
  return visuals;
};

const parseVisualType = (directive: string): string => {
  const lower = directive.toLowerCase();
  if (lower.includes('montage')) return 'montage';
  if (lower.includes('title card')) return 'titleCard';
  if (lower.includes('pattern interrupt')) return 'patternInterrupt';
  if (lower.includes('split') || lower.includes('versus') || lower.includes('vs')) return 'splitScreen';
  if (lower.includes('timeline')) return 'timeline';
  if (lower.includes('final screen')) return 'finalScreen';
  if (lower.includes('bullet') || lower.match(/\d\.\s/)) return 'bulletPoints';
  if (lower.includes('callout') || lower.includes('graphic:')) return 'callout';
  return 'custom';
};

const parseVisualContent = (directive: string) => {
  const content: Record<string, string | string[]> = {};
  
  // Extract text after colon
  const colonMatch = directive.match(/:\s*(.*)/);
  if (colonMatch) {
    content.text = colonMatch[1].trim();
  }
  
  // Extract image mentions
  const imageMatch = directive.match(/(pentagon|openai|google|logo|map|gavel|code)/gi);
  if (imageMatch) {
    content.images = [...new Set(imageMatch)];
  }
  
  return content;
};

export default {
  Scene,
  FadeIn,
  Montage,
  TitleCard,
  PatternInterrupt,
  SplitScreen,
  Timeline,
  Logo,
  VisualCallout,
  FinalScreen,
  BulletPoints,
  parseScriptVisuals,
  BRAND_COLORS,
  FONTS,
  timeToFrame,
  softSpring
};
