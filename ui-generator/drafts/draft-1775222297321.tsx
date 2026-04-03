"use client";
import { Audio, useCurrentFrame, useVideoConfig, spring, interpolate, staticFile } from 'remotion';
import { SceneShell, HeroText, FloatingCard, CenterObject, MetaRow, tokens, fadeIn, softSpring } from '../../components/AiryDesignSystem';
import React from 'react';

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
	const frame = useCurrentFrame();
	const { fps, width, height } = useVideoConfig();

	// Helper to calculate frame from seconds
	const from = (seconds: number) => seconds * fps;

	// --- Scene 1: Intro (0s - 2.76s) ---
	const scene1Opacity = interpolate(frame, [from(0), from(0.5), from(2.22), from(2.76)], [0, 1, 1, 0]);
	const scene1ParallaxY = Math.sin(frame / 30) * 5;

	// --- Scene 2: The Platform (2.76s - 10.96s) ---
	const scene2Opacity = interpolate(frame, [from(2.5), from(3), from(10.45), from(10.96)], [0, 1, 1, 0]);
	const scene2ParallaxY = Math.sin(frame / 35 + 10) * 8;
	const centerObjectProgress = spring({ frame, fps, from: 0, to: 1, delay: from(3.5), durationInFrames: 60 });

	// --- Scene 3: Features (10.96s - 18.84s) ---
	const scene3Opacity = interpolate(frame, [from(10.7), from(11.2), from(18.27), from(18.84)], [0, 1, 1, 0]);
	const scene3ParallaxY = Math.sin(frame / 40) * 10;

	// --- Scene 4: Philosophy (18.84s - 24.41s) ---
	const scene4Opacity = interpolate(frame, [from(18.6), from(19.1), from(23.83), from(24.41)], [0, 1, 1, 0]);
	const scene4ParallaxY = Math.sin(frame / 30 - 5) * 6;
	const text4aOpacity = interpolate(frame, [from(18.84), from(19.14)], [0, 1]);
	const text4bOpacity = interpolate(frame, [from(21.22), from(21.52)], [0, 1]);
	const text4aY = interpolate(frame, [from(20.72), from(21.22)], [0, -50], { extrapolateRight: 'clamp' });
	const text4bY = interpolate(frame, [from(21.22), from(21.52)], [50, 0], { extrapolateRight: 'clamp' });

	// --- Scene 5: Outro (24.41s - 29s) ---
	const scene5Opacity = interpolate(frame, [from(24.2), from(24.7)], [0, 1]);
	const scene5ParallaxY = Math.sin(frame / 35) * 5;

	return (
		<SceneShell>
			<Audio src={staticFile(audioFile)} />

			{/* Scene 1: "Trading crypto shouldn't feel like gambling." */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene1Opacity, transform: `translateY(${scene1ParallaxY}px)` }}>
				<HeroText text="Trading crypto shouldn't feel like gambling." y={450} size={80} />
			</div>

			{/* Scene 2: "Meet product name..." */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene2Opacity, transform: `translateY(${scene2ParallaxY}px)` }}>
				<HeroText text="Meet product name" y={150} size={70} delay={from(2.76)} />
				<div style={{ transform: `scale(${centerObjectProgress})`, opacity: centerObjectProgress }}>
					<CenterObject label="All-in-one Platform" />
				</div>
				<div style={{ position: 'absolute', top: 650, width: '100%', display: 'flex', justifyContent: 'center', gap: tokens.spacing.xl, opacity: softSpring(frame, fps, from(5)) }}>
					<MetaRow text="Move Faster" flag="⚡️" />
					<MetaRow text="Trade Smarter" flag="🧠" />
					<MetaRow text="Stay in Control" flag="🛡️" />
				</div>
			</div>

			{/* Scene 3: "Track live markets..." */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene3Opacity, transform: `translateY(${scene3ParallaxY}px)` }}>
				<FloatingCard
					title="Track Live Markets"
					meta="Real-time data feeds"
					flag="📈"
					x={width / 2 - 370 - 200}
					y={200}
					delay={from(10.96)}
					rotateFrom={-10}
					rotateTo={-5}
				/>
				<FloatingCard
					title="Automate Strategies"
					meta="Build and backtest"
					flag="🤖"
					x={width / 2 + 200}
					y={250}
					delay={from(12.5)}
					rotateFrom={10}
					rotateTo={5}
				/>
				<FloatingCard
					title="Manage Risk"
					meta="Stop-loss & take-profit"
					flag="🛡️"
					x={width / 2 - 370 - 250}
					y={550}
					delay={from(14)}
					rotateFrom={-12}
					rotateTo={-7}
				/>
				<FloatingCard
					title="Execute Across Exchanges"
					meta="One-click trading"
					flag="🌐"
					x={width / 2 + 150}
					y={600}
					delay={from(15.5)}
					rotateFrom={12}
					rotateTo={7}
				/>
				<HeroText text="...from one clean dashboard." y={500} size={60} delay={from(16.5)} />
			</div>

			{/* Scene 4: "No clutter, no guesswork..." */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene4Opacity, transform: `translateY(${scene4ParallaxY}px)` }}>
				<div style={{ opacity: text4aOpacity, transform: `translateY(${text4aY}px)` }}>
					<HeroText text="No clutter, no guesswork." y={450} size={80} />
				</div>
				<div style={{ opacity: text4bOpacity, transform: `translateY(${text4bY}px)` }}>
					<HeroText text="Just powerful tools built for serious traders." y={450} size={70} weight={400} />
				</div>
			</div>

			{/* Scene 5: "Product name, where speed meets strategy..." */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene5Opacity, transform: `translateY(${scene5ParallaxY}px)` }}>
				<HeroText text="Product name" y={420} size={94} delay={from(24.41)} />
				<div style={{ opacity: softSpring(frame, fps, from(25.5)) }}>
					<MetaRow text="Where speed meets strategy in crypto trading." />
				</div>
			</div>
		</SceneShell>
	);
};