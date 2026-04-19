"use client";

import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";

import { SparklineChart } from "@/components/charts/SparklineChart";
import { BarChart } from "@/components/charts/BarChart";
import { EditorialNews } from "@/components/typography/EditorialNews";
import { KineticTypography } from "@/components/typography/KineticTypography";
import { QuotePull } from "@/components/typography/QuotePull";
import { BentoGrid } from "@/components/layouts/BentoGrid";
import { TimelineSequence } from "@/components/diagrams/TimelineSequence";
import { CounterNumber } from "@/components/stats/CounterNumber";
import { DataCard } from "@/components/stats/DataCard";

const BRAND_COLORS = {
  background: "#080808",
  surface: "#0e0e0e",
  accentRed: "#E3120B",
  accentBlue: "#0033FF",
  accentGreen: "#4DFF6E",
  textPrimary: "#F0EDE6",
};

const Scene: React.FC<{
  start: number;
  duration: number;
  title?: string;
  children: React.ReactNode;
}> = ({ start, duration, title, children }) => {
  return (
    <Sequence from={start * 30} durationInFrames={duration * 30}>
      <AbsoluteFill
        style={{
          backgroundColor: BRAND_COLORS.background,
          position: "relative",
        }}
      >
        {title && (
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              color: "#555",
              fontSize: 12,
              fontFamily: "monospace",
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {title}
          </div>
        )}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

const TestHarnessContent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_COLORS.background }}>
      <Scene start={0} duration={5} title="SparklineChart">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase" }}>
            chart_sparkline
          </div>
          <SparklineChart
            data={[12, 19, 15, 25, 22, 30, 28, 35, 32, 40, 38, 45]}
            color="#00aaff"
            width={400}
            height={100}
            strokeWidth={3}
            showDot={true}
            gradientFill={true}
            startFrame={0}
          />
          <SparklineChart
            data={[40, 38, 42, 35, 30, 32, 28, 25, 22, 20]}
            color="#E3120B"
            width={300}
            height={60}
            startFrame={30}
          />
        </div>
      </Scene>

      <Scene start={6} duration={6} title="BarChart">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase" }}>
            chart_bar
          </div>
          <BarChart
            data={[45, 72, 58, 89, 65, 92, 78, 85]}
            labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]}
            colors={["#00aaff", "#00ddaa", "#ffcc00", "#ff6b6b", "#a855f7", "#06b6d4", "#f97316", "#ec4899"]}
            showValues={true}
            barWidth={50}
            animationDelay={8}
            startFrame={180}
          />
        </div>
      </Scene>

      <Scene start={13} duration={6} title="EditorialNews">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          editorial_news
        </div>
        <EditorialNews
          headline="MARKET SURGES"
          subheadline="Tech stocks hit record high amid AI boom"
          byline="Financial Times"
          date="April 12, 2026"
          category="Business"
          accentColor="#E3120B"
          startFrame={390}
        />
      </Scene>

      <Scene start={20} duration={7} title="BentoGrid">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          bento_grid
        </div>
        <BentoGrid
          cells={[
            {
              id: "1",
              size: "2x1" as const,
              content: (
                <div style={{ color: BRAND_COLORS.textPrimary, fontSize: 32, fontWeight: 700 }}>
                  $196B
                </div>
              ),
              animationType: "scale" as const,
              backgroundColor: "#141414",
            },
            {
              id: "2",
              size: "1x1" as const,
              content: (
                <div style={{ color: BRAND_COLORS.accentGreen, fontSize: 24 }}>
                  +27%
                </div>
              ),
              animationType: "bounce" as const,
              backgroundColor: "#141414",
            },
            {
              id: "3",
              size: "1x1" as const,
              content: (
                <div style={{ color: "#00aaff", fontSize: 18 }}>
                  <SparklineChart data={[10, 15, 12, 18, 22]} color="#00aaff" width={80} height={30} />
                </div>
              ),
              animationType: "slide-up" as const,
              backgroundColor: "#141414",
            },
            {
              id: "4",
              size: "1x2" as const,
              content: (
                <div style={{ color: BRAND_COLORS.textPrimary, fontSize: 14, textAlign: "center" }}>
                  Global AI Market
                </div>
              ),
              animationType: "fade" as const,
              backgroundColor: "#141414",
            },
          ]}
          columns={3}
          gap={16}
          startFrame={600}
        />
      </Scene>

      <Scene start={28} duration={5} title="KineticTypography">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          kinetic_typography
        </div>
        <KineticTypography
          text="THE FUTURE IS NOW"
          animationType="stagger"
          direction="center"
          fontSize={72}
          highlightWords={["FUTURE", "NOW"]}
          highlightColor="#E3120B"
          startFrame={840}
          color={BRAND_COLORS.textPrimary}
        />
      </Scene>

      <Scene start={34} duration={5} title="CounterNumber">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          counter_number
        </div>
        <CounterNumber
          value={196000000000}
          prefix="$"
          suffix=""
          duration={90}
          easing="spring"
          startFrame={1020}
          fontSize={120}
          color={BRAND_COLORS.textPrimary}
        />
      </Scene>

      <Scene start={40} duration={7} title="TimelineSequence">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          timeline_sequence
        </div>
        <TimelineSequence
          events={[
            { id: "1", date: "Dec 9, 2025", title: "AI Safety Pact", description: "OpenAI, Anthropic, Google announce formal alliance" },
            { id: "2", date: "Feb 2026", title: "Employee Support", description: "Thousands sign letters supporting the pact" },
            { id: "3", date: "Mar 9, 2026", title: "Legal Action", description: "Joint amicus brief filed against DoD" },
            { id: "4", date: "Mar 20, 2026", title: "Treasury Response", description: "Entity List expansion against rivals" },
          ]}
          direction="horizontal"
          nodeColor="#E3120B"
          animationDelay={20}
          startFrame={1200}
          height={250}
        />
      </Scene>

      <Scene start={48} duration={5} title="QuotePull">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          quote_pull
        </div>
        <QuotePull
          quote="Innovation distinguishes between a leader and a follower."
          attribution="Steve Jobs"
          role="Co-founder, Apple"
          accentColor="#E3120B"
          fontSize={42}
          startFrame={1440}
        />
      </Scene>

      <Scene start={54} duration={6} title="DataCard">
        <div style={{ color: "#888", fontSize: 14, fontFamily: "monospace", textTransform: "uppercase", position: "absolute", top: 20, left: 20 }}>
          data_card
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          <DataCard
            value="42.5%"
            label="YoY Growth"
            trend="up"
            trendValue="+12.3%"
            sparklineData={[30, 35, 32, 38, 36, 42, 45, 48, 42]}
            accentColor="#4DFF6E"
            startFrame={1620}
          />
          <DataCard
            value="$2.4M"
            label="Revenue"
            trend="up"
            trendValue="+$340K"
            sparklineData={[100, 110, 105, 120, 115, 130, 125, 140, 145]}
            accentColor="#00aaff"
            startFrame={1680}
          />
          <DataCard
            value="1,247"
            label="Active Users"
            trend="down"
            trendValue="-3.2%"
            sparklineData={[50, 48, 52, 45, 47, 42, 40, 38, 35]}
            accentColor="#ff6b6b"
            startFrame={1740}
          />
        </div>
      </Scene>
    </AbsoluteFill>
  );
};

export const ComponentTestHarness: React.FC = () => {
  return (
    <Composition
      id="ComponentTestHarness"
      component={TestHarnessContent}
      durationInFrames={2100}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};

export default ComponentTestHarness;
