"use client";
import {
	Audio,
	useCurrentFrame,
	useVideoConfig,
	interpolate,
	staticFile,
	Easing,
} from 'remotion';
import {
	SceneShell,
	HeroText,
	FloatingCard,
	CenterObject,
	MetaRow,
	tokens,
	fadeIn,
	softSpring,
} from '../../components/AiryDesignSystem';
import React from 'react';

const SceneContainer: React.FC<{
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
		{
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		}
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

const GamblingChart: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const path = 'M0,250 C100,250 150,50 250,50 S350,200 450,220 S550,10 650,20 L750,350';
	const pathLength = 685; // Pre-calculated length

	const strokeDashoffset = interpolate(
		frame,
		[0, 60],
		[pathLength, 0],
		{
			extrapolateRight: 'clamp',
			easing: Easing.out(Easing.ease),
		}
	);

	const textOpacity = interpolate(frame, [15, 45], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const textTranslateY = interpolate(frame, [15, 45], [20, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.ease),
	});

	return (
		<CenterObject>
			<div style={{ transform: `translateY(${textTranslateY}px)`, opacity: textOpacity }}>
				<HeroText text="Trading crypto shouldn't feel like gambling." />
			</div>
			<svg
				width="800"
				height="400"
				viewBox="0 0 800 400"
				style={{ position: 'absolute', top: '55%', left: '50%', transform: 'translate(-50%, -50%)' }}
			>
				<path
					d={path}
					fill="none"
					stroke={tokens.dark.data.signalRed}
					strokeWidth="3"
					strokeDasharray={pathLength}
					strokeDashoffset={strokeDashoffset}
				/>
			</svg>
		</CenterObject>
	);
};

const AllInOnePlatform: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const startFrame = 2.76 * fps;

	const mainOpacity = interpolate(frame, [startFrame, startFrame + 30], [0, 1]);
	const mainScale = interpolate(frame, [startFrame, startFrame + 30], [0.95, 1], {
		easing: Easing.out(Easing.ease),
	});

	const nodes = [
		{ name: 'MOVE FASTER', angle: -135, start: 30 },
		{ name: 'TRADE SMARTER', angle: -45, start: 45 },
		{ name: 'STAY IN CONTROL', angle: 45, start: 60 },
	];

	return (
		<CenterObject>
			<div style={{ opacity: mainOpacity, transform: `scale(${mainScale})`, textAlign: 'center' }}>
				<p style={{ fontFamily: 'Syne Mono', fontSize: '18px', color: tokens.dark.text.midGrey, margin: 0 }}>MEET</p>
				<h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '100px', color: tokens.dark.text.offWhite, margin: '10px 0' }}>PRODUCT NAME</h1>
				<p style={{ fontFamily: 'Syne', fontSize: '24px', color: tokens.dark.text.midGrey, margin: 0, maxWidth: '600px' }}>
					The all-in-one trading platform built to help you...
				</p>
			</div>
			<div style={{ position: 'absolute', width: '100%', height: '100%' }}>
				{nodes.map((node, i) => {
					const nodeStartFrame = startFrame + node.start;
					const opacity = interpolate(frame, [nodeStartFrame, nodeStartFrame + 20], [0, 1]);
					const scale = interpolate(frame, [nodeStartFrame, nodeStartFrame + 20], [0.8, 1], { easing: Easing.out(Easing.ease) });
					const x = 350 * Math.cos(node.angle * (Math.PI / 180));
					const y = 350 * Math.sin(node.angle * (Math.PI / 180));

					return (
						<div
							key={node.name}
							style={{
								position: 'absolute',
								top: '50%',
								left: '50%',
								transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`,
								opacity,
								backgroundColor: tokens.dark.surface,
								padding: '12px 20px',
								borderRadius: '8px',
								border: `1px solid ${tokens.dark.borders}`,
								fontFamily: 'Syne Mono',
								fontSize: '16px',
								color: tokens.dark.text.offWhite,
							}}
						>
							{node.name}
						</div>
					);
				})}
			</div>
		</CenterObject>
	);
};

const FeaturesDashboard: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const features = [
		{ title: 'Track Live Markets', start: 10.96 * fps, content: 'Real-time data streams' },
		{ title: 'Automate Strategies', start: 12.7 * fps, content: 'Build & deploy bots' },
		{ title: 'Manage Risk', start: 14.5 * fps, content: 'Stop-loss & take-profit' },
		{ title: 'Execute Trades', start: 16.3 * fps, content: 'Across all exchanges' },
	];

	return (
		<div style={{ padding: '100px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
			{features.map((feature, i) => {
				const opacity = interpolate(frame, [feature.start, feature.start + 20], [0, 1]);
				const translateY = interpolate(frame, [feature.start, feature.start + 30], [30, 0], { easing: Easing.out(Easing.ease) });
				return (
					<div key={feature.title} style={{ opacity, transform: `translateY(${translateY}px)` }}>
						<FloatingCard
							eyebrow={`0${i + 1}`}
							title={feature.title}
							subtitle={feature.content}
						/>
					</div>
				);
			})}
		</div>
	);
};

export const GeneratedVideo: React.FC<{
	audioFile: string;
	transcriptFile: string;
}> = ({ audioFile, transcriptFile }) => {
	const { fps } = useVideoConfig();

	return (
		<SceneShell darkMode={true}>
			<Audio src={staticFile(audioFile)} />

			<SceneContainer from={0} to={2.76 * fps}>
				<GamblingChart />
			</SceneContainer>

			<SceneContainer from={2.76 * fps} to={10.96 * fps}>
				<AllInOnePlatform />
			</SceneContainer>

			<SceneContainer from={10.96 * fps} to={18.84 * fps}>
				<FeaturesDashboard />
			</SceneContainer>

			<SceneContainer from={18.84 * fps} to={21.22 * fps}>
				<CenterObject>
					<HeroText text="No clutter, no guesswork." size="large" />
				</CenterObject>
			</SceneContainer>

			<SceneContainer from={21.22 * fps} to={24.41 * fps}>
				<CenterObject>
					<HeroText text="Just powerful tools built for serious traders." size="large" />
				</CenterObject>
			</SceneContainer>

			<SceneContainer from={24.41 * fps} to={Infinity}>
				<CenterObject>
					<div style={{ textAlign: 'center' }}>
						<h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '120px', color: tokens.dark.text.offWhite, margin: '0' }}>
							PRODUCT NAME
						</h1>
						<p style={{ fontFamily: 'Syne', fontSize: '28px', color: tokens.dark.text.midGrey, margin: '10px 0 0 0' }}>
							Where speed meets strategy in crypto trading.
						</p>
					</div>
				</CenterObject>
			</SceneContainer>
		</SceneShell>
	);
};