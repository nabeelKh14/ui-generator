"use client";
import { Audio, useCurrentFrame, useVideoConfig, spring, interpolate, staticFile } from 'remotion';
import { SceneShell, HeroText, FloatingCard, CenterObject, MetaRow, tokens, fadeIn, softSpring } from '../../components/AiryDesignSystem';
import React from 'react';

const SceneWrapper: React.FC<{
  children: React.ReactNode;
  from: number;
  to: number;
}> = ({ children, from, to }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const opacity = interpolate(
    frame,
    [from, from + 15, to - 15, to],
    [0, 1, 1, 0],
    { extrapolateRight: 'clamp' }
  );

  if (opacity === 0) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity,
      }}
    >
      {children}
    </div>
  );
};

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const parallaxX = Math.sin(frame / 30) * 15;
  const parallaxY = Math.cos(frame / 25) * 15;

  return (
    <SceneShell>
      <Audio src={staticFile(audioFile)} />

      {/* Scene 1: "Trading crypto shouldn't feel like gambling." (0s - 2.08s) */}
      <SceneWrapper from={0} to={2.45 * fps}>
        <HeroText text="Trading crypto shouldn't feel like gambling." y={450} size={72} />
        <div style={{ transform: `translateX(${parallaxX}px) translateY(${parallaxY}px)` }}>
          <FloatingCard
            title="High Risk"
            meta="Speculation"
            flag="🎲"
            x={width / 2 - 450}
            y={150}
            delay={0}
          />
          <FloatingCard
            title="Pure Luck"
            meta="Guesswork"
            flag="🎰"
            x={width / 2 + 80}
            y={220}
            delay={10}
          />
        </div>
      </SceneWrapper>

      {/* Scene 2: "Meet big dick daddy." (2.45s - 3.58s) */}
      <SceneWrapper from={2.45 * fps} to={3.96 * fps}>
        <HeroText text="Meet big dick daddy." y={480} size={94} color={tokens.color.accentBlue} />
      </SceneWrapper>

      {/* Scene 3: "The all-in-one trading platform..." (3.96s - 9.32s) */}
      <SceneWrapper from={3.96 * fps} to={9.85 * fps}>
        <HeroText text="The all-in-one trading platform built to help you" y={200} size={60} weight={400} />
        <CenterObject label="Dashboard" />
        <div style={{ transform: `translateX(${parallaxX}px) translateY(${parallaxY}px)` }}>
          <FloatingCard title="Move Faster" flag="🚀" x={150} y={300} delay={0} />
          <FloatingCard title="Trade Smarter" flag="🧠" x={width / 2 - 185} y={650} delay={15} />
          <FloatingCard title="Stay in Control" flag="⚙️" x={width - 150 - 370} y={300} delay={30} />
        </div>
      </SceneWrapper>

      {/* Scene 4: "Track live markets, automate..." (9.85s - 16.5s) */}
      <SceneWrapper from={9.85 * fps} to={16.96 * fps}>
        <HeroText text="...from one clean dashboard." y={800} size={60} weight={400} />
        <div style={{ transform: `translateX(${parallaxX}px) translateY(${parallaxY}px)` }}>
          <FloatingCard title="Live Markets" flag="📈" x={200} y={150} delay={0} />
          <FloatingCard title="Automate Strategies" flag="🤖" x={width - 200 - 370} y={250} delay={1.15 * fps} />
          <FloatingCard title="Manage Risk" flag="🛡️" x={200} y={450} delay={2.65 * fps} />
          <FloatingCard title="Execute Trades" flag="⚡️" x={width - 200 - 370} y={550} delay={4.15 * fps} />
        </div>
      </SceneWrapper>

      {/* Scene 5: "No clutter, no guesswork." (16.96s - 18.66s) */}
      <SceneWrapper from={16.96 * fps} to={19.17 * fps}>
        <HeroText text="No clutter, no guesswork." y={480} size={80} />
      </SceneWrapper>

      {/* Scene 6: "Just powerful tools..." (19.17s - 21.58s) */}
      <SceneWrapper from={19.17 * fps} to={21.95 * fps}>
        <HeroText text="Just powerful tools built for serious traders." y={300} size={70} />
        <CenterObject label="Power Tools" />
      </SceneWrapper>

      {/* Scene 7 & 8: "Big dick daddy, where speed meets strategy..." (21.95s - 25.55s) */}
      <SceneWrapper from={21.95 * fps} to={26 * fps}>
        <HeroText text="Big dick daddy" y={450} size={120} color={tokens.color.accentBlue} />
        <div style={{
          opacity: interpolate(frame, [23.01 * fps, 23.01 * fps + 15], [0, 1], { extrapolateRight: 'clamp' }),
          position: 'absolute',
          width: '100%',
          top: 600,
        }}>
          <HeroText text="where speed meets strategy in crypto trading." size={48} weight={400} align="center" />
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: tokens.spacing.xl,
            marginTop: tokens.spacing.lg,
            opacity: interpolate(frame, [23.5 * fps, 23.5 * fps + 15], [0, 1], { extrapolateRight: 'clamp' }),
          }}>
            <MetaRow text="Speed" flag="🚀" />
            <MetaRow text="Strategy" flag="♟️" />
          </div>
        </div>
      </SceneWrapper>

    </SceneShell>
  );
};