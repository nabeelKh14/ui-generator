"use client";
import { Audio, useCurrentFrame, useVideoConfig, spring, interpolate, staticFile } from 'remotion';
import { SceneShell, HeroText, FloatingCard, CenterObject, MetaRow, tokens, fadeIn, softSpring } from '../../components/AiryDesignSystem';
import React from 'react';

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
	const frame = useCurrentFrame();
	const { fps, width, height } = useVideoConfig();

	// Scene 1: "Trading crypto shouldn't feel like gambling." (0s - 2.76s)
	const scene1Start = 0 * fps;
	const scene1End = 2.76 * fps;
	const scene1Opacity = interpolate(frame, [scene1Start, scene1Start + 15, scene1End - 15, scene1End], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
	const parallax1 = Math.sin(frame / 30) * 10;

	// Scene 2: "Meet product name..." (2.76s - 10.96s)
	const scene2Start = 2.76 * fps;
	const scene2End = 10.96 * fps;
	const scene2Opacity = interpolate(frame, [scene2Start, scene2Start + 15, scene2End - 15, scene2End], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
	const parallax2 = Math.sin(frame / 35 + 1) * 12;

	// Scene 3: "Track live markets..." (10.96s - 18.84s)
	const scene3Start = 10.96 * fps;
	const scene3End = 18.84 * fps;
	const scene3Opacity = interpolate(frame, [scene3Start, scene3Start + 15, scene3End - 15, scene3End], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
	const parallax3 = Math.sin(frame / 40 + 2) * 15;

	// Scene 4: "No clutter, no guesswork..." (18.84s - 24.41s)
	const scene4Start = 18.84 * fps;
	const scene4End = 24.41 * fps;
	const scene4Opacity = interpolate(frame, [scene4Start, scene4Start + 15, scene4End - 15, scene4End], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
	const parallax4 = Math.sin(frame / 25 + 3) * 8;

	// Scene 5: "Product name, where speed meets strategy..." (24.41s - end)
	const scene5Start = 24.41 * fps;
	const scene5End = 29 * fps;
	const scene5Opacity = interpolate(frame, [scene5Start, scene5Start + 15], [0, 1], { extrapolateRight: 'clamp' });
	const parallax5 = Math.sin(frame / 30 + 4) * 10;

	return (
		<SceneShell>
			<Audio src={staticFile(audioFile)} />

			{/* Scene 1 */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene1Opacity, transform: `translateY(${parallax1}px)` }}>
				<HeroText text="Trading crypto shouldn't feel like gambling." y={450} size={80} />
				<FloatingCard
					title="Risky Bet"
					meta="High Volatility"
					flag="📉"
					x={width / 2 - 500}
					y={200}
					rotateFrom={-15}
					rotateTo={-5}
					delay={0}
				/>
				<FloatingCard
					title="Lucky Guess"
					meta="Unpredictable"
					flag="📈"
					x={width / 2 + 130}
					y={600}
					rotateFrom={15}
					rotateTo={5}
					delay={10}
				/>
			</div>

			{/* Scene 2 */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene2Opacity, transform: `translateY(${parallax2}px)` }}>
				<CenterObject label="Product Name" />
				<div style={{ position: 'absolute', top: 250, width: '100%' }}>
					<MetaRow text="The all-in-one trading platform" />
				</div>
				<div style={{ position: 'absolute', top: 750, width: '100%', display: 'flex', justifyContent: 'center', gap: tokens.spacing.xl }}>
					<MetaRow text="Move Faster" flag="⚡️" delay={1 * fps} />
					<MetaRow text="Trade Smarter" flag="💡" delay={2 * fps} />
					<MetaRow text="Stay in Control" flag="⚙️" delay={3 * fps} />
				</div>
			</div>

			{/* Scene 3 */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene3Opacity, transform: `translateY(${parallax3}px)` }}>
				<HeroText text="One clean dashboard." y={200} size={70} color={tokens.color.accentBlue} />
				<FloatingCard
					title="Live Markets"
					meta="Real-time data"
					flag="📈"
					x={width / 2 - 600}
					y={350}
					rotateFrom={-10}
					rotateTo={-2}
					delay={0}
				/>
				<FloatingCard
					title="Automate Strategies"
					meta="24/7 Execution"
					flag="🤖"
					x={width / 2 + 230}
					y={300}
					rotateFrom={10}
					rotateTo={2}
					delay={1.5 * fps}
				/>
				<FloatingCard
					title="Manage Risk"
					meta="Stop-loss & more"
					flag="🛡️"
					x={width / 2 - 550}
					y={650}
					rotateFrom={-10}
					rotateTo={-4}
					delay={3 * fps}
				/>
				<FloatingCard
					title="Execute Trades"
					meta="Across all exchanges"
					flag="🔄"
					x={width / 2 + 180}
					y={600}
					rotateFrom={10}
					rotateTo={4}
					delay={4.5 * fps}
				/>
			</div>

			{/* Scene 4 */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene4Opacity, transform: `translateY(${parallax4}px)` }}>
				<HeroText text="No clutter, no guesswork." y={400} size={90} />
				<HeroText text="Just powerful tools for serious traders." y={520} size={60} weight={400} delay={2.4 * fps} />
			</div>

			{/* Scene 5 */}
			<div style={{ position: 'absolute', width: '100%', height: '100%', opacity: scene5Opacity, transform: `translateY(${parallax5}px)` }}>
				<CenterObject label="Product Name" />
				<HeroText text="Where speed meets strategy." y={700} size={70} color={tokens.color.accentBlue} />
			</div>

		</SceneShell>
	);
};