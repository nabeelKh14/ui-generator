import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const PRODUCT_NAME = "ishann is gay";

// ─── Shared ────────────────────────────────────────────────────────────

const fontFamily =
  'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const background: React.CSSProperties = {
  width: "100%",
  height: "100%",
  position: "absolute",
  background:
    "linear-gradient(135deg, #0f0c29 0%, #1a1145 35%, #24243e 70%, #1b1464 100%)",
};

// ─── Scene 1: The Problem ──────────────────────────────────────────────

interface FloatingIcon {
  x: number;
  y: number;
  size: number;
  rotation: number;
  type: "calendar" | "chat" | "folder" | "mail" | "chart";
  delay: number;
  dropDir: number;
}

const icons: FloatingIcon[] = [
  {
    x: 120,
    y: 180,
    size: 64,
    rotation: -12,
    type: "calendar",
    delay: 0,
    dropDir: 1,
  },
  {
    x: 680,
    y: 140,
    size: 56,
    rotation: 8,
    type: "chat",
    delay: 4,
    dropDir: -1,
  },
  {
    x: 1500,
    y: 200,
    size: 60,
    rotation: 15,
    type: "folder",
    delay: 2,
    dropDir: 1,
  },
  {
    x: 300,
    y: 700,
    size: 52,
    rotation: -20,
    type: "mail",
    delay: 6,
    dropDir: -1,
  },
  {
    x: 1200,
    y: 650,
    size: 58,
    rotation: 10,
    type: "chart",
    delay: 3,
    dropDir: 1,
  },
  {
    x: 850,
    y: 850,
    size: 48,
    rotation: -6,
    type: "calendar",
    delay: 8,
    dropDir: -1,
  },
  {
    x: 1700,
    y: 750,
    size: 54,
    rotation: 18,
    type: "chat",
    delay: 5,
    dropDir: 1,
  },
  {
    x: 450,
    y: 400,
    size: 50,
    rotation: -14,
    type: "folder",
    delay: 7,
    dropDir: -1,
  },
  {
    x: 1000,
    y: 350,
    size: 62,
    rotation: 6,
    type: "mail",
    delay: 1,
    dropDir: 1,
  },
  {
    x: 1400,
    y: 500,
    size: 46,
    rotation: -8,
    type: "chart",
    delay: 9,
    dropDir: -1,
  },
];

const iconColors = ["#818cf8", "#f472b6", "#34d399", "#fbbf24", "#60a5fa"];

const IconShape: React.FC<{
  type: FloatingIcon["type"];
  size: number;
  color: string;
}> = ({ type, size, color }) => {
  const s = size;
  const r = s * 0.18;
  switch (type) {
    case "calendar":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect
            x="8"
            y="14"
            width="48"
            height="42"
            rx={r}
            stroke={color}
            strokeWidth="3"
          />
          <line x1="8" y1="26" x2="56" y2="26" stroke={color} strokeWidth="2" />
          <line
            x1="20"
            y1="8"
            x2="20"
            y2="20"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="44"
            y1="8"
            x2="44"
            y2="20"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="24" cy="36" r="3" fill={color} />
          <circle cx="40" cy="36" r="3" fill={color} />
          <circle cx="24" cy="46" r="3" fill={color} />
        </svg>
      );
    case "chat":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <path
            d="M12 12h40a4 4 0 014 4v24a4 4 0 01-4 4H24l-12 12V16a4 4 0 014-4z"
            stroke={color}
            strokeWidth="3"
          />
          <circle cx="22" cy="28" r="3" fill={color} />
          <circle cx="32" cy="28" r="3" fill={color} />
          <circle cx="42" cy="28" r="3" fill={color} />
        </svg>
      );
    case "folder":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <path
            d="M8 16a4 4 0 014-4h14l6 6h24a4 4 0 014 4v28a4 4 0 01-4 4H12a4 4 0 01-4-4V16z"
            stroke={color}
            strokeWidth="3"
          />
          <rect
            x="16"
            y="28"
            width="32"
            height="2"
            rx="1"
            fill={color}
            opacity="0.5"
          />
          <rect
            x="16"
            y="34"
            width="24"
            height="2"
            rx="1"
            fill={color}
            opacity="0.5"
          />
        </svg>
      );
    case "mail":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect
            x="8"
            y="14"
            width="48"
            height="36"
            rx={r}
            stroke={color}
            strokeWidth="3"
          />
          <path
            d="M8 18l24 18 24-18"
            stroke={color}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "chart":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect
            x="8"
            y="8"
            width="48"
            height="48"
            rx={r}
            stroke={color}
            strokeWidth="3"
          />
          <rect x="16" y="32" width="8" height="16" rx="2" fill={color} />
          <rect x="28" y="24" width="8" height="24" rx="2" fill={color} />
          <rect x="40" y="20" width="8" height="28" rx="2" fill={color} />
        </svg>
      );
  }
};

