import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface TranscriptWord {
  text?: string;
  start?: number;
  end?: number;
  [key: string]: unknown;
}

async function runSubAnalysisA(script: string, transcript: TranscriptWord[], wordCount: number, estimatedDuration: number) {
  const prompt = `You are a Narrative Analyst. Break down this video script into its structural and emotional components.

Script:
${script}

Transcript timing: ${JSON.stringify(transcript || [])}

Analyze and return JSON with:
{
  "narrativeBeats": [
    {
      "beatIndex": 0,
      "startWord": 0,
      "endWord": 50,
      "narrativeJob": "hook | context | problem | mechanism | evidence | comparison | implication | takeaway | cta",
      "summary": "what this beat says in 1-2 sentences",
      "emotionalTone": "curious | surprised | concerned | excited | contemplative | urgent | neutral | skeptical",
      "emotionalIntensity": 1-10,
      "transitionToNext": "curious → surprised",
      "pacingSignal": "ramp_up | slow_burn | peak | rest | steady"
    }
  ],
  "emotionalArcSummary": {
    "arcShape": "rising | falling | wave | u_shape | flat | mountain",
    "coherenceScore": 1-10,
    "peakIntensity": number,
    "peakBeatIndex": number
  },
  "pacingProfile": {
    "peakZones": [{"start": 0, "end": 30, "label": "hook_intro"}],
    "restZones": [{"start": 120, "end": 150, "label": "mid_rest"}],
    "averagePace": "slow | moderate | fast | varied"
  },
  "tensionMoments": [{"beatIndex": 3, "type": "claim_needs_proof", "text": "the specific claim text"}]
}

Word count: ${wordCount}
Estimated duration: ${estimatedDuration} seconds (~2.5 words/sec)

Return ONLY valid JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: { temperature: 0.2 },
    });

    let jsonStr = response.text || '{}';
    jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    return JSON.parse(jsonStr);
  } catch (e) {
    return {
      narrativeBeats: [],
      emotionalArcSummary: { arcShape: 'flat', coherenceScore: 5, peakIntensity: 5, peakBeatIndex: 0 },
      pacingProfile: { peakZones: [], restZones: [], averagePace: 'moderate' },
      tensionMoments: [],
    };
  }
}

async function runSubAnalysisB(script: string, wordCount: number) {
  const prompt = `You are an Information Architect. Analyze this video script for its information structure, data availability, and visual opportunity.

Script:
${script}

Analyze and return JSON with:
{
  "infoTypeDistribution": {
    "statistic": 35,
    "comparison": 25,
    "process": 15,
    "timeline": 10,
    "geographic": 5,
    "hook": 5,
    "takeaway": 5
  },
  "infoTypeConfidence": {
    "statistic": 0.9,
    "comparison": 0.8,
    "process": 0.7
  },
  "dominantInfoType": "statistic",
  "technicalDepthScore": 1-10,
  "keyConcepts": ["concept1", "concept2", "concept3"],
  "hardClaims": [
    {"claim": "text of the claim", "beatIndex": 2, "confidence": 0.95, "needsVisual": true}
  ],
  "visualOpportunityScore": 1-10,
  "perBeatAnalysis": [
    {
      "beatIndex": 0,
      "infoType": "statistic",
      "visualOpportunity": 1-10,
      "tension": "high | medium | low",
      "dataAvailability": "hard_numbers | estimates | qualitative | none"
    }
  ],
  "silenceOpportunities": [
    {"beatIndex": 5, "reason": "no hard data, visual could land without competing with narration", "suggestedVisualType": "abstract_shape"}
  ]
}

Word count: ${wordCount}

Return ONLY valid JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: { temperature: 0.15 },
    });

    let jsonStr = response.text || '{}';
    jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    return JSON.parse(jsonStr);
  } catch (e) {
    return {
      infoTypeDistribution: {},
      infoTypeConfidence: {},
      dominantInfoType: 'statistic',
      technicalDepthScore: 5,
      keyConcepts: [],
      hardClaims: [],
      visualOpportunityScore: 5,
      perBeatAnalysis: [],
      silenceOpportunities: [],
    };
  }
}

