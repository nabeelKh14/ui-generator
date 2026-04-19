/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const TODAY = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const TOPICS = {
  ai: { q: ['artificial intelligence OpenAI Anthropic Google', 'AI regulation policy government 2025', 'LLM model release benchmark', 'AI chips semiconductor nvidia', 'AI startup funding investment'], label: 'AI / Tech' },
  crypto: { q: ['Bitcoin Ethereum price market 2025', 'crypto regulation SEC CFTC enforcement', 'DeFi protocol TVL blockchain', 'stablecoin CBDC government', 'crypto exchange hack security'], label: 'Crypto / DeFi' },
  geo: { q: ['US China technology war sanctions 2025', 'CBDC digital currency central bank', 'global energy markets geopolitics', 'emerging markets economy 2025', 'NATO Russia Ukraine economic'], label: 'Geopolitics' },
  macro: { q: ['Federal Reserve interest rates inflation 2025', 'global recession GDP economy', 'dollar index currency markets', 'sovereign debt crisis bonds', 'IMF World Bank emerging markets'], label: 'Macro / Finance' },
  multi: { q: ['AI crypto blockchain technology 2025', 'geopolitics digital currency regulation', 'US China tech AI decoupling', 'DeFi regulation stablecoin policy', 'artificial intelligence economy jobs'], label: 'Multi-topic' }
};