const FloatingIconEl: React.FC<{ icon: FloatingIcon }> = ({ icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - icon.delay);

  // Appear with spring
  const appear = spring({
    frame: localFrame,
    fps,
    config: { damping: 10, stiffness: 80 },
  });

  // Jitter while floating
  const jitterX = Math.sin(localFrame * 0.2 + icon.delay) * 12;
  const jitterY = Math.cos(localFrame * 0.15 + icon.delay * 2) * 10;

  // Drop/shrink away after frame 55
  const exitProgress = interpolate(frame, [55, 85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const exitSpring = spring({
    frame: Math.max(0, frame - 55),
    fps,
    config: { damping: 8, stiffness: 40, mass: 1.5 },
  });

  const scale = appear * (1 - exitSpring * 0.8);
  const dropY = exitSpring * 300 * icon.dropDir;
  const opacity = appear * (1 - exitProgress);

  const color = iconColors[icons.indexOf(icon) % iconColors.length];

  return (
    <div
      style={{
        position: "absolute",
        left: icon.x + jitterX,
        top: icon.y + jitterY + dropY,
        transform: `scale(${scale}) rotate(${icon.rotation}deg)`,
        opacity,
      }}
    >
      <IconShape type={icon.type} size={icon.size} color={color} />
    </div>
  );
};

const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const textY = interpolate(textSpring, [0, 1], [80, 0]);
  const textOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Fade out entire scene near end
  const sceneFadeOut = interpolate(frame, [75, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: sceneFadeOut }}>
      <div style={background} />

      {/* Floating icons */}
      {icons.map((icon, i) => (
        <FloatingIconEl key={i} icon={icon} />
      ))}

      {/* Problem text */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 160,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 48,
            fontWeight: 700,
            color: "#e2e8f0",
            textAlign: "center",
            letterSpacing: "-0.02em",
            lineHeight: 1.3,
            padding: "0 80px",
            transform: `translateY(${textY}px)`,
            opacity: textOpacity,
          }}
        >
          Forget switching between multiple tools
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── Scene 2: The Solution ─────────────────────────────────────────────

const DashboardRow: React.FC<{
  width: number;
  color: string;
  delay: number;
}> = ({ width, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);
  const s = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  return (
    <div
      style={{
        width: `${width}%`,
        height: 12,
        borderRadius: 6,
        backgroundColor: color,
        opacity: interpolate(s, [0, 1], [0, 0.7]),
        transform: `translateX(${interpolate(s, [0, 1], [-200, 0])}px)`,
        marginBottom: 10,
      }}
    />
  );
};

const DashboardCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay: number;
  accentColor: string;
}> = ({ x, y, w, h, delay, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delay);
  const s = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 16,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
        transform: `scale(${s})`,
        opacity: interpolate(s, [0, 1], [0, 1]),
        overflow: "hidden",
      }}
    >
      {/* Card header bar */}
      <div
        style={{
          height: 4,
          width: `${interpolate(s, [0, 1], [0, 100])}%`,
          background: `linear-gradient(90deg, ${accentColor}, transparent)`,
          borderRadius: "4px 4px 0 0",
        }}
      />
    </div>
  );
};

const SolutionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Logo slides in
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 80, mass: 0.9 },
  });
  const logoY = interpolate(logoSpring, [0, 1], [120, 0]);
  const logoOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Subtitle text
  const subtitleOpacity = interpolate(frame, [40, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subtitleY = interpolate(frame, [40, 60], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dashboard appears after logo
  const dashStart = 70;
  const dashSpring = spring({
    frame: Math.max(0, frame - dashStart),
    fps,
    config: { damping: 16, stiffness: 80 },
  });
  const dashScale = interpolate(dashSpring, [0, 1], [0.85, 1]);
  const dashOpacity = interpolate(dashSpring, [0, 1], [0, 1]);

  // Glow pulse behind logo
  const glowPulse = interpolate(Math.sin(frame * 0.1), [-1, 1], [0.2, 0.45]);

  // Scene fade out at the end
  const sceneFadeOut = interpolate(frame, [250, 270], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: sceneFadeOut }}>
      <div style={background} />

      {/* Glow behind logo */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 700,
            height: 700,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(99,102,241,0.35), transparent 70%)",
            filter: "blur(100px)",
            opacity: glowPulse,
          }}
        />
      </AbsoluteFill>

      {/* Logo + subtitle */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: interpolate(
            Math.min(1, Math.max(0, (frame - dashStart + 20) / 30)),
            [0, 1],
            [0, 380],
          ),
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: 900,
            color: "#ffffff",
            textAlign: "center",
            letterSpacing: "-0.03em",
            textTransform: "uppercase",
            transform: `translateY(${logoY}px)`,
            opacity: logoOpacity,
            textShadow:
              "0 0 60px rgba(99,102,241,0.5), 0 0 120px rgba(99,102,241,0.2)",
          }}
        >
          {PRODUCT_NAME}
        </div>

        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 500,
            color: "#94a3b8",
            textAlign: "center",
            marginTop: 20,
            letterSpacing: "-0.01em",
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleY}px)`,
          }}
        >
          Boost your team&apos;s productivity with a fully flexible platform.
        </div>
      </AbsoluteFill>

      {/* Dashboard UI */}
      {frame >= dashStart - 10 && (
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            paddingBottom: 80,
            opacity: dashOpacity,
            transform: `scale(${dashScale})`,
          }}
        >
          <div
            style={{
              width: 1100,
              height: 340,
              borderRadius: 20,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(20px)",
              padding: "28px 32px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Top bar */}
            <div
              style={{
                display: "flex",
                gap: 8,
                marginBottom: 24,
              }}
            >
              {["#ef4444", "#fbbf24", "#22c55e"].map((c, i) => (
                <div
                  key={i}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: c,
                    opacity: interpolate(
                      Math.max(0, frame - dashStart - i * 3),
                      [0, 8],
                      [0, 1],
                      { extrapolateRight: "clamp" },
                    ),
                  }}
                />
              ))}
            </div>

            {/* Data rows */}
            <DashboardRow
              width={95}
              color="rgba(129,140,248,0.6)"
              delay={dashStart + 5}
            />
            <DashboardRow
              width={82}
              color="rgba(244,114,182,0.5)"
              delay={dashStart + 10}
            />
            <DashboardRow
              width={90}
              color="rgba(52,211,153,0.5)"
              delay={dashStart + 15}
            />
            <DashboardRow
              width={70}
              color="rgba(251,191,36,0.4)"
              delay={dashStart + 20}
            />
            <DashboardRow
              width={88}
              color="rgba(96,165,250,0.5)"
              delay={dashStart + 25}
            />
            <DashboardRow
              width={60}
              color="rgba(129,140,248,0.4)"
              delay={dashStart + 30}
            />

            {/* Floating cards */}
            <DashboardCard
              x={700}
              y={20}
              w={180}
              h={120}
              delay={dashStart + 15}
              accentColor="#818cf8"
            />
            <DashboardCard
              x={700}
              y={155}
              w={180}
              h={100}
              delay={dashStart + 22}
              accentColor="#f472b6"
            />
            <DashboardCard
              x={900}
              y={20}
              w={170}
              h={235}
              delay={dashStart + 28}
              accentColor="#34d399"
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ─── Scene 3: Call to Action ───────────────────────────────────────────

const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Text reveal
  const textSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 80 },
  });
  const textY = interpolate(textSpring, [0, 1], [60, 0]);
  const textOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Button appears after text
  const btnDelay = 50;
  const btnSpring = spring({
    frame: Math.max(0, frame - btnDelay),
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  // Pulse effect on button
  const pulseScale = interpolate(
    Math.sin(Math.max(0, frame - btnDelay - 20) * 0.12),
    [-1, 1],
    [1, 1.04],
  );

  const btnScale = btnSpring * pulseScale;
  const btnOpacity = interpolate(
    Math.max(0, frame - btnDelay),
    [0, 15],
    [0, 1],
    {
      extrapolateRight: "clamp",
    },
  );

  // Glow behind button
  const glowOpacity = interpolate(
    Math.max(0, frame - btnDelay),
    [0, 30],
    [0, 0.5],
    {
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill>
      <div style={background} />

      {/* CTA text */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 48,
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: 44,
            fontWeight: 600,
            color: "#cbd5e1",
            textAlign: "center",
            letterSpacing: "-0.01em",
            lineHeight: 1.5,
            padding: "0 120px",
            transform: `translateY(${textY}px)`,
            opacity: textOpacity,
          }}
        >
          Store and organize everything and structure your work in the easiest
          way. Get started today.
        </div>

        {/* CTA Button */}
        <div
          style={{
            position: "relative",
            opacity: btnOpacity,
          }}
        >
          {/* Button glow */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 400,
              height: 100,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(99,102,241,0.5), transparent 70%)",
              filter: "blur(40px)",
              opacity: glowOpacity,
              pointerEvents: "none",
            }}
          />
          <button
            style={{
              fontFamily,
              fontSize: 32,
              fontWeight: 800,
              color: "#ffffff",
              background:
                "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)",
              border: "none",
              borderRadius: 16,
              padding: "28px 64px",
              cursor: "default",
              letterSpacing: "-0.02em",
              transform: `scale(${btnScale})`,
              boxShadow:
                "0 8px 32px rgba(99,102,241,0.4), 0 0 80px rgba(99,102,241,0.15)",
              whiteSpace: "nowrap",
            }}
          >
            Get Started with {PRODUCT_NAME}
          </button>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── Main Composition ──────────────────────────────────────────────────

export const SaasExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0c29" }}>
      {/* Scene 1: The Problem — Frames 0–90 (0:00–0:03) */}
      <Sequence durationInFrames={90}>
        <ProblemScene />
      </Sequence>

      {/* Scene 2: The Solution — Frames 90–360 (0:03–0:12) */}
      <Sequence from={90} durationInFrames={270}>
        <SolutionScene />
      </Sequence>

      {/* Scene 3: CTA — Frames 360–600 (0:12–0:20) */}
      <Sequence from={360} durationInFrames={240}>
        <CTAScene />
      </Sequence>
    </AbsoluteFill>
  );
};
