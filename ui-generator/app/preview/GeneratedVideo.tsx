"use client";
import {Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import React from 'react';

const syne = {fontFamily: 'Syne, Arial, sans-serif'};
const syneMono = {fontFamily: '"Syne Mono", monospace'};
const dmSerif = {fontFamily: '"DM Serif Display", serif'};

const styles: {[key: string]: React.CSSProperties} = {
	container: {
		flex: 1,
		backgroundColor: '#080808',
		color: '#F0EDE6',
	},
	scene: {
		position: 'absolute',
		width: '100%',
		height: '100%',
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'center',
		alignItems: 'center',
		textAlign: 'center',
		padding: '80px',
		boxSizing: 'border-box',
	},
	headline: {
		...syne,
		fontWeight: 700,
		fontSize: '64px',
		lineHeight: 1.2,
		margin: 0,
	},
	subHeadline: {
		...syne,
		fontWeight: 400,
		fontSize: '32px',
		color: '#555555',
		margin: '20px 0 0 0',
	},
	productName: {
		...syne,
		fontWeight: 800,
		fontSize: '96px',
		letterSpacing: '-2px',
		color: '#F0EDE6',
	},
	tagline: {
		...syne,
		fontWeight: 400,
		fontSize: '28px',
		color: '#F0EDE6',
		opacity: 0.8,
		marginTop: '16px',
	},
	pullQuote: {
		...dmSerif,
		fontStyle: 'italic',
		fontWeight: 400,
		fontSize: '52px',
		lineHeight: 1.4,
	},
	dashboardGrid: {
		display: 'grid',
		gridTemplateColumns: '1fr 1fr',
		gridTemplateRows: '1fr 1fr',
		gap: '20px',
		width: '90%',
		height: '70%',
		maxWidth: '1200px',
	},
	card: {
		backgroundColor: '#111111',
		border: '1px solid rgba(255, 255, 255, 0.07)',
		borderRadius: '8px',
		padding: '24px',
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'space-between',
	},
	cardTitle: {
		...syneMono,
		fontSize: '16px',
		color: '#555555',
		textTransform: 'uppercase',
		margin: 0,
	},
	source: {
		...syneMono,
		position: 'absolute',
		bottom: '20px',
		right: '20px',
		fontSize: '12px',
		color: '#333333',
	},
};

const timeToFrame = (time: number, fps: number) => time * fps;

const Scene: React.FC<{
	from: number;
	to: number;
	children: React.ReactNode;
	style?: React.CSSProperties;
}> = ({from, to, children, style}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();

	const opacity = interpolate(
		frame,
		[from, from + 15, to - 15, to],
		[0, 1, 1, 0],
		{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
	);

	if (opacity === 0) return null;

	return (
		<div style={{...styles.scene, opacity, ...style}}>
			{children}
		</div>
	);
};

const CliffChart: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const animationStart = timeToFrame(0.5, fps);

	const progress = interpolate(frame, [animationStart, animationStart + 60], [0, 1], {
		easing: Easing.out(Easing.ease),
		extrapolateRight: 'clamp',
	});

	const path = "M0,150 L100,120 L200,140 L300,100 L400,120 L500,80 L600,100 L700,50 L800,250";
	const pathLength = 1054; // Pre-calculated path length

	const strokeDashoffset = interpolate(progress, [0, 1], [pathLength, 0]);

	return (
		<svg width="800" height="300" viewBox="0 0 800 300" style={{marginTop: '40px'}}>
			<path
				d={path}
				fill="none"
				stroke="#FF4D4D"
				strokeWidth="3"
				strokeDasharray={pathLength}
				strokeDashoffset={strokeDashoffset}
				strokeLinecap="round"
			/>
		</svg>
	);
};

const DashboardCard: React.FC<{title: string; delay: number; children: React.ReactNode}> = ({title, delay, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const animationStart = timeToFrame(11.5, fps) + delay;

	const opacity = interpolate(frame, [animationStart, animationStart + 20], [0, 1], {
		easing: Easing.out(Easing.ease),
		extrapolateRight: 'clamp',
	});
	const transform = `scale(${interpolate(frame, [animationStart, animationStart + 20], [0.95, 1], {
		easing: Easing.out(Easing.ease),
		extrapolateRight: 'clamp',
	})})`;

	return (
		<div style={{...styles.card, opacity, transform}}>
			<h3 style={styles.cardTitle}>{title}</h3>
			{children}
		</div>
	);
};

const MiniLineChart: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const animationStart = timeToFrame(12, fps);
	const progress = interpolate(frame, [animationStart, animationStart + 45], [0, 1], {
		easing: Easing.out(Easing.ease),
		extrapolateRight: 'clamp',
	});
	const path = "M0,80 L20,70 L40,75 L60,60 L80,50 L100,40";
	const pathLength = 118;
	const strokeDashoffset = interpolate(progress, [0, 1], [pathLength, 0]);

	return (
		<svg width="100%" height="100" viewBox="0 0 100 100" style={{overflow: 'visible'}}>
			<path d={path} fill="none" stroke="#4DFF6E" strokeWidth="2" strokeDasharray={pathLength} strokeDashoffset={strokeDashoffset} />
		</svg>
	);
};

const MiniGauge: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const animationStart = timeToFrame(12.5, fps);
	const progress = interpolate(frame, [animationStart, animationStart + 45], [0, 0.75], {
		easing: Easing.out(Easing.ease),
		extrapolateRight: 'clamp',
	});
	const r = 40;
	const circ = 2 * Math.PI * r;
	const strokeDashoffset = circ * (1 - progress * 0.5); // Half circle

	return (
		<svg width="100%" height="100" viewBox="0 0 100 55">
			<path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" strokeLinecap="round" />
			<path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#0033FF" strokeWidth="8" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={strokeDashoffset} />
		</svg>
	);
};