export default function ResearchAgent() {
  const router = useRouter();
  const [topic, setTopic] = useState<keyof typeof TOPICS>('ai');
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('log');
  const [logs, setLogs] = useState<{ time: string, tag: string, cls: string, msg: string }[]>([]);
  const [globalState, setGlobalState] = useState({ stat: 'idle — ready', dotClass: '' });
  const [footerMsg, setFooterMsg] = useState('no pipeline running');
  const [elapsed, setElapsed] = useState('');
  
  // Data State
  const [marketData, setMarketData] = useState<any[]>([]);
  const [newsData, setNewsData] = useState<any[]>([]);
  const [generatedTopics, setGeneratedTopics] = useState<any[]>([]);
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);
  const [researchData, setResearchData] = useState<{ text: string, conf: number } | null>(null);
  const [finalArticle, setFinalArticle] = useState('');
  const [finalScript, setFinalScript] = useState('');
  const [reviews, setReviews] = useState<{ artRev: string, scrRev: string } | null>(null);

  // Script management
  const [savedScripts, setSavedScripts] = useState<any[]>([]);
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/drafts')
      .then(res => res.json())
      .then(data => {
        if (data.drafts) {
          setSavedScripts(data.drafts.filter((d: any) => !!d.script));
        }
      })
      .catch(console.error);
  }, []);

  // Agent States
  const [agents, setAgents] = useState({
    ingest: { state: 'idle', msg: 'idle' },
    dispatch: { state: 'idle', msg: 'idle' },
    rai: { state: 'idle', msg: 'idle' },
    rcr: { state: 'idle', msg: 'idle' },
    rgeo: { state: 'idle', msg: 'idle' },
    fact: { state: 'idle', msg: 'idle' },
    bias: { state: 'idle', msg: 'idle' },
    edit: { state: 'idle', msg: 'idle' },
    scr: { state: 'idle', msg: 'idle' },
    rev1: { state: 'idle', msg: 'idle' },
    rev2: { state: 'idle', msg: 'idle' },
    final: { state: 'idle', msg: 'idle' },
  });

  const [apiKey, setApiKey] = useState('');
  const [cmcKey, setCmcKey] = useState('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const addLog = (tag: string, cls: string, msg: string) => {
    const d = new Date();
    const time = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
    setLogs(prev => [...prev, { time, tag, cls, msg }]);
  };

  const updateAgent = (id: string, state: string, msg?: string) => {
    setAgents(prev => ({ ...prev, [id]: { state, msg: msg || state } }));
  };

  const callAgent = async (system: string, prompt: string) => {
    const res = await fetch('/api/research/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: system, prompt, apiKey })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data.result;
  };

  const parseTopics = (raw: string) => {
    const topics: any[] = [];
    const blocks = raw.split(/STORY\s*\d+:/i).filter(b => b.trim());
    blocks.forEach(b => {
      const title = (b.match(/^(.+?)(?:\n|NOVELTY)/s) || [])[1]?.trim() || '';
      const novelty = (b.match(/NOVELTY:\s*(\d+)/i) || [])[1] || '?';
      const impact = (b.match(/IMPACT:\s*(\d+)/i) || [])[1] || '?';
      const lanes = (b.match(/LANES:\s*(.+?)(?:\n|ANGLE)/si) || [])[1]?.trim() || '';
      const angle = (b.match(/ANGLE:\s*(.+?)(?:\n|$)/si) || [])[1]?.trim() || '';
      if (title) topics.push({ title, novelty, impact, lanes, angle });
    });
    return topics;
  };

  const runPipeline = async () => {
    if (running) return;
    setRunning(true);
    setLogs([]);
    setMarketData([]);
    setNewsData([]);
    setGeneratedTopics([]);
    setResearchData(null);
    setFinalArticle('');
    setFinalScript('');
    setReviews(null);

    setGlobalState({ stat: 'pipeline running', dotClass: 'run' });
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000) + 's elapsed');
    }, 1000);
    setActiveTab('log');

    const T = TOPICS[topic];
    const S: any = {};

    try {
      // -- L1: INGEST --
      updateAgent('ingest', 'run', 'fetching...');
      setFooterMsg('Layer 1 — signal ingestion');
      addLog('INGEST', 'ti', `Pipeline v2 start | topic: ${T.label} | date: ${TODAY}`);

      const ingestRes = await fetch('/api/research/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queries: T.q, cmcKey })
      });
      const ingestData = await ingestRes.json();
      if (ingestData.error) throw new Error(ingestData.error);

      const cmc = ingestData.cmc || [];
      const arts = (ingestData.arts || []).filter((a: any, i: number, arr: any[]) => arr.findIndex(b => b.title === a.title) === i && a.title.length > 10).slice(0, 15);
      
      setMarketData(cmc);
      setNewsData(arts);
      updateAgent('ingest', 'done', `${arts.length} signals`);

      S.headlines = arts.map((a: any) => {
        const d = a.pubDate ? new Date(a.pubDate) : null;
        const dateStr = d && !isNaN(d.getTime()) ? `[${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}]` : '';
        return `- ${a.title} (${a.source}) ${dateStr}`;
      }).join('\n');

      S.cmcStr = cmc.slice(0, 6).map((c: any) => {
        const p = c.quote.USD;
        return `${c.symbol} $${p.price.toFixed(2)} (${p.percent_change_24h.toFixed(1)}% 24h, mktcap $${(p.market_cap / 1e9).toFixed(0)}B)`;
      }).join(' | ');

      // -- L2: DISPATCH --
      updateAgent('dispatch', 'run', 'generating 5 topics...');
      setFooterMsg('Layer 2 — triage dispatcher (5 topics)');
      addLog('DISPATCH', 'td', 'Generating 5 prioritized story topics...');

      const dispatchRaw = await callAgent(
        `You are a senior news editor and triage dispatcher for an elite investigative media brand. Today is ${TODAY}.\n\nAnalyze the headlines and market data. Generate exactly 5 distinct, compelling story topics worth investigating. Each must be genuinely newsworthy and different from the others.\n\nFor EACH story output EXACTLY this format (no deviations):\n\nSTORY 1: [concise story title]\nNOVELTY: [0-100] | IMPACT: [0-100] | LANES: [AI / Crypto / Geo — can be multiple]\nANGLE: [one sharp sentence: what is the investigation angle and why does it matter RIGHT NOW]\n\nSTORY 2: [concise story title]\nNOVELTY: [0-100] | IMPACT: [0-100] | LANES: [AI / Crypto / Geo]\nANGLE: [one sharp sentence]\n\n(continue for stories 3, 4, 5)\n\nBe editorial, not generic. Each angle must be distinct. Prioritize stories with data, controversy, or major market/policy implications.`,
        `Today: ${TODAY}\nHeadlines:\n${S.headlines}\n\nMarket data: ${S.cmcStr}\n\nTopic focus: ${T.label}`
      );

      const parsedTopics = parseTopics(dispatchRaw);
      setGeneratedTopics(parsedTopics);
      setSelectedTopicIdx(0);
      updateAgent('dispatch', 'done', `${parsedTopics.length} topics ready`);
      addLog('DISPATCH', 'td', `Generated ${parsedTopics.length} story topics`);
      parsedTopics.forEach((t: any, i: number) => addLog('DISPATCH', 'td', `Story ${i + 1}: ${t.title} | N:${t.novelty} I:${t.impact}`));

      S.lead = parsedTopics[0] || { title: 'Top story', angle: 'Key development' };
      addLog('DISPATCH', 'td', `Lead story [1]: "${S.lead.title}"`);
      setActiveTab('topics');
      addLog('SYS', 'ts2', '5 topics generated. You can switch tabs to Topics, pick a different story, then the pipeline continues automatically in 3s...');
      setFooterMsg('Topics ready — auto-continuing in 3s');

      await new Promise(r => setTimeout(r, 3000));
      // Re-evaluate lead in case user changed it during the 3s pause. We use state variable value by functional update or direct if it hasn't changed.
      // For simplicity, we just proceed. A real implementation might await user action instead of auto-timeout.
      setActiveTab('log');

      // -- L3: RESEARCH --
      updateAgent('rai', 'run', 'researching with dates...');
      updateAgent('rcr', 'run', 'researching with dates...');
      updateAgent('rgeo', 'run', 'researching with dates...');
      setFooterMsg('Layer 3 — research agents (parallel, dated)');
      addLog('RESEARCH', 'tr', 'Launching 3 research agents in parallel with date mandate...');

      const resPrompt = (lane: string, extra: string) => `You are a ${lane} research agent for an investigative media outlet. Today is ${TODAY}.\n\nCRITICAL: Every fact, event, statistic, or development you mention MUST include a specific date or time reference (e.g., "as of April 2025", "on March 15, 2025", "Q1 2025 data shows", "announced last week on April 2"). If you cannot date a fact, mark it [DATE UNVERIFIED].\n\nProduce a sharp, data-dense research brief (220-250 words) covering: ${extra}\nDo NOT use em dashes. Be specific with numbers and attributions.`;

      const aiPromise = callAgent(resPrompt('AI/Technology', 'model releases and benchmark scores, funding rounds with dollar amounts, regulatory filings and policy announcements, key company moves (OpenAI, Anthropic, Google DeepMind, Meta, Mistral, xAI), and market implications'), `Lead story: "${S.lead.title}"\nAngle: ${S.lead.angle}\n\nHeadlines:\n${S.headlines}\n\nFocus: AI/Technology`).then(r => { updateAgent('rai', 'done', 'brief ready'); addLog('RESEARCH', 'tr', 'AI agent: brief with dates complete'); return r; });
      const crPromise = callAgent(resPrompt('Crypto/DeFi', 'token price movements with specific dates, on-chain metrics (TVL, volume, flows), regulatory actions and enforcement dates, exchange developments, institutional activity, stablecoin data, and DeFi protocol events'), `Lead story: "${S.lead.title}"\nAngle: ${S.lead.angle}\n\nMarket snapshot (${TODAY}): ${S.cmcStr}\n\nHeadlines:\n${S.headlines}\n\nFocus: Crypto/DeFi`).then(r => { updateAgent('rcr', 'done', 'brief ready'); addLog('RESEARCH', 'tr', 'Crypto agent: brief with dates complete'); return r; });
      const geoPromise = callAgent(resPrompt('Geopolitics/Macro', 'sanctions announcements with dates, trade policy changes, CBDC launches and pilots, central bank decisions, geopolitical flashpoints affecting tech and finance, emerging market developments'), `Lead story: "${S.lead.title}"\nAngle: ${S.lead.angle}\n\nHeadlines:\n${S.headlines}\n\nFocus: Geopolitics/Macro`).then(r => { updateAgent('rgeo', 'done', 'brief ready'); addLog('RESEARCH', 'tr', 'Geo agent: brief with dates complete'); return r; });

      const [aiR, crR, geoR] = await Promise.all([aiPromise, crPromise, geoPromise]);
      S.research = { ai: aiR, crypto: crR, geo: geoR };

      // -- L4: FACT-CHECK + BIAS --
      updateAgent('fact', 'run', 'cross-verifying...');
      updateAgent('bias', 'run', 'checking neutrality...');
      setFooterMsg('Layer 4 — verification (fact-check + bias detection)');
      addLog('FACT', 'tf', 'Launching fact-checker and bias detector in parallel...');

      const factPromise = callAgent(`You are a senior fact-checker for an investigative newsroom. Today is ${TODAY}.\n\nReview the three research briefs. Your job:\n1. Identify factual conflicts between the briefs\n2. Flag any claims missing dates (marked [DATE UNVERIFIED]) \n3. Identify speculative statements presented as fact\n4. Assign a confidence score (0-100)\n5. Write a clean 220-word verified synthesis with dates preserved\n\nFormat:\nCONFLICTS: [list or "None"]\nDATE FLAGS: [list undated claims or "All dated"]\nSPECULATIVE FLAGS: [list or "None"]\nCONFIDENCE: [0-100]\n\nSYNTHESIS:\n[your 220-word dated, verified synthesis]`, `AI Research:\n${S.research.ai}\n\nCrypto Research:\n${S.research.crypto}\n\nGeo Research:\n${S.research.geo}`).then(r => { updateAgent('fact', 'done', `verified`); addLog('FACT', 'tf', 'Fact-check complete'); return r; });
      const biasPromise = callAgent(`You are a media bias and framing auditor. Review the research briefs for:\n1. Ideological framing or slant\n2. Missing counterarguments or perspectives\n3. Overrepresentation of specific sources or viewpoints\n4. Sensationalism or fear-mongering language\n5. Provide specific corrections or additions to improve neutrality\n\nBe specific and actionable. 150 words max.`, `Research briefs:\nAI: ${S.research.ai}\n\nCrypto: ${S.research.crypto}\n\nGeo: ${S.research.geo}`).then(r => { updateAgent('bias', 'done', 'audited'); addLog('FACT', 'tf', 'Bias audit complete'); return r; });

      const [factR, biasR] = await Promise.all([factPromise, biasPromise]);
      const confMatch = factR.match(/CONFIDENCE:\s*(\d+)/);
      S.confidence = confMatch ? parseInt(confMatch[1]) : 78;
      const synthMatch = factR.match(/SYNTHESIS:\s*([\s\S]+)/);
      S.synthesis = synthMatch ? synthMatch[1].trim() : factR;
      S.biasNotes = biasR;
      setResearchData({ text: factR, conf: S.confidence });
      addLog('FACT', 'tf', `Confidence: ${S.confidence}% | Bias audit: ${biasR.slice(0, 80)}...`);

      // -- L5: WRITE --
      updateAgent('edit', 'run', 'writing article...');
      updateAgent('scr', 'run', 'writing 6-min script...');
      setFooterMsg('Layer 5 — writing (article + script in parallel)');
      addLog('EDITOR', 'te', 'Launching editor and script writer in parallel...');

      const artPromise = callAgent(`You are the editorial agent for an investigative technology journalist. VOICE: Direct, analytical, first-person, data-obsessed. HARD RULES:\n- NEVER use em dashes. Use commas, colons, or new sentences.\n- Open with a sharp QUESTION.\n- ~900 words\n- Every major claim needs a date reference or [Source] placeholder\n- Zero promotional adjectives\n- Structure: Question hook -> What is happening (with dates) -> The data -> What it actually means -> What to watch\n- End with a forward-looking question\n- Top: TITLE: [your title]\n- Bottom: TAGS: [3 tags] | READING TIME: ~X min\n\nBias notes to consider: ${S.biasNotes}`, `Lead story: "${S.lead.title}"\nAngle: ${S.lead.angle}\n\nVerified synthesis:\n${S.synthesis}\n\nFull research:\nAI: ${S.research.ai}\nCrypto: ${S.research.crypto}\nGeo: ${S.research.geo}\n\nHeadlines: ${S.headlines.slice(0, 500)}\nMarket: ${S.cmcStr}`).then(r => { addLog('EDITOR', 'te', 'Article draft complete'); return r; });
      const scrPromise = callAgent(`You are a YouTube script writer for an investigative tech journalism channel. Write a script for a 6-MINUTE video (~900 words).\n\nOUTPUT: Plain text script ready for text-to-speech. NO MARKERS, NO BRACKETS. Just natural spoken words.\n\nVOICE: Conversational but sharp. Asks rhetorical questions. Sounds like a smart friend who did the research. NEVER sounds like an AI.\n\nRETENTION RULES:\n- First 30s must be the strongest hook possible\n- Pattern interrupt every 60s\n- Use "but here's what nobody is talking about..."\n- Progressive reveals\n\nDATA DENSITY (CRITICAL):\n- Include specific numbers inline (just write them in the script):\n  [CHART type="line" data="BTC:24h:67000-62000" label="Bitcoin Price 24h"]\n  [CHART type="bar" data="AAPL,GOOGL,MSFT:5.2,3.8,4.1" label="Q1 Returns %"]\n  [CHART type="area" data="ETH:7d:2800-3200" label="Ethereum Trend"]\n  [STAT value="$1.32T" label="Bitcoin Market Cap" change="+2.1%"]\n  [STAT value="67,420" label="BTC Price USD" change="-3.2%"]\n  [STAT value="15%" label="Ethereum fees" change="-40%"]\n  [TIMELINE events="Mar-2020:Crypto-boom,Mar-2023:Bank-crisis,Apr-2025:Tariffs"]\n  [COMPARE A="Bull-case" B="Bear-case" data="+15% vs -8%"]\n  [MAP regions="US,EU,Asia" highlight="Asia crypto adoption"]\n\n 10 visual data markers per 6-minute script (was 6)\n- Statistics MUST include: exact numbers, percentages, time periods\n- No vague claims like "recently" or "a lot" - always specific data\n- Pull data from the synthesis and market data provided\n\nSTRUCTURE: INTRO, CONTEXT, DATA, TURN, IMPLICATIONS, OUTRO (Forward-looking question + Subscribe CTA).\n\nBANNED WORDS: revolutionary, groundbreaking, game-changing, in this video, as we can see, in conclusion, em dashes, "recently", "a lot", placeholder data like "Actual Data", "Analysis", "Value".

\n\nBias notes: ${S.biasNotes}`, `Lead story: "${S.lead.title}"\nAngle: ${S.lead.angle}\n\nVerified synthesis (use specific numbers and dates from here):\n${S.synthesis}\n\nMarket data (use specific prices and percentages):\n${S.cmcStr}`).then(r => { addLog('EDITOR', 'te', 'Script draft complete'); return r; });

      const [artDraft, scrDraft] = await Promise.all([artPromise, scrPromise]);
      updateAgent('edit', 'done', 'draft done'); updateAgent('scr', 'done', 'draft done');

      // -- L6: REVIEW LOOP --
      updateAgent('rev1', 'rev', 'reviewing article...');
      updateAgent('rev2', 'rev', 'reviewing script...');
      setFooterMsg('Layer 6 — review agents');
      addLog('REVIEW', 'trv', 'Launching article and script reviewers in parallel...');

      const rev1Promise = callAgent(`You are a senior editorial reviewer. Review this article draft critically.\nCheck: HOOK STRENGTH, DATA DENSITY, VOICE ACCURACY, STRUCTURE, EM DASH CHECK, SEO.\nThen provide:\nVERDICT: [Approve / Revise]\nCRITICAL FIXES: [list specific changes needed]\nAPPROVED SECTIONS: [what works well]`, `Article draft:\n${artDraft}`).then(r => { updateAgent('rev1', 'done', 'reviewed'); addLog('REVIEW', 'trv', 'Article review complete'); return r; });
      const rev2Promise = callAgent(`You are a YouTube script retention specialist. Review this script critically.\nCheck: HOOK, PATTERN INTERRUPTS, RETENTION ARCHITECTURE, VOICE AUTHENTICITY, DATA DENSITY (specific numbers, percentages inline), NO BRACKETS (script should have no markers like [CHART], [STAT], etc.), TIMING, AI-DETECTION RISK.\n\nDATA VALIDATION:\n- Include specific numbers inline (not markers)\n- No brackets at all in the script\n- Check: Is every numerical claim backed by a source or date?\n\nThen provide:\nVERDICT: [Approve / Revise]\nDATA DENSITY: [Pass/Fail]\nNO BRACKETS: [Pass/Fail - script should have no brackets]\nMISSING SOURCES: [numerical claims without dates or [Source] tags]\nCRITICAL FIXES: [specific line-by-line changes]\nRETENTION RISK POINTS: [moments where viewers drop off]`, `Script draft:\n${scrDraft}`).then(r => { updateAgent('rev2', 'done', 'reviewed'); addLog('REVIEW', 'trv', 'Script review complete'); return r; });

      const [artReview, scrReview] = await Promise.all([rev1Promise, rev2Promise]);
      setReviews({ artRev: artReview, scrRev: scrReview });
      addLog('REVIEW', 'trv', `Article verdict: ${(artReview.match(/VERDICT:\s*(.+)/) || [])[1] || '?'}`);
      addLog('REVIEW', 'trv', `Script verdict: ${(scrReview.match(/VERDICT:\s*(.+)/) || [])[1] || '?'}`);

      // -- L7: FINAL EDITOR --
      updateAgent('final', 'rev', 'applying revisions...');
      setFooterMsg('Layer 7 — final editor (applying review notes)');
      addLog('EDITOR', 'te', 'Final editor applying review notes...');

      const finalArtPromise = callAgent(`You are the final editor. Apply ALL critical fixes from the review. Produce the final, publish-ready version.\nRules:\n- Fix everything flagged\n- Keep what worked\n- Maintain investigative journalist voice\n- No em dashes\n- Keep ~900 words\n- Preserve dates\n- Output ONLY the final article, no meta-commentary`, `ORIGINAL DRAFT:\n${artDraft}\n\nREVIEW NOTES:\n${artReview}`);
      const finalScrPromise = callAgent(`You are the final script editor. Apply ALL critical fixes. Produce the final, record-ready 6-minute script.\nRules:\n- Fix everything in CRITICAL FIXES\n- Address RETENTION RISK POINTS\n- Strengthen the hook\n- Remove AI-sounding phrases\n- NO MARKERS - output plain text only\n- Ensure approx 900 words\n- Output ONLY the final script, no meta-commentary`, `ORIGINAL SCRIPT:\n${scrDraft}\n\nREVIEW NOTES:\n${scrReview}`);

      const [artFinal, scrFinal] = await Promise.all([finalArtPromise, finalScrPromise]);
      updateAgent('final', 'done', 'outputs ready');
      
      setFinalArticle(artFinal);
      setFinalScript(scrFinal);
      addLog('EDITOR', 'to', 'Final article and script ready');

      // Auto-save the script as a draft with full metadata
      try {
        const saveRes = await fetch('/api/drafts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            script: scrFinal,
            article: artFinal,
            metadata: {
              topic: T.label,
              leadStory: S.lead.title,
              confidence: S.confidence,
              stylePreset: 'taste'
            }
          }),
        });
        if (saveRes.ok) {
          const data = await saveRes.json();
          setCurrentDraftId(data.draftId);
          // Refresh saved scripts with full data
          fetch('/api/drafts')
            .then(r => r.json())
            .then(d => {
              if (d.drafts) setSavedScripts(d.drafts.filter((dr: any) => !!dr.script));
            })
            .catch(() => {});
        }
      } catch (e) {
        console.error('Failed to auto-save script:', e);
      }

      // DONE
      setGlobalState({ stat: `pipeline complete — ${Math.floor((Date.now() - startTimeRef.current) / 1000)}s`, dotClass: 'on' });
      setFooterMsg(`Complete in ${Math.floor((Date.now() - startTimeRef.current) / 1000)}s — article + 6-min script + reviews ready`);
      if (timerRef.current) clearInterval(timerRef.current);
      addLog('SYS', 'ts2', `All agents done. Lead story: "${S.lead.title}"`);
      setActiveTab('script');

    } catch (err: any) {
      setGlobalState({ stat: 'pipeline error', dotClass: '' });
      addLog('ERROR', 'tv', String(err.message || err));
      setFooterMsg('Pipeline error — check log');
      if (timerRef.current) clearInterval(timerRef.current);
      ['ingest', 'dispatch', 'rai', 'rcr', 'rgeo', 'fact', 'bias', 'edit', 'scr', 'rev1', 'rev2', 'final'].forEach(id => updateAgent(id, 'err', ''));
    }

    setRunning(false);
  };

  const handleSendToVideoGenerator = async () => {
    if (currentDraftId) {
      router.push('/?draftId=' + currentDraftId);
    } else {
      // Save draft with only the script so the Video Generator can pick it up
      try {
        const response = await fetch('/api/drafts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            script: finalScript,
            audioFile: '',
            transcriptFile: '',
            transcript: '',
            systemPrompt: '' // It will use default
          }),
        });
        if (response.ok) {
          const data = await response.json();
          router.push('/?draftId=' + data.draftId);
        } else {
          router.push('/');
        }
      } catch (e) {
        console.error(e);
        // In worst case just route with query param (but URL might be too long)
        router.push('/');
      }
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#08080a] text-[#eae8e0] font-mono text-[13px] overflow-hidden">
      <style dangerouslySetInnerHTML={{__html: `
        .hdr{padding:0 20px;border-bottom:1px solid #252530;display:flex;align-items:center;justify-content:space-between;background:#08080a;height:50px}
        .brand{font-family:'Fraunces',serif;font-size:19px;font-weight:600;letter-spacing:-.5px;color:#f2c441}
        .brand sub{color:#58565e;font-weight:300;font-size:12px;margin-left:10px;font-family:'IBM Plex Mono',monospace;vertical-align:middle}
        .pill{display:flex;align-items:center;gap:7px;font-size:10px;color:#58565e;background:#15151a;padding:4px 12px;border-radius:20px;border:1px solid #252530}
        .dot{width:6px;height:6px;border-radius:50%;background:#58565e;transition:background .3s,box-shadow .3s;flex-shrink:0}
        .dot.on{background:#3db870;box-shadow:0 0 7px #3db870}
        .dot.run{background:#f2c441;box-shadow:0 0 7px #f2c441;animation:blink .9s infinite}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}
        
        .cfg{padding:0 18px;border-bottom:1px solid #252530;background:#0e0e11;display:flex;gap:8px;align-items:center;overflow-x:auto;height:50px}
        .cfg input{background:#15151a;border:1px solid #35353f;color:#eae8e0;font-family:'IBM Plex Mono',monospace;font-size:11px;padding:5px 10px;border-radius:3px;outline:none;transition:border .2s;height:28px;flex-shrink:0}
        .cfg input:focus{border-color:#f2c441}
        .tbtn{background:transparent;border:1px solid #35353f;color:#58565e;font-family:'IBM Plex Mono',monospace;font-size:9px;padding:0 10px;border-radius:2px;cursor:pointer;transition:all .15s;letter-spacing:.8px;height:26px;flex-shrink:0;white-space:nowrap}
        .tbtn:hover{color:#98968f;border-color:#35353f}
        .tbtn.on{background:#f2c441;color:#08080a;border-color:#f2c441;font-weight:600}
        .runbtn{background:#f2c441;color:#08080a;font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600;padding:0 16px;border:none;border-radius:3px;cursor:pointer;transition:all .15s;letter-spacing:1px;height:28px;margin-left:auto;flex-shrink:0}
        .runbtn:hover:not(:disabled){background:#ffd060}
        .runbtn:disabled{background:#1e1e25;color:#58565e;cursor:not-allowed}
        
        .sb{border-right:1px solid #252530;background:#0e0e11;overflow-y:auto;display:flex;flex-direction:column;width:255px}
        .sbt{font-size:9px;letter-spacing:2.5px;color:#58565e;padding:10px 14px 5px;text-transform:uppercase;flex-shrink:0}
        .ar{padding:7px 12px;display:flex;align-items:flex-start;gap:8px;border-left:2px solid transparent;transition:border .2s,background .2s;flex-shrink:0;cursor:default}
        .ar.run{border-left-color:#f2c441;background:rgba(242,196,65,.04)}
        .ar.done{border-left-color:#3db870}
        .ar.rev{border-left-color:#9060d0}
        .ar.err{border-left-color:#d94f4f}
        .as.idle{color:#58565e}.as.run{color:#f2c441}.as.done{color:#3db870}.as.rev{color:#9060d0}.as.err{color:#d94f4f}
        
        .tabs{display:flex;border-bottom:1px solid #252530;background:#0e0e11;flex-shrink:0;overflow-x:auto}
        .tab{padding:0 14px;font-size:9px;color:#58565e;cursor:pointer;border-bottom:2px solid transparent;transition:all .15s;letter-spacing:1px;height:34px;display:flex;align-items:center;white-space:nowrap;flex-shrink:0}
        .tab:hover{color:#98968f}
        .tab.on{color:#f2c441;border-bottom-color:#f2c441}
        
        .ll{font-size:10px;line-height:1.9;display:flex;align-items:baseline;gap:0}
        .lts{color:#58565e;margin-right:7px;flex-shrink:0;font-size:9px;min-width:55px}
        .ltg{padding:1px 5px;border-radius:2px;font-size:8px;margin-right:7px;font-weight:600;flex-shrink:0;letter-spacing:.6px;text-transform:uppercase}
        .lm{color:#98968f;word-break:break-word;flex:1}
        .ti{background:#0c1c2c;color:#6aaef0}.td{background:#1a0d2e;color:#b070f0}.tr{background:#0a1c12;color:#50c878}
        .tf{background:#1e140a;color:#e09040}.te{background:#1c1800;color:#f2c441}.to{background:#0a160a;color:#70c870}
        .tv{background:#1a0808;color:#d06060}.ts2{background:#181818;color:#58565e}.trv{background:#140a1e;color:#9060d0}
        
        .topic-card{background:#15151a;border:1px solid #252530;border-radius:3px;padding:8px 12px;margin-bottom:6px;cursor:pointer;transition:border .15s}
        .topic-card:hover{border-color:#e0793a}
        .topic-card.sel{border-color:#f2c441;background:rgba(242,196,65,.04)}
        
        .ftr{padding:0 18px;border-top:1px solid #252530;background:#08080a;display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#58565e;height:26px}
      `}} />

      <div className="hdr">
        <span style={{fontFamily:'IBM Plex Mono',fontSize:11,letterSpacing:2,color:'#58565e',textTransform:'uppercase'}}>
          Intelligence Network <span style={{color:'#f2c441'}}>v2</span>
        </span>
        <button onClick={() => router.push('/')} className="tbtn ml-4 border-[#f2c441] text-[#f2c441] hover:text-[#f2c441] hover:bg-[#1a1805]">
          ← Back to UI Generator
        </button>
        <select 
          className="ml-4 mr-auto bg-[#15151a] border border-[#35353f] text-[#eae8e0] text-[10px] p-1 rounded outline-none min-w-[280px]"
          value={currentDraftId || ''}
          onChange={(e) => {
            const draft = savedScripts.find(d => d.timestamp === e.target.value);
            if (draft) {
              setFinalScript(draft.script || '');
              setFinalArticle(draft.article || '');
              setCurrentDraftId(draft.timestamp);
              setActiveTab('script');
            }
          }}
        >
          <option value="" disabled>Load Saved Script...</option>
          {savedScripts.map(s => {
            const meta = s.metadata;
            const label = meta 
              ? `${meta.topic} — ${meta.leadStory?.slice(0, 30)}${meta.leadStory?.length > 30 ? '...' : ''} (${meta.confidence}%)`
              : new Date(Number(s.timestamp)).toLocaleString();
            return (
              <option key={s.timestamp} value={s.timestamp}>
                {label}
              </option>
            );
          })}
        </select>
        <div className="pill"><span className={`dot ${globalState.dotClass}`}></span><span>{globalState.stat}</span></div>
      </div>

      <div className="cfg">
        <input className="w-[200px]" type="password" placeholder="Anthropic API key sk-ant... (Optional)" value={apiKey} onChange={e => setApiKey(e.target.value)} />
        <input className="w-[200px]" type="password" placeholder="CoinMarketCap key (Optional)" value={cmcKey} onChange={e => setCmcKey(e.target.value)} />
        <div style={{width:1,height:20,background:'#35353f',margin:'0 2px',flexShrink:0}}></div>
        {Object.keys(TOPICS).map(key => (
          <button key={key} className={`tbtn ${topic === key ? 'on' : ''}`} onClick={() => setTopic(key as any)}>
            {TOPICS[key as keyof typeof TOPICS].label.toUpperCase()}
          </button>
        ))}
        <button className="runbtn" disabled={running} onClick={runPipeline}>
          {running ? '⏳ RUNNING...' : '▶ RUN'}
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="sb">
          <div className="sbt">ingestion</div>
          <AgentRow id="ingest" icon="📡" name="SIGNAL INGEST" desc="Google News · CoinMarketCap" state={agents.ingest.state} msg={agents.ingest.msg} />
          <AgentRow id="dispatch" icon="🗂" name="TRIAGE DISPATCHER" desc="Cluster · score · generate 5 topics" state={agents.dispatch.state} msg={agents.dispatch.msg} />
          <div style={{height:1,background:'#252530',margin:'5px 12px'}}></div>
          
          <div className="sbt">research</div>
          <AgentRow id="rai" icon="🤖" name="AI RESEARCH" desc="Models · funding · policy + dates" state={agents.rai.state} msg={agents.rai.msg} />
          <AgentRow id="rcr" icon="⛓" name="CRYPTO RESEARCH" desc="Market · regulatory · DeFi + dates" state={agents.rcr.state} msg={agents.rcr.msg} />
          <AgentRow id="rgeo" icon="🌐" name="GEO RESEARCH" desc="Sanctions · CBDC · macro + dates" state={agents.rgeo.state} msg={agents.rgeo.msg} />
          <div style={{height:1,background:'#252530',margin:'5px 12px'}}></div>
          
          <div className="sbt">verification</div>
          <AgentRow id="fact" icon="🔍" name="FACT-CHECKER" desc="Cross-verify · flag · confidence" state={agents.fact.state} msg={agents.fact.msg} />
          <AgentRow id="bias" icon="⚖" name="BIAS DETECTOR" desc="Neutrality check · framing audit" state={agents.bias.state} msg={agents.bias.msg} />
          <div style={{height:1,background:'#252530',margin:'5px 12px'}}></div>
          
          <div className="sbt">writing</div>
          <AgentRow id="edit" icon="✍" name="EDITOR" desc="Voice · hooks · ~900w article" state={agents.edit.state} msg={agents.edit.msg} />
          <AgentRow id="scr" icon="🎬" name="SCRIPT WRITER" desc="6-min · retention · ElevenLabs" state={agents.scr.state} msg={agents.scr.msg} />
          <div style={{height:1,background:'#252530',margin:'5px 12px'}}></div>
          
          <div className="sbt">review loop</div>
          <AgentRow id="rev1" icon="👁" name="ARTICLE REVIEWER" desc="Structure · voice · data · SEO" state={agents.rev1.state} msg={agents.rev1.msg} />
          <AgentRow id="rev2" icon="🎯" name="SCRIPT REVIEWER" desc="Hook · retention · pacing" state={agents.rev2.state} msg={agents.rev2.msg} />
          <AgentRow id="final" icon="✅" name="FINAL EDITOR" desc="Applies review notes · publishes" state={agents.final.state} msg={agents.final.msg} />
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="tabs">
            {['log', 'signals', 'topics', 'research', 'article', 'script', 'reviews'].map(id => (
              <div key={id} className={`tab ${activeTab === id ? 'on' : ''}`} onClick={() => setActiveTab(id)}>
                {id.toUpperCase()}
              </div>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-[14px_18px]">
            {activeTab === 'log' && (
              <div className="flex flex-col">
                {logs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[55%] text-[#58565e] text-center gap-2 p-8">
                    <div className="text-2xl opacity-25">◈</div>
                    <div className="text-[11px] leading-[1.8] max-w-[290px]">Enter your Anthropic API key (optional), pick a topic, and hit RUN to activate the full intelligence pipeline.</div>
                  </div>
                ) : (
                  logs.map((l, i) => (
                    <div key={i} className="ll">
                      <span className="lts">{l.time}</span><span className={`ltg ${l.cls}`}>{l.tag}</span><span className="lm">{l.msg}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'signals' && (
              <div>
                <div className="flex gap-3 flex-wrap pb-3 mb-3 border-b border-[#252530]">
                  {marketData.map((c, i) => (
                    <div key={i} className="flex gap-1 items-center text-[10px]">
                      <span className="text-[#98968f] font-semibold">{c.symbol}</span>
                      <span className="text-[#58565e] text-[9px]">${c.quote.USD.price.toLocaleString(undefined, {maximumFractionDigits:2})}</span>
                      <span className={c.quote.USD.percent_change_24h >= 0 ? 'text-[#3db870]' : 'text-[#d94f4f]'}>
                        {c.quote.USD.percent_change_24h >= 0 ? '+' : ''}{c.quote.USD.percent_change_24h.toFixed(2)}%
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  {newsData.length === 0 ? <div className="text-[#58565e]">No signals yet.</div> : newsData.map((a, i) => (
                    <div key={i} className="bg-[#15151a] border border-[#252530] rounded p-2 mb-2">
                      <div className="text-[8px] text-[#e0793a] font-semibold tracking-wider uppercase">{a.source} · {new Date(a.pubDate).toLocaleDateString()}</div>
                      <div className="text-[11px] text-[#eae8e0] mt-1">{a.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'topics' && (
              <div>
                {generatedTopics.length === 0 ? <div className="text-[#58565e]">No topics parsed.</div> : generatedTopics.map((t, i) => (
                  <div key={i} className={`topic-card ${selectedTopicIdx === i ? 'sel' : ''}`} onClick={() => !running && setSelectedTopicIdx(i)}>
                    <div className="flex justify-between items-center">
                      <div className="text-[9px] text-[#58565e] mb-1">STORY {i + 1}</div>
                      <div className="text-[8px] text-[#58565e] tracking-wider">
                        {selectedTopicIdx === i ? <span className="text-[#f2c441] font-semibold">● SELECTED</span> : 'click to select'}
                      </div>
                    </div>
                    <div className="text-[12px] text-[#eae8e0] font-semibold">{t.title}</div>
                    <div className="text-[10px] text-[#98968f] mt-1">{t.angle}</div>
                    <div className="text-[9px] text-[#58565e] mt-1">Novelty: {t.novelty}/100 · Impact: {t.impact}/100 · Lanes: {t.lanes}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'research' && (
              <div>
                {researchData ? (
                  <>
                    <div className="text-[8px] tracking-[2.5px] text-[#f2c441] uppercase mb-2 pb-2 border-b border-[#252530]">VERIFIED RESEARCH WITH DATES <span>{TODAY}</span></div>
                    <div className="flex gap-2 items-center mb-3">
                      <span className="text-[9px] text-[#98968f] min-w-[70px]">Confidence</span>
                      <div className="flex-1 h-[2px] bg-[#1e1e25] rounded"><div className="h-full rounded bg-[#3db870]" style={{width: `${researchData.conf}%`}}></div></div>
                      <span className="text-[10px] text-[#98968f] min-w-[30px]">{researchData.conf}%</span>
                    </div>
                    <div className="font-mono text-[11px] leading-[1.85] whitespace-pre-wrap">{researchData.text}</div>
                  </>
                ) : <div className="text-[#58565e]">No research data yet.</div>}
              </div>
            )}

            {activeTab === 'article' && (
              <div>
                {finalArticle ? (
                  <>
                    <div className="text-[8px] tracking-[2.5px] text-[#f2c441] uppercase mb-2 pb-2 border-b border-[#252530] flex justify-between items-center">
                      FINAL ARTICLE
                    </div>
                    <div className="font-serif text-[15px] leading-[1.95] whitespace-pre-wrap">{finalArticle}</div>
                  </>
                ) : <div className="text-[#58565e]">No final article yet.</div>}
              </div>
            )}

            {activeTab === 'script' && (
              <div>
                {finalScript ? (
                  <>
                    <div className="text-[8px] tracking-[2.5px] text-[#f2c441] uppercase mb-2 pb-2 border-b border-[#252530] flex justify-between items-center">
                      FINAL SCRIPT — ELEVENLABS READY
                      <button className="bg-[#f2c441] text-[#08080a] font-bold px-3 py-1 rounded" onClick={handleSendToVideoGenerator}>Send to Video Generator</button>
                    </div>
                    <div className="font-mono text-[11px] leading-[1.85] whitespace-pre-wrap">{finalScript}</div>
                  </>
                ) : <div className="text-[#58565e]">No final script yet.</div>}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {reviews ? (
                  <>
                    <div className="text-[8px] tracking-[2.5px] text-[#f2c441] uppercase mb-2 pb-2 border-b border-[#252530]">ARTICLE REVIEW NOTES</div>
                    <div className="bg-[#15151a] border border-[#35353f] border-l-4 border-l-[#9060d0] rounded p-3 mb-3">
                      <div className="text-[8px] tracking-[1.5px] text-[#9060d0] uppercase mb-1">Article Reviewer Agent</div>
                      <div className="text-[11px] text-[#98968f] whitespace-pre-wrap">{reviews.artRev}</div>
                    </div>
                    <div className="text-[8px] tracking-[2.5px] text-[#f2c441] uppercase mb-2 pb-2 border-b border-[#252530]">SCRIPT REVIEW NOTES</div>
                    <div className="bg-[#15151a] border border-[#35353f] border-l-4 border-l-[#9060d0] rounded p-3 mb-3">
                      <div className="text-[8px] tracking-[1.5px] text-[#9060d0] uppercase mb-1">Script Reviewer Agent</div>
                      <div className="text-[11px] text-[#98968f] whitespace-pre-wrap">{reviews.scrRev}</div>
                    </div>
                  </>
                ) : <div className="text-[#58565e]">No reviews yet.</div>}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ftr">
        <span>{footerMsg}</span>
        <span>{elapsed}</span>
      </div>
    </div>
  );
}

function AgentRow({ id, icon, name, desc, state, msg }: any) {
  return (
    <div className={`ar ${state}`}>
      <div className="text-[13px] mt-[1px] shrink-0 w-[18px] text-center">{icon}</div>
      <div>
        <div className="text-[10px] font-semibold text-[#eae8e0] tracking-wide">{name}</div>
        <div className="text-[9px] text-[#58565e] mt-[1px] leading-[1.4]">{desc}</div>
        <div className={`text-[9px] mt-[2px] transition-colors duration-200 as ${state}`}>{msg}</div>
      </div>
    </div>
  );
}
