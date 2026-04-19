"use client";
import React from 'react';
import {
  Audio,
  AbsoluteFill,
  Composition,
} from 'remotion';
import {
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
  BRAND_COLORS,
  headlineStyle,
  quoteStyle,
  displayStyle,
  timeToFrame
} from './ScriptVisuals';

const montageImages = [
  'https://images.unsplash.com/photo-1581093806997-12d085b77771?auto=format&fit=crop&w=1200&q=80', // Pentagon
  'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80', // Tech logos
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80', // Code
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80', // Gavel
];

export const IntelligenceNetworkVideo: React.FC<{
  audioFile?: string;
}> = ({audioFile}) => {
  return (
    <AbsoluteFill style={{backgroundColor: BRAND_COLORS.dark.background}}>
      {audioFile && <Audio src={audioFile} />}
      
      {/* INTRO MONTAGE */}
      <Scene start={0} duration={8}>
        <Montage images={montageImages} start={0} duration={8} cutSpeed={6} />
      </Scene>
      
      {/* Opening hook */}
      <Scene start={8} duration={12}>
        <AbsoluteFill style={{display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 30}}>
          <FadeIn start={timeToFrame(8.5, 30)}>
            <p style={{...headlineStyle, fontSize: 60, textAlign: 'center'}}>
              The most powerful companies on Earth have just formed an alliance.
            </p>
          </FadeIn>
          <FadeIn start={timeToFrame(12, 30)}>
            <p style={{...headlineStyle, fontSize: 60, textAlign: 'center'}}>
              Their first target… <span style={{color: BRAND_COLORS.dark.accentRed}}>the United States military.</span>
            </p>
          </FadeIn>
        </AbsoluteFill>
      </Scene>
      
      {/* Dramatic NO */}
      <Scene start={20} duration={6}>
        <AbsoluteFill style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <FadeIn start={timeToFrame(21, 30)} duration={30}>
            <h1 style={{...displayStyle, fontSize: 400, color: BRAND_COLORS.dark.accentRed, textTransform: 'uppercase'}}>
              NO.
            </h1>
          </FadeIn>
        </AbsoluteFill>
      </Scene>
      
      {/* Red line visual */}
      <Scene start={26} duration={8}>
        <AbsoluteFill style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <svg width="100%" height="100%" style={{position: 'absolute'}}>
            <line x1="0" y1="50%" x2="100%" y2="50%" stroke={BRAND_COLORS.dark.accentRed} strokeWidth={10} />
          </svg>
          <FadeIn start={timeToFrame(28, 30)}>
            <p style={{...headlineStyle, fontSize: 50}}>&ldquo;They&rsquo;ve drawn red lines in the sand&hellip;&rdquo;</p>
          </FadeIn>
        </AbsoluteFill>
      </Scene>
      
      {/* What if it's not about ethics? */}
      <Scene start={34} duration={10}>
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 40}}>
          <FadeIn start={timeToFrame(35, 30)}>
            <p style={{...quoteStyle, fontSize: 70, textAlign: 'center'}}>
              What if it&rsquo;s not about ethics?
            </p>
          </FadeIn>
          <FadeIn start={timeToFrame(39, 30)}>
            <p style={{...quoteStyle, fontSize: 90, textAlign: 'center'}}>
              What if it&rsquo;s about <span style={{color: BRAND_COLORS.dark.accentRed}}>control?</span>
            </p>
          </FadeIn>
        </AbsoluteFill>
      </Scene>
      
      {/* TITLE CARD: THE NEW AI GATEKEEPERS */}
      <Scene start={44} duration={6}>
        <TitleCard 
          title="THE NEW AI GATEKEEPERS" 
          start={44} 
          duration={6}
          color={BRAND_COLORS.dark.accentBlue}
        />
      </Scene>
      
      {/* TIMELINE */}
      <Scene start={50} duration={28}>
        <Timeline 
          start={50}
          events={[
            { date: "DEC 9, 2025", text: "OpenAI, Anthropic, and Google DeepMind announce a formal pact on AI safety standards.", start: 52 },
            { date: "LATE FEB, 2026", text: "Thousands of their own employees publicly sign letters supporting the pact.", start: 62 },
            { date: "MAR 9, 2026", text: "A joint amicus brief is filed against the Department of Defense.", start: 70 },
          ]}
        />
      </Scene>
      
      {/* PATTERN INTERRUPT: PRINCIPLES OR PROFIT? */}
      <PatternInterrupt 
        text="PRINCIPLES OR PROFIT?" 
        start={78}
        duration={5}
      />
      
      {/* Antitrust investigation */}
      <Scene start={83} duration={18}>
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 20}}>
          <FadeIn start={timeToFrame(84, 30)}>
            <p style={{...headlineStyle, fontSize: 50, textAlign: 'center'}}>
              While the coalition built an ethical wall...
            </p>
          </FadeIn>
          <FadeIn start={timeToFrame(88, 30)}>
            <p style={{...headlineStyle, fontSize: 50, textAlign: 'center'}}>
              ...other governments were building <span style={{color: BRAND_COLORS.dark.accentRed}}>antitrust cases.</span>
            </p>
          </FadeIn>
          <VisualCallout text="FEB 15th: European Commission launches investigation." start={92} y={70} />
        </AbsoluteFill>
      </Scene>
      
      {/* Safety-washing */}
      <Scene start={101} duration={15}>
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
          <div style={{display: 'flex', gap: 30, marginBottom: 60}}>
            <Logo name="Google" size={80} />
            <Logo name="OpenAI" size={80} />
            <Logo name="Anthropic" size={80} />
          </div>
          <FadeIn start={timeToFrame(108, 30)}>
            <h2 style={{...displayStyle, fontSize: 80, color: BRAND_COLORS.dark.accentRed}}>
              SAFETY-WASHING
            </h2>
          </FadeIn>
          <div style={{position: 'absolute', bottom: 150, opacity: 0.5, ...headlineStyle, fontSize: 30}}>
            STARTUP IN A GARAGE → [DOOR SLAMS SHUT]
          </div>
        </AbsoluteFill>
      </Scene>
      
      {/* Pentagon perspective */}
      <Scene start={116} duration={20}>
        <AbsoluteFill style={{display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>
          <FadeIn start={timeToFrame(117, 30)}>
            <Logo name="Pentagon" size={200} />
          </FadeIn>
          <FadeIn start={timeToFrame(123, 30)}>
            <p style={{...quoteStyle, fontSize: 50, textAlign: 'center', maxWidth: 900, marginTop: 50}}>
              &ldquo;Cutting-edge AI is <span style={{color: BRAND_COLORS.dark.accentBlue}}>absolutely essential</span> for national security.&rdquo;
            </p>
          </FadeIn>
          <VisualCallout text="MAR 20th: Treasury Dept. expands Entity List against rivals." start={130} y={75} />
        </AbsoluteFill>
      </Scene>
      
      {/* SPLIT SCREEN: VERSUS */}
      <Scene start={136} duration={20}>
        <SplitScreen
          start={136}
          duration={20}
          left={
            <>
              <p style={{...headlineStyle, fontSize: 40, marginBottom: 30}}>
                The &ldquo;Conscientious&rdquo; Objectors
              </p>
              <div style={{display: 'flex', gap: 20}}>
                <Logo name="OpenAI" size={100} />
                <Logo name="Google" size={100} />
                <Logo name="Anthropic" size={100} />
              </div>
            </>
          }
          right={
            <>
              <p style={{...headlineStyle, fontSize: 40, marginBottom: 30}}>
                The &ldquo;Patriotic&rdquo; Pragmatists
              </p>
              <div style={{display: 'flex', gap: 20}}>
                <Logo name="Palantir" size={100} />
                <Logo name="Anduril" size={100} />
              </div>
            </>
          }
          vsText="VERSUS"
        />
      </Scene>
      
      {/* IMPLICATIONS BULLET POINTS */}
      <Scene start={156} duration={25}>
        <BulletPoints
          start={156}
          points={[
            { text: "1. Who Decides? Unelected CEOs or Elected Government?" },
            { text: "2. A Fork in AI: Closed Ecosystem vs. Militarized State AI" },
            { text: "3. Fractured Talent Pool: A National Brain Drain" },
          ]}
        />
      </Scene>
      
      {/* Global map / implications */}
      <Scene start={181} duration={15}>
        <AbsoluteFill style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <div style={{position: 'absolute', width: '80%', height: '60%', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, opacity: 0.3}} />
          <FadeIn start={timeToFrame(183, 30)}>
            <p style={{...quoteStyle, fontSize: 70, textAlign: 'center', maxWidth: 1000}}>
              The real question isn&rsquo;t just what these models can do&hellip;
            </p>
          </FadeIn>
          <FadeIn start={timeToFrame(189, 30)}>
            <p style={{...quoteStyle, fontSize: 90, textAlign: 'center', marginTop: 40}}>
              It&rsquo;s about who gets to hold the <span style={{color: BRAND_COLORS.dark.accentRed}}>kill switch.</span>
            </p>
          </FadeIn>
        </AbsoluteFill>
      </Scene>
      
      {/* FINAL SCREEN */}
      <FinalScreen 
        start={196}
        duration={12}
        logo="INTELLIGENCE NETWORK"
        ctaText="SUBSCRIBE"
      />
      
    </AbsoluteFill>
  );
};

// Register composition for Remotion
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition 
        id="intelligence-network-video" 
        component={IntelligenceNetworkVideo} 
        durationInFrames={194 * 30} // 194 seconds at 30fps
        fps={30} 
        width={1920} 
        height={1080} 
      />
    </>
  );
};

export default RemotionRoot;
