"use client";
import { Audio, useCurrentFrame, useVideoConfig, interpolate, Easing, staticFile } from 'remotion';
import { SceneShell, HeroText, FloatingCard, CenterObject, MetaRow, tokens, fadeIn } from '../../components/AiryDesignSystem';
import React from 'react';

const useStaggeredEntry = (startFrame: number, count: number, staggerFrames = 8) => {
	const frame = useCurrentFrame();
	const animations = Array.from({ length: count }).map((_, i) => {
		const delay = i * staggerFrames;
		const opacity = interpolate(frame, [startFrame + delay, startFrame + delay + 20], [0, 1], {
			extrapolateRight: 'clamp',
		});
		const transform = `translateY(${interpolate(
			frame,
			[startFrame + delay, startFrame + delay + 30],
			[20, 0],
			{
				easing: Easing.out(Easing.ease),
				extrapolateRight: 'clamp',
			}
		)}px)`;
		return { opacity, transform };
	});
	return animations;
};

const Scene: React.FC<{
	start: number;
	end: number;
	children: React.ReactNode;
}> = ({ start, end, children }) => {
	const { fps } = useVideoConfig();
	const frame = useCurrentFrame();
	const startFrame = start * fps;
	const endFrame = end * fps;

	const opacity = interpolate(
		frame,
		[startFrame, startFrame + 15, endFrame - 15, endFrame],
		[0, 1, 1, 0],
		{ extrapolateRight: 'clamp', extrapolateLeft: 'clamp' }
	);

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
	const { fps } = useVideoConfig();
	const frame = useCurrentFrame();

	// Timings from transcript
	const timings = {
		scene1: { start: 0, end: 2.7 },
		scene2: { start: 2.76, end: 10.9 },
		scene3: { start: 10.96, end: 18.8 },
		scene4: { start: 18.84, end: 21.2 },
		scene5: { start: 21.22, end: 24.4 },
		scene6: { start: 24.41, end: 29 },
	};

	// Animations for Scene 2
	const scene2CardsAnims = useStaggeredEntry(timings.scene2.start * fps + 60, 3, 25);

	// Animations for Scene 3
	const scene3CardsAnims = useStaggeredEntry(timings.scene3.start * fps + 15, 4, 30);

	return (
		<SceneShell>
			<Audio src={staticFile(audioFile)} />

			{/* Scene 1: "Trading crypto shouldn't feel like gambling." */}
			<Scene start={timings.scene1.start} end={timings.scene1.end}>
				<CenterObject>
					<HeroText text="Trading crypto shouldn't feel like gambling." />
				</CenterObject>
			</Scene>

			{/* Scene 2: "Meet [Product Name]..." */}
			<Scene start={timings.scene2.start} end={timings.scene2.end}>
				<div style={{ padding: tokens.spacing.xl }}>
					<HeroText
						text="Meet [Product Name]"
						size="sm"
						style={{
							textAlign: 'center',
							marginBottom: tokens.spacing.lg,
							opacity: interpolate(frame, [timings.scene2.start * fps, timings.scene2.start * fps + 20], [0, 1]),
						}}
					/>
					<div
						style={{
							display: 'flex',
							justifyContent: 'center',
							gap: tokens.spacing.md,
							marginTop: '100px',
						}}
					>
						<FloatingCard
							title="Move Faster"
							eyebrow="EXECUTION"
							value="0.1ms"
							style={scene2CardsAnims[0]}
						/>
						<FloatingCard
							title="Trade Smarter"
							eyebrow="STRATEGY"
							value="+12%"
							valueColor={tokens.color.signalGreen}
							style={scene2CardsAnims[1]}
						/>
						<FloatingCard
							title="Stay in Control"
							eyebrow="RISK MGMT"
							value="99.9%"
							style={scene2CardsAnims[2]}
						/>
					</div>
				</div>
			</Scene>

			{/* Scene 3: "Track live markets..." */}
			<Scene start={timings.scene3.start} end={timings.scene3.end}>
				<div
					style={{
						display: 'grid',
						gridTemplateColumns: '1fr 1fr',
						gridTemplateRows: '1fr 1fr',
						gap: tokens.spacing.md,
						padding: '100px',
						width: '100%',
						height: '100%',
					}}
				>
					<FloatingCard
						title="Live Markets"
						eyebrow="BTC/USD"
						value="$68,402.11"
						valueColor={tokens.color.signalGreen}
						style={scene3CardsAnims[0]}
					/>
					<FloatingCard
						title="Automated Strategies"
						eyebrow="ACTIVE BOTS"
						value="3"
						style={scene3CardsAnims[1]}
					/>
					<FloatingCard
						title="Risk Management"
						eyebrow="MAX DRAWDOWN"
						value="-2.5%"
						valueColor={tokens.color.signalRed}
						style={scene3CardsAnims[2]}
					/>
					<FloatingCard
						title="Unified Execution"
						eyebrow="CONNECTED EXCHANGES"
						value="4"
						style={scene3CardsAnims[3]}
					/>
				</div>
			</Scene>

			{/* Scene 4: "No clutter, no guesswork." */}
			<Scene start={timings.scene4.start} end={timings.scene4.end}>
				<CenterObject>
					<HeroText text="No clutter. No guesswork." />
				</CenterObject>
			</Scene>

			{/* Scene 5: "Just powerful tools..." */}
			<Scene start={timings.scene5.start} end={timings.scene5.end}>
				<CenterObject>
					<HeroText text="Just powerful tools built for serious traders." />
				</CenterObject>
			</Scene>

			{/* Scene 6: Final Lockup */}
			<Scene start={timings.scene6.start} end={timings.scene6.end}>
				<CenterObject>
					<HeroText
						text="[Product Name]"
						size="lg"
						style={{
							marginBottom: tokens.spacing.sm,
							opacity: interpolate(frame, [timings.scene6.start * fps, timings.scene6.start * fps + 20], [0, 1]),
						}}
					/>
					<p
						style={{
							fontFamily: 'Syne',
							fontSize: '28px',
							color: tokens.color.text.mid,
							margin: 0,
							opacity: interpolate(frame, [timings.scene6.start * fps + 15, timings.scene6.start * fps + 35], [0, 1]),
						}}
					>
						Where speed meets strategy in crypto trading.
					</p>
				</CenterObject>
				<MetaRow
					leftText="V 1.0"
					rightText="Source: [Product Name] Internal Data"
					style={{
						opacity: interpolate(frame, [timings.scene6.start * fps + 30, timings.scene6.start * fps + 50], [0, 1]),
					}}
				/>
			</Scene>
		</SceneShell>
	);
};