export async function POST(req: Request) {
  try {
    const { script, transcript } = await req.json();

    if (!script) {
      return NextResponse.json({ error: 'Script is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const wordCount = script.split(/\s+/).filter(Boolean).length;
    const estimatedDuration = Math.ceil(wordCount / 2.5);

    const [subA, subB] = await Promise.all([
      runSubAnalysisA(script, transcript, wordCount, estimatedDuration),
      runSubAnalysisB(script, wordCount),
    ]);

    interface NarrativeBeat {
      emotionalIntensity?: number;
      [key: string]: unknown;
    }
    const emotionalAvg = subA.narrativeBeats
      ? subA.narrativeBeats.reduce((sum: number, b: NarrativeBeat) => sum + (b.emotionalIntensity || 5), 0) / Math.max(1, subA.narrativeBeats.length)
      : 5;
    const technicalDepth = subB.technicalDepthScore || 5;
    const visualOpp = subB.visualOpportunityScore || 5;
    const pace = subA.pacingProfile?.averagePace || 'moderate';

    const recommendations = {
      preferredStylePreset: (() => {
        if (emotionalAvg >= 7 && technicalDepth >= 6) return 'dark_premium_data';
        if (emotionalAvg >= 5 && technicalDepth <= 3) return 'warm_editorial';
        if (subA.emotionalArcSummary?.arcShape === 'mountain') return 'dramatic_contrast';
        return 'dark_premium_data';
      })(),
      motionIntensity: Math.min(10, Math.max(1, Math.round(emotionalAvg))),
      visualDensity: Math.min(10, Math.max(1, Math.round(visualOpp))),
      pacingStrategy: pace === 'fast' ? 'spread_peaks' : pace === 'slow' ? 'cluster_peaks' : 'steady',
      animationPersonality: emotionalAvg >= 7 ? 'explosive' : emotionalAvg >= 4 ? 'fluid' : 'restrained',
      backgroundStyle: visualOpp >= 7 ? 'dramatic' : visualOpp >= 4 ? 'ambient' : 'minimal',
    };

    interface BeatData {
      beatIndex: number;
      emotionalTone?: string;
      transitionToNext?: string;
      emotionalIntensity?: number;
      [key: string]: unknown;
    }
    const emotionalArc = (subA.narrativeBeats || []).map((beat: BeatData) => ({
      beat: beat.beatIndex,
      tone: beat.emotionalTone,
      transition: beat.transitionToNext,
      intensity: beat.emotionalIntensity,
    }));

    const perBeatAnalysis = (subB.perBeatAnalysis || subA.narrativeBeats || []).map((beat: BeatData, idx: number) => ({
      beatIndex: beat.beatIndex ?? idx,
      narrativeJob: subA.narrativeBeats?.[idx]?.narrativeJob || 'unknown',
      infoType: beat.infoType || 'abstract',
      emotionalTone: subA.narrativeBeats?.[idx]?.emotionalTone || 'neutral',
      visualOpportunity: beat.visualOpportunity || 5,
      tension: beat.tension || 'medium',
      dataAvailability: beat.dataAvailability || 'qualitative',
    }));

    interface HardClaim {
      claim?: string;
      beatIndex?: number;
      confidence?: number;
      [key: string]: unknown;
    }
    const hardClaims = (subB.hardClaims || []).map((claim: HardClaim) => ({
      claim: claim.claim,
      beat: claim.beatIndex,
      confidence: claim.confidence,
    }));

    return NextResponse.json({
      success: true,
      script,
      analysis: {
        estimatedDuration,
        dominantInfoType: subB.dominantInfoType || 'statistic',
        infoTypeDistribution: subB.infoTypeDistribution || {},
        infoTypeConfidence: subB.infoTypeConfidence || {},
        emotionalArc,
        emotionalArcCoherence: subA.emotionalArcSummary?.coherenceScore || 5,
        pacingProfile: {
          peakZones: subA.pacingProfile?.peakZones || [],
          restZones: subA.pacingProfile?.restZones || [],
          averagePace: subA.pacingProfile?.averagePace || 'moderate',
        },
        complexityScore: Math.round((emotionalAvg + technicalDepth) / 2),
        technicalDepthScore: technicalDepth,
        visualOpportunityScore: visualOpp,
        perBeatAnalysis,
        hardClaims,
        keyConcepts: subB.keyConcepts || [],
        narrativeBeats: subA.narrativeBeats || [],
      },
      recommendations,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}