export const GeneratedVideo: React.FC<{audioFile: string; transcriptFile: string}> = ({audioFile}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();

	const timings = {
		scene1: {start: timeToFrame(0, fps), end: timeToFrame(2.76, fps)},
		scene2: {start: timeToFrame(2.76, fps), end: timeToFrame(10.96, fps)},
		scene3: {start: timeToFrame(10.96, fps), end: timeToFrame(18.84, fps)},
		scene4a: {start: timeToFrame(18.84, fps), end: timeToFrame(21.22, fps)},
		scene4b: {start: timeToFrame(21.22, fps), end: timeToFrame(24.41, fps)},
		scene5: {start: timeToFrame(24.41, fps), end: durationInFrames + fps},
	};

	const text1Opacity = interpolate(frame, [timeToFrame(0, fps), timeToFrame(0.5, fps)], [0, 1], {extrapolateRight: 'clamp'});
	const text1Y = interpolate(frame, [timeToFrame(0, fps), timeToFrame(0.5, fps)], [20, 0], {easing: Easing.out(Easing.ease), extrapolateRight: 'clamp'});

	const staggeredWords = ["FASTER", "SMARTER", "CONTROL"];
	const wordAnimStart = timeToFrame(4.5, fps);

	return (
		<div style={styles.container}>
			<style>
				{`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=Syne+Mono&family=DM+Serif+Display:ital@1&display=swap');
        `}
			</style>

			{/* Scene 1: Gambling */}
			<Scene from={timings.scene1.start} to={timings.scene1.end}>
				<div style={{opacity: text1Opacity, transform: `translateY(${text1Y}px)`}}>
					<h1 style={styles.headline}>Trading crypto shouldn't feel like gambling.</h1>
				</div>
				<CliffChart />
			</Scene>

			{/* Scene 2: Intro */}
			<Scene from={timings.scene2.start} to={timings.scene2.end}>
				<p style={{...styles.subHeadline, ...syneMono, fontSize: '20px'}}>MEET</p>
				<h1 style={styles.productName}>PRODUCT NAME</h1>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '40px'}}>
					{staggeredWords.map((word, i) => {
						const wordOpacity = interpolate(frame, [wordAnimStart + i * 15, wordAnimStart + i * 15 + 20], [0, 1], {extrapolateRight: 'clamp'});
						const wordY = interpolate(frame, [wordAnimStart + i * 15, wordAnimStart + i * 15 + 20], [20, 0], {easing: Easing.out(Easing.ease), extrapolateRight: 'clamp'});
						return (
							<div key={word} style={{opacity: wordOpacity, transform: `translateY(${wordY}px)`}}>
								<p style={{...styles.headline, fontSize: '48px', color: '#555555'}}>{word}</p>
							</div>
						);
					})}
				</div>
			</Scene>

			{/* Scene 3: Dashboard */}
			<Scene from={timings.scene3.start} to={timings.scene3.end}>
				<div style={styles.dashboardGrid}>
					<DashboardCard title="LIVE MARKETS" delay={0}>
						<MiniLineChart />
					</DashboardCard>
					<DashboardCard title="AUTOMATE STRATEGIES" delay={10}>
						<svg width="100%" height="100" viewBox="0 0 100 100">
							<path d="M10 20 L 40 20 L 60 40 L 90 40" stroke="#555" strokeWidth={2} fill="none" />
							<path d="M10 80 L 40 80 L 60 60 L 90 60" stroke="#555" strokeWidth={2} fill="none" />
							<circle cx="10" cy="20" r="4" fill="#0033FF" />
							<circle cx="10" cy="80" r="4" fill="#0033FF" />
							<circle cx="90" cy="40" r="4" fill="#4DFF6E" />
							<circle cx="90" cy="60" r="4" fill="#4DFF6E" />
						</svg>
					</DashboardCard>
					<DashboardCard title="MANAGE RISK" delay={20}>
						<MiniGauge />
					</DashboardCard>
					<DashboardCard title="EXECUTE TRADES" delay={30}>
						<div style={{...syneMono, fontSize: '14px', lineHeight: 1.8}}>
							<div><span style={{color: '#4DFF6E'}}>BUY</span> BTC/USD @ 68123.45</div>
							<div><span style={{color: '#FF4D4D'}}>SELL</span> ETH/USD @ 3654.21</div>
							<div><span style={{color: '#4DFF6E'}}>BUY</span> SOL/USD @ 168.99</div>
						</div>
					</DashboardCard>
				</div>
				<p style={styles.source}>SOURCE: REAL-TIME EXCHANGE DATA</p>
			</Scene>

			{/* Scene 4a: No Clutter */}
			<Scene from={timings.scene4a.start} to={timings.scene4a.end}>
				<h1 style={styles.headline}>No clutter, no guesswork.</h1>
			</Scene>

			{/* Scene 4b: Powerful Tools */}
			<Scene from={timings.scene4b.start} to={timings.scene4b.end}>
				<h2 style={styles.pullQuote}>
					Just <span style={{color: '#E3120B'}}>powerful tools</span> built for serious traders.
				</h2>
			</Scene>

			{/* Scene 5: Lockup */}
			<Scene from={timings.scene5.start} to={timings.scene5.end}>
				<h1 style={styles.productName}>PRODUCT NAME</h1>
				<p style={styles.tagline}>Where speed meets strategy in crypto trading.</p>
			</Scene>

			<Audio src={staticFile(audioFile)} />
		</div>
	);
};