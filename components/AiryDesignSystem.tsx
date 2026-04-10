"use client";
import React from 'react';
import {
  AbsoluteFill,
  Composition,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const tokens = {
  color: {
    bg: '#F6F7FB',
    text: '#111318',
    textMuted: '#7A8194',
    accentBlue: '#2F6BFF',
    accentBlueSoft: '#7EB6FF',
    strokeBlue: '#8FC3FF',
    white: '#FFFFFF',
    shadow: 'rgba(54,101,255,0.10)',
    glow: 'rgba(47,107,255,0.12)',
  },
  radius: {
    card: 28,
    image: 22,
    pill: 999,
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 20,
    lg: 32,
    xl: 48,
    xxl: 72,
  },
  font: {
    hero: 116,
    subHero: 72,
    cardTitle: 28,
    meta: 16,
    label: 18,
  },
  shadow: {
    card: '0 24px 60px rgba(54,101,255,0.10)',
    object: '0 40px 90px rgba(47,107,255,0.14)',
  },
};

const fontFamily = 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';

const demoImage =
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80';
const demoImage2 =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80';

const full = {
  width: '100%',
  height: '100%',
};

export const fadeIn = (frame: number, start: number, duration: number) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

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

export const SceneShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      ...full,
      background: tokens.color.bg,
      fontFamily,
      color: tokens.color.text,
      overflow: 'hidden',
    }}
  >
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 50%, rgba(47,107,255,0.04), transparent 35%)',
      }}
    />
    {children}
  </AbsoluteFill>
);

export const HeroText: React.FC<{
  text: string;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  weight?: number;
  delay?: number;
}> = ({ text, x = 0, y = 0, size = tokens.font.hero, color = tokens.color.accentBlue, align = 'center', weight = 500, delay = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = fadeIn(frame, delay, 18);
  const lift = interpolate(frame, [delay, delay + 18], [24, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: '100%',
        textAlign: align,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: '-0.05em',
        fontWeight: weight,
        color,
        opacity,
        transform: `translateY(${lift}px)`,
      }}
    >
      {text}
    </div>
  );
};

export const MetaRow: React.FC<{ text: string; flag?: string }> = ({ text, flag }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: tokens.font.meta,
      color: tokens.color.textMuted,
      marginTop: 8,
    }}
  >
    <span>{text}</span>
    {flag ? <span style={{ fontSize: 18 }}>{flag}</span> : null}
  </div>
);

export const FloatingCard: React.FC<{
  title: string;
  meta: string;
  flag?: string;
  image?: string;
  width?: number;
  height?: number;
  x: number;
  y: number;
  rotateFrom?: number;
  rotateTo?: number;
  delay?: number;
}> = ({
  title,
  meta,
  flag,
  image,
  width = 370,
  height = 270,
  x,
  y,
  rotateFrom = 10,
  rotateTo = 0,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = softSpring(frame, fps, delay);
  const opacity = fadeIn(frame, delay, 14);
  const translateY = interpolate(enter, [0, 1], [90, 0]);
  const rotate = interpolate(enter, [0, 1], [rotateFrom, rotateTo]);

  const [imageError, setImageError] = React.useState(false);
  const showImage = image && !imageError;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        borderRadius: tokens.radius.card,
        background: tokens.color.white,
        border: `2px solid ${tokens.color.strokeBlue}`,
        boxShadow: tokens.shadow.card,
        overflow: 'hidden',
        opacity,
        transform: `translateY(${translateY}px) rotate(${rotate}deg)`,
      }}
    >
      {showImage ? (
        <Img
          src={image}
          onError={() => setImageError(true)}
          style={{
            width: '100%',
            height: height - 92,
            objectFit: 'cover',
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: height - 92,
            background: 'linear-gradient(135deg, #E8EEFF 0%, #D4E2FF 100%)',
          }}
        />
      )}
      <div style={{ padding: '16px 18px' }}>
        <div
          style={{
            fontSize: tokens.font.cardTitle,
            lineHeight: 1.05,
            color: tokens.color.text,
            fontWeight: 500,
            letterSpacing: '-0.04em',
          }}
        >
          {title} {flag ?? ''}
        </div>
        <MetaRow text={meta} />
      </div>
    </div>
  );
};

export const CenterObject: React.FC<{ label?: string }> = ({ label = 'Folder' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = softSpring(frame, fps, 6);
  const scale = interpolate(enter, [0, 1], [0.88, 1]);
  const rotate = interpolate(enter, [0, 1], [8, 0]);
  const glow = interpolate(frame, [0, 30], [0.35, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: 310,
        height: 360,
        transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 36,
          background:
            'linear-gradient(180deg, rgba(74,145,255,0.95) 0%, rgba(136,189,255,0.85) 100%)',
          boxShadow: tokens.shadow.object,
          filter: `drop-shadow(0 0 24px rgba(47,107,255,${0.12 * glow}))`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          top: 36,
          height: 86,
          borderRadius: 24,
          background: 'rgba(255,255,255,0.78)',
          transform: 'rotate(-4deg)',
          border: '1px solid rgba(255,255,255,0.7)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 54,
          right: 44,
          top: 46,
          height: 110,
          borderRadius: 24,
          background: 'rgba(255,255,255,0.9)',
          transform: 'rotate(3deg)',
          border: '1px solid rgba(255,255,255,0.8)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          borderRadius: 36,
          background:
            'linear-gradient(180deg, rgba(195,224,255,0.92) 0%, rgba(116,178,255,0.88) 100%)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.42)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 34,
          bottom: 54,
          color: 'white',
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 500, letterSpacing: '-0.05em' }}>{label}</div>
        <div style={{ fontSize: 15, opacity: 0.92 }}>Open access</div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: -20,
          bottom: 38,
          width: 56,
          height: 56,
          borderRadius: tokens.radius.pill,
          background: 'white',
          display: 'grid',
          placeItems: 'center',
          color: tokens.color.accentBlue,
          boxShadow: '0 10px 20px rgba(47,107,255,0.14)',
          fontSize: 26,
        }}
      >
        ☝︎
      </div>
    </div>
  );
};

const MultipleLanguagesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const slowFloat = Math.sin(frame / 22) * 8;

  return (
    <SceneShell>
      <HeroText text="Multiple Languages" y={300} size={94} />

      <div style={{ transform: `translateY(${slowFloat}px)` }}>
        <FloatingCard
          title="History Lecture"
          meta="Jun 11 2024, 23:10 AM"
          flag="🇮🇹"
          image={demoImage}
          x={-30}
          y={-8}
          rotateFrom={-6}
          rotateTo={-3}
          delay={0}
          width={420}
          height={308}
        />
      </div>

      <div style={{ transform: `translateY(${-slowFloat * 0.8}px)` }}>
        <FloatingCard
          title="History Lecture"
          meta="Jun 11 2024, 23:10 AM"
          flag="🇬🇧"
          image={demoImage}
          x={1135}
          y={468}
          rotateFrom={8}
          rotateTo={0}
          delay={6}
          width={360}
          height={260}
        />
      </div>

      <div style={{ transform: `translateY(${slowFloat * 0.75}px)` }}>
        <FloatingCard
          title="History Lecture"
          meta="Jun 11 2024, 23:10 AM"
          flag="🇧🇩"
          image={demoImage}
          x={1080}
          y={-40}
          rotateFrom={14}
          rotateTo={9}
          delay={10}
          width={340}
          height={250}
        />
      </div>

      <div style={{ transform: `translateY(${-slowFloat}px)` }}>
        <FloatingCard
          title="History Lecture"
          meta="Jun 11 2024, 23:10 AM"
          flag="🇵🇹"
          image={demoImage}
          x={20}
          y={500}
          rotateFrom={-15}
          rotateTo={-10}
          delay={12}
          width={420}
          height={300}
        />
      </div>
    </SceneShell>
  );
};

const AnyLanguageInstantlyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const leftOpacity = fadeIn(frame, 2, 14);
  const rightOpacity = fadeIn(frame, 10, 14);
  const leftX = interpolate(frame, [0, 18], [-40, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rightX = interpolate(frame, [8, 24], [40, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneShell>
      <div
        style={{
          position: 'absolute',
          left: 82,
          top: 48,
          fontSize: 74,
          color: 'rgba(17,19,24,0.06)',
          fontWeight: 600,
          letterSpacing: '-0.06em',
        }}
      >
        zelios
      </div>

      <div
        style={{
          position: 'absolute',
          left: 160 + leftX,
          top: 356,
          fontSize: 76,
          fontWeight: 500,
          color: tokens.color.text,
          letterSpacing: '-0.05em',
          opacity: leftOpacity,
        }}
      >
        Any language
      </div>

      <div
        style={{
          position: 'absolute',
          right: 120 - rightX,
          top: 356,
          fontSize: 84,
          fontWeight: 500,
          color: '#5FA0FF',
          letterSpacing: '-0.06em',
          opacity: rightOpacity,
        }}
      >
        Instantly
      </div>

      <CenterObject />
    </SceneShell>
  );
};

const ProductFeatureGridScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = softSpring(frame, fps, 0);
  const opacity = fadeIn(frame, 0, 16);
  const titleY = interpolate(enter, [0, 1], [30, 0]);

  const cardStyle = (x: number, y: number, delay: number) => {
    const s = softSpring(frame, fps, delay);
    return {
      position: 'absolute' as const,
      left: x,
      top: y,
      width: 360,
      height: 220,
      borderRadius: 30,
      background: 'rgba(255,255,255,0.92)',
      border: `1.5px solid ${tokens.color.strokeBlue}`,
      boxShadow: tokens.shadow.card,
      padding: 24,
      transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
      opacity: fadeIn(frame, delay, 12),
    };
  };

  return (
    <SceneShell>
      <div
        style={{
          position: 'absolute',
          left: 100,
          top: 90 + titleY,
          opacity,
        }}
      >
        <div
          style={{
            fontSize: 22,
            color: tokens.color.accentBlue,
            letterSpacing: '0.02em',
            marginBottom: 12,
          }}
        >
          Product capabilities
        </div>
        <div
          style={{
            fontSize: 96,
            fontWeight: 500,
            letterSpacing: '-0.06em',
            color: tokens.color.text,
            lineHeight: 0.92,
            maxWidth: 860,
          }}
        >
          Build polished motion systems from a small component kit.
        </div>
      </div>

      <div style={cardStyle(100, 390, 6)}>
        <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: '-0.04em' }}>Reusable cards</div>
        <div style={{ marginTop: 12, fontSize: 18, color: tokens.color.textMuted, lineHeight: 1.5 }}>
          One card component can power testimonials, lectures, lessons, demos, and product UI scenes.
        </div>
      </div>

      <div style={cardStyle(490, 460, 10)}>
        <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: '-0.04em' }}>Gentle motion</div>
        <div style={{ marginTop: 12, fontSize: 18, color: tokens.color.textMuted, lineHeight: 1.5 }}>
          Keep movement restrained: light springs, tiny rotations, fade-ups, and soft parallax.
        </div>
      </div>

      <div style={cardStyle(880, 390, 14)}>
        <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: '-0.04em' }}>Airy layout</div>
        <div style={{ marginTop: 12, fontSize: 18, color: tokens.color.textMuted, lineHeight: 1.5 }}>
          Use empty space as a design element so every headline and object has room to breathe.
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 88,
          bottom: 82,
          width: 280,
          height: 170,
          borderRadius: 28,
          overflow: 'hidden',
          border: `1.5px solid ${tokens.color.strokeBlue}`,
          boxShadow: tokens.shadow.card,
        }}
      >
        <Img src={demoImage2} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    </SceneShell>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="multiple-languages" component={MultipleLanguagesScene} durationInFrames={120} fps={30} width={1440} height={810} />
      <Composition id="any-language-instantly" component={AnyLanguageInstantlyScene} durationInFrames={120} fps={30} width={1440} height={810} />
      <Composition id="product-feature-grid" component={ProductFeatureGridScene} durationInFrames={120} fps={30} width={1440} height={810} />
    </>
  );
};

export default RemotionRoot;
