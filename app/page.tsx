/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, CircleDashed, AlertCircle } from "lucide-react";
import { SceneEditor } from "@/components/scene-editor";
import type {
  EditableCinematicInfographicSpec,
  TranscriptWord,
  SceneSequence,
  EditorState,
} from "@/types/scene-editor";

function computeAvgEnergy(energyCurve?: string[]): number {
  if (!energyCurve || energyCurve.length === 0) return 5;
  const energyMap: Record<string, number> = {
    whisper: 2, calm: 3, steady: 4, building: 5, rising: 6,
    peak: 7, explosive: 8, resolving: 4, descent: 3,
  };
  const total = energyCurve.reduce((sum, e) => sum + (energyMap[e] || 5), 0);
  return Math.round(total / energyCurve.length);
}

export default function Page() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("script");
  const [globalState, setGlobalState] = useState({
    stat: "idle — ready",
    dotClass: "",
  });
  const [footerMsg, setFooterMsg] = useState("ready");

  // Modes from old UI
  const [mode, setMode] = useState<
    "generate" | "existing" | "generate-from-files" | "drafts" | "renders"
  >("generate");

  // Data State
  const [script, setScript] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [duration, setDuration] = useState("30");
  const [assets, setAssets] = useState<any[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<string>("");
  const [drafts, setDrafts] = useState<any[]>([]);
  const [renders, setRenders] = useState<any[]>([]);

  const [systemPrompt, setSystemPrompt] = useState("");
  const [editableTranscript, setEditableTranscript] = useState("");
  const [result, setResult] = useState<{
    audioFile: string;
    transcriptFile: string;
    transcript: any;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  // New features
  const [voice, setVoice] = useState("21m00Tcm4TlvDq8ikWAM"); // Default Rachel
  const [voices, setVoices] = useState<any[]>([]);
  const [stylePreset, setStylePreset] = useState("gay_ishaan");
  const stylePresets = [
    { id: "gay_ishaan", name: "gay ishaan" },
    { id: "bloomberg_terminal", name: "Bloomberg Financial" },
    { id: "apple_keynote", name: "Apple Keynote" },
    { id: "vox_editorial", name: "Vox Editorial" },
    { id: "vox_professional", name: "Vox Professional" },
    { id: "dark_premium_data", name: "Dark Documentary" },
    { id: "figma_modern", name: "Figma Modern" },
    { id: "futuristic_ai", name: "Futuristic AI" },
    { id: "consulting_infographic", name: "Consulting Clean" },
    { id: "startup_launch", name: "Startup Launch" },
  ];

  // Pipeline Agents - Director Layer v2 (10 stages)
  const [agents, setAgents] = useState({
    // PRE-PROCESSING
    transcript: { state: "idle", msg: "idle" },
    // PLANNING
    scriptAnalyzer: { state: "idle", msg: "idle" },
    visualSynthesizer: { state: "idle", msg: "idle" },
    scenePlanner: { state: "idle", msg: "idle" },
    componentMapper: { state: "idle", msg: "idle" },
    // EDITOR
    editor: { state: "idle", msg: "idle" },
    // GENERATION
    composer: { state: "idle", msg: "idle" },
    styleApplier: { state: "idle", msg: "idle" },
    systemPrompt: { state: "idle", msg: "idle" },
    assetGenerator: { state: "idle", msg: "idle" },
    // PREVIEW
    preview: { state: "idle", msg: "idle" },
    // VALIDATION
    gatekeeper: { state: "idle", msg: "idle" },
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const [elapsed, setElapsed] = useState("");
  const [logs, setLogs] = useState<
    { time: string; tag: string; cls: string; msg: string }[]
  >([]);

  // Scene Editor State
  const [editorSpec, setEditorSpec] = useState<EditableCinematicInfographicSpec | null>(null);
  const [editorTranscript, setEditorTranscript] = useState<TranscriptWord[]>([]);

  // Handle Scene Editor Finalization
  const handleEditorFinalize = async (finalizedSpec: EditableCinematicInfographicSpec) => {
    setLoading(true);
    setFooterMsg("Re-rendering with edited scenes...");

    try {
      updateAgent("editor", "done", "scenes finalized");
      updateAgent("composer", "run", "composing video...");
      addLog("EDITOR", "tr", "Finalized scenes, re-rendering video...");

      // Update system prompt
      await fetch("/api/system-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: systemPrompt }),
      });

      // Generate video code using stitch-scenes with Scene Editor's spec
      const stitchRes = await fetch("/api/stitch-scenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spec: {
            scenes: finalizedSpec.scenes.map((scene: any) => ({
              scene_id: scene.scene_id,
              start_time: scene.start_time,
              duration: scene.duration,
              blocks: scene.blocks,
              color_overrides: scene.color_overrides,
            })),
          },
          audioFile: result?.audioFile,
          stylePreset,
        }),
      });

      if (!stitchRes.ok) {
        // Fallback to old generate-video-code if stitch fails
        const codeRes = await fetch("/api/generate-video-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            script,
            transcript: JSON.stringify(editorTranscript.map(w => ({
              start: w.start,
              end: w.end,
              word: w.text,
            })), null, 2),
            audioFile: result?.audioFile,
            scenes: finalizedSpec.scenes,
            stylePreset,
          }),
        });
        if (!codeRes.ok) throw new Error("Failed to generate video code");
        const codeData = await codeRes.json();
        updateAgent("composer", "done", "video composed (fallback)");
        addLog("COMPOSER", "to", "Video code generated (fallback mode).");
        setLoading(false);
        router.push(`/preview?audio=${encodeURIComponent(result?.audioFile || "")}`);
        return;
      }

      const stitchData = await stitchRes.json();

      updateAgent("composer", "done", "video composed");
      addLog("COMPOSER", "to", `Video code generated with ${finalizedSpec.scenes.length} scenes via stitch API.`);

      router.push(`/preview?audio=${encodeURIComponent(result?.audioFile || "")}`);

    } catch (error) {
      console.error("Editor finalize error:", error);
      updateAgent("composer", "err", "error");
      setFooterMsg("Error during re-render");
      addLog("ERROR", "err", `Re-render failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      router.push(`/preview?audio=${encodeURIComponent(result?.audioFile || "")}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/system-prompt")
      .then((res) => res.json())
      .then((data) => {
        if (data.content !== undefined) setSystemPrompt(data.content);
      })
      .catch(console.error);

    // Fetch voices
    fetch("/api/voices")
      .then((res) => (res.ok ? res.json() : { voices: [] }))
      .then((data) => {
        if (data.voices) setVoices(data.voices);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (mode === "existing") {
      fetch("/api/assets")
        .then((res) => res.json())
        .then((data) => {
          if (data.assets) setAssets(data.assets);
        })
        .catch(console.error);
    }
    if (mode === "drafts") {
      fetch("/api/drafts")
        .then((res) => res.json())
        .then((data) => {
          if (data.drafts) setDrafts(data.drafts);
        })
        .catch(console.error);
    }
    if (mode === "renders") {
      fetch("/api/renders")
        .then((res) => res.json())
        .then((data) => {
          if (data.renders) setRenders(data.renders);
        })
        .catch(console.error);
    }
  }, [mode]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const draftId = searchParams.get("draftId");
    if (draftId) {
      fetch("/api/drafts")
        .then((res) => res.json())
        .then((data) => {
          if (data.drafts) {
            const draft = data.drafts.find((d: any) => d.timestamp === draftId);
            if (draft) {
              handleLoadDraft(draft);
              setMode("generate");
            }
          }
        })
        .catch(console.error);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const addLog = (tag: string, cls: string, msg: string) => {
    const d = new Date();
    const time = [d.getHours(), d.getMinutes(), d.getSeconds()]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    setLogs((prev) => [...prev, { time, tag, cls, msg }]);
  };

  const updateAgent = (id: string, state: string, msg?: string) => {
    setAgents((prev) => ({ ...prev, [id]: { state, msg: msg || state } }));
  };

  const handleSelectAsset = (timestamp: string) => {
    setSelectedAsset(timestamp);
    const asset = assets.find((a) => a.timestamp === timestamp);
    if (asset) {
      // Check if asset is transcript-paired (hasExistingCode) vs standalone audio
      if (asset.hasTranscript) {
        // Navigate directly to preview - code already exists in GeneratedVideo.tsx
        router.push(`/preview?audio=${encodeURIComponent(asset.audioFile)}&transcript=${encodeURIComponent(asset.transcriptFile)}`);
        return;
      }
      // For standalone audio files, set result and let user generate code later
      setResult({
        audioFile: asset.audioFile,
        transcriptFile: asset.transcriptFile,
        transcript: asset.transcript,
      });
      setEditableTranscript(
        asset.transcript ? JSON.stringify(asset.transcript, null, 2) : "",
      );
    } else {
      setResult(null);
      setEditableTranscript("");
    }
  };

  const handleLoadDraft = (draft: any) => {
    let parsedTranscript = draft.transcript;
    try {
      if (typeof draft.transcript === "string") {
        parsedTranscript = JSON.parse(draft.transcript);
      }
    } catch (e) {}
    setResult({
      audioFile: draft.audioFile,
      transcriptFile: draft.transcriptFile,
      transcript: parsedTranscript,
    });
    setEditableTranscript(
      typeof draft.transcript === "string"
        ? draft.transcript
        : draft.transcript
          ? JSON.stringify(draft.transcript, null, 2)
          : "",
    );
    setSystemPrompt(draft.systemPrompt || systemPrompt);
    setScript(draft.script || script);
  };

  const handleGenerateScriptFromFiles = async () => {
    if (files.length === 0 || !duration) return;
    setIsGeneratingScript(true);
    addLog("SYS", "ts2", "Generating script from files...");
    try {
      const formData = new FormData();
      formData.append("duration", duration);
      files.forEach((file) => formData.append("files", file));
      const response = await fetch("/api/generate-script", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setScript(data.script);
      setMode("generate");
      addLog("SYS", "to", "Script generated successfully.");
    } catch (err: any) {
      addLog("ERR", "tv", err.message);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const runDirectorPipeline = async () => {
    if (!script.trim()) return;
    setLoading(true);
    setLogs([]);
    setResult(null);
    setEditableTranscript("");

    setGlobalState({ stat: "pipeline running", dotClass: "run" });
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(
        Math.floor((Date.now() - startTimeRef.current) / 1000) + "s elapsed",
      );
    }, 1000);
    setActiveTab("log");

    try {
      // ========== PRE-PROCESSING ==========
      
      // Stage 1: Audio Agent
      updateAgent("transcript", "run", "generating audio...");
      setFooterMsg("Stage 1/10 — Audio Generator");
      addLog("🎙", "ta", "Generating voiceover with ElevenLabs...");
      
      const audioRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, voiceId: voice }),
      });
      const audioData = await audioRes.json();
      if (!audioRes.ok) throw new Error(audioData.error);

      setResult(audioData);
      setEditableTranscript(JSON.stringify(audioData.transcript, null, 2));
      updateAgent("transcript", "done", audioData.audioFile);
      addLog("🎙", "ta", `Audio: ${audioData.audioFile} | ${audioData.transcript?.length || 0} words timed`);

      // ========== PLANNING ==========
      
      // Stage 2: Script Analyzer
      updateAgent("scriptAnalyzer", "run", "analyzing content...");
      setFooterMsg("Stage 2/10 — Script Analyzer");
      addLog("🔍", "ta", "Analyzing script content...");
      
      const analyzerRes = await fetch("/api/video-agents/script-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, transcript: audioData.transcript }),
      });
      const analyzerData = await analyzerRes.json();
      const recommendations = analyzerData.recommendations || {};
      updateAgent("scriptAnalyzer", "done", `complexity: ${analyzerData.analysis?.complexityScore || '?'}`);
      addLog("🔍", "ta", `Content analysis complete | motion: ${recommendations.motionIntensity || '?'} | density: ${recommendations.visualDensity || '?'}`);

      // Stage 3: Visual Synthesizer
      updateAgent("visualSynthesizer", "run", "synthesizing visuals...");
      setFooterMsg("Stage 3/10 — Visual Synthesizer");
      addLog("🎨", "ta", "Synthesizing visual entities...");
      
      const synthesizerRes = await fetch("/api/video-agents/visual-synthesizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, analysis: analyzerData.analysis, recommendations }),
      });
      const synthesizerData = await synthesizerRes.json();
      updateAgent("visualSynthesizer", "done", `${synthesizerData.visualEntities?.length || 0} entities (${synthesizerData.summary?.synthesizedCount || 0} synthesized)`);
      addLog("🎨", "ta", `${synthesizerData.visualEntities?.length || 0} visual entities`);

      // Stage 4: Cinematic Planner
      updateAgent("scenePlanner", "run", "generating production spec...");
      setFooterMsg("Stage 4/10 — Scene Planner");
      addLog("🎬", "tp", "Generating cinematic production spec...");
      
      const sceneRes = await fetch("/api/plan-scenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          transcript: audioData.transcript,
          stylePreset,
          visualEntities: synthesizerData.visualEntities,
          recommendations,
        }),
      });
      const sceneData = await sceneRes.json();
      if (!sceneRes.ok) throw new Error(sceneData.error);
      updateAgent("scenePlanner", "done", `${sceneData.plan?.scenes?.length || 0} scenes`);
      addLog("🎬", "tp", `Spec: ${sceneData.plan?.scenes?.length || 0} scenes`);

      // Stage 5: Component Mapper
      updateAgent("componentMapper", "run", "mapping components...");
      setFooterMsg("Stage 5/10 — Component Mapper");
      addLog("🧩", "tp", "Mapping information to components...");
      
      const entitySceneMap = synthesizerData.visualEntities?.map((entity: any) => {
        const duration = sceneData.plan?.metadata?.duration_target || 180;
        const sceneCount = sceneData.plan?.scenes?.length || 1;
        const entityBeat = entity.targetBeats?.[0] || 0;
        const timeRatio = entityBeat / sceneCount;
        const matchingScene = sceneData.plan?.scenes?.find((scene: any) => {
          const sceneStartRatio = (scene.start_time || 0) / duration;
          const sceneEndRatio = (scene.end_time || scene.start_time + 5) / duration;
          return timeRatio >= sceneStartRatio && timeRatio < sceneEndRatio;
        }) || sceneData.plan?.scenes?.[0];

        const matchingSequence = sceneData.plan?.sequences?.find(
          (seq: any) => seq.sequence_id === matchingScene?.sequence_id
        );

        return {
          entityId: entity.id,
          sceneId: matchingScene?.scene_id || 'unknown',
          sceneNarrativeJob: matchingScene?.narrative_job || 'unknown',
          sceneEnergy: matchingScene?.shots?.[0]?.energy || 5,
          sceneDuration: (matchingScene?.end_time || 5) - (matchingScene?.start_time || 0),
          shotType: matchingScene?.shots?.[0]?.shot_type || 'hero_frame',
          sequenceId: matchingScene?.sequence_id || 'unknown',
          sequenceNarrativeRole: matchingSequence?.narrative_role || 'unknown',
          allShots: matchingScene?.shots || [],
          beats: matchingSequence?.beats || [],
          energyCurve: matchingSequence?.energy_curve || [],
          emotionalJob: matchingScene?.emotional_job || '',
          keyReveal: matchingScene?.key_reveal || '',
        };
      }) || [];
      
      const mapperRes = await fetch("/api/video-agents/component-mapper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visualEntities: synthesizerData.visualEntities,
          analysis: analyzerData.analysis,
          stylePreset,
          recommendations,
          entitySceneContext: entitySceneMap,
          styleGuardrails: sceneData.plan?.style_guardrails,
          informationBeats: sceneData.plan?.scenes?.flatMap((s: any) =>
            (s.information_beats || []).map((beat: any, i: number) => ({
              ...beat,
              sceneId: s.scene_id,
              sceneNarrativeJob: s.narrative_job,
            }))
          ) || [],
        }),
      });
      const mapperData = await mapperRes.json();
      updateAgent("componentMapper", "done", `${mapperData.componentMapping?.length || 0} mappings`);
      addLog("🧩", "tp", `${mapperData.componentMapping?.length || 0} component mappings`);

      // ========== STYLE APPLICATION (before Editor pause) ==========
      
      // Stage 6: Style Applier - runs BEFORE Scene Editor so user sees styled preview
      updateAgent("styleApplier", "run", "applying style...");
      setFooterMsg("Stage 6/10 — Style Applier");
      addLog("🎭", "ts", `Applying ${stylePreset} design system...`);
      
      const styleRes = await fetch("/api/video-agents/style-applier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestedPreset: stylePreset, recommendations }),
      });
      const styleData = await styleRes.json();
      updateAgent("styleApplier", "done", stylePreset);
      addLog("🎭", "ts", `Preset: ${stylePreset}`);

      // ========== SCENE EDITOR PAUSE ==========
      
      // Capture scene data for the Scene Editor (mid-pipeline pause)
      if (sceneData.plan) {
        const plan = sceneData.plan;
        const transcriptWords: TranscriptWord[] = (audioData.transcript || []).map((word: { start?: number; end?: number; text?: string }) => ({
          start: word.start || 0,
          end: word.end || 0,
          text: word.text || "",
        }));

        // Embed design tokens into the spec so Scene Editor shows styled preview
        const designTokens = styleData.designTokens || {};
        
        const editableSpec: EditableCinematicInfographicSpec = {
          ...plan,
          style_tokens: designTokens,
          sequences: (plan.sequences || []).map((seq: any) => {
            const seqScenes = (plan.scenes || []).filter((s: any) => s.sequence_id === seq.sequence_id);
            return {
              sequence_id: seq.sequence_id,
              name: seq.title,
              narrative_role: seq.narrative_role,
              energy_level: computeAvgEnergy(seq.energy_curve) || seq.beats?.length || 5,
              scene_ids: seqScenes.map((s: any) => s.scene_id),
              start_time: seq.start_time,
              end_time: seq.end_time,
              energy_curve: seq.energy_curve,
              beats: seq.beats,
              transition_logic_in: seq.transition_logic_in,
              transition_logic_out: seq.transition_logic_out,
            };
          }),
          editor_state: {
            selected_scene_id: null,
            expanded_scene_id: null,
            sidebar_open: false,
            active_tab: "script",
          } as EditorState,
          version: "1.0.0",
          scenes: (plan.scenes || []).map((scene: any) => ({
            ...scene,
            // Apply style tokens to each scene for preview
            style_overrides: {
              background: designTokens.colors?.background || "#08080a",
              primary: designTokens.colors?.primary || "#eae8e0",
              secondary: designTokens.colors?.secondary || "#58565e",
              accent: designTokens.colors?.accent || "#f2c441",
              accent2: designTokens.colors?.accent2 || "#3db870",
              accent3: designTokens.colors?.accent3 || "#9060d0",
              typography_heading: designTokens.typography?.heading || "Inter",
              typography_body: designTokens.typography?.body || "Inter",
              motion_style: designTokens.motion?.style || "fluid",
              motion_easing: designTokens.motion?.easing || "ease-out",
              chart_style: designTokens.chart?.style || "default",
              shape_radius: designTokens.shape?.borderRadius || 8,
              ui_treatment: designTokens.ui?.treatment || "default",
              emphasis_style: designTokens.emphasis || "color_highlight",
              caption_style: designTokens.caption || "minimal_bottom",
            },
            visual_prompt: scene.visual_summary || "",
            audio_prompt: scene.narration_text || "",
            ai_suggestions: [],
            user_modifications: [],
            is_modified: false,
            original_hash: `hash-${Date.now()}-${scene.scene_id}`,
          })),
        };

        setEditorSpec(editableSpec);
        setEditorTranscript(transcriptWords);
        addLog("SYS", "ts2", "Review styled spec in Scene Editor, then click Continue to generate code...");
        setGlobalState({ stat: "paused — review spec", dotClass: "on" });
        setFooterMsg("Styled spec ready — review and continue");
        setLoading(false);
        setActiveTab("editor");
        return;
      }

      // ========== GENERATION (after Editor finalize) ==========
      
      // Stage 7: Asset Generator
      updateAgent("assetGenerator", "run", "identifying assets...");
      setFooterMsg("Stage 7/10 — Asset Generator");
      addLog("📦", "tg", "Identifying required components...");
      
      const assetsRes = await fetch("/api/generate-assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenes: sceneData.scenes,
          recommendations,
          creative_direction: sceneData.plan?.creative_direction,
          metadata: sceneData.plan?.metadata,
        }),
      });
      const assetsData = await assetsRes.json();
      if (!assetsRes.ok) throw new Error(assetsData.error);
      updateAgent("assetGenerator", "done", `${assetsData.assets?.components?.length || 0} components`);
      addLog("📦", "tg", `${assetsData.assets?.components?.length || 0} components`);

      // Stage 8: System Prompt Builder
      updateAgent("systemPrompt", "run", "building system prompt...");
      setFooterMsg("Stage 8/10 — System Prompt");
      addLog("🛠", "ts", "Building system prompt...");

      await fetch("/api/system-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: systemPrompt }),
      });
      updateAgent("systemPrompt", "done", "prompt built");
      addLog("🛠", "ts", "System prompt built");

      // Stage 9: Code Generator (now receives full styled spec)
      updateAgent("composer", "run", "generating Remotion code...");
      setFooterMsg("Stage 9/10 — Code Generator");
      addLog("⚡", "tg", "Generating Remotion code...");

// Pass styled spec with full pipeline context - design system as brand foundation
      const codeRes = await fetch("/api/generate-video-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          transcript: JSON.stringify(audioData.transcript, null, 2),
          audioFile: audioData.audioFile,
          transcriptFile: audioData.transcriptFile,
          systemPrompt,
          stylePreset,
          recommendations,
          // Full pipeline context for intelligent design system application
          styledSpec: {
            scenes: sceneData.plan?.scenes,
            sequences: sceneData.plan?.sequences,
            style_tokens: styleData.designTokens,
            metadata: sceneData.plan?.metadata,
            creative_direction: sceneData.plan?.creative_direction,
            style_guardrails: sceneData.plan?.style_guardrails,
            quality_review: sceneData.plan?.quality_review,
          },
        }),
      });
      if (!codeRes.ok) throw new Error("Failed to generate video code");

      updateAgent("composer", "done", "code generated");
      addLog("⚡", "tg", "Remotion code generated");

      // ========== VALIDATION ==========
      
      // Stage 7: Quality Gatekeeper
      updateAgent("gatekeeper", "run", "running quality gates...");
      setFooterMsg("Stage 10/10 — Quality Gatekeeper");
      addLog("✅", "tq", "Running quality gates...");
      
      const qaRes = await fetch("/api/qa-refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          videoCode: "generated",
          qualityReview: sceneData.plan?.quality_review,
          styleGuardrails: sceneData.plan?.style_guardrails,
        }),
      });
      const qaData = await qaRes.json();
      updateAgent("gatekeeper", "done", qaData.qaResult?.status || "passed");
      addLog("✅", "tq", `Quality: ${qaData.qaResult?.status || "passed"}`);

      setGlobalState({
        stat: `pipeline complete — ${Math.floor((Date.now() - startTimeRef.current) / 1000)}s`,
        dotClass: "on",
      });
      setFooterMsg(
        `Complete in ${Math.floor((Date.now() - startTimeRef.current) / 1000)}s`,
      );
      if (timerRef.current) clearInterval(timerRef.current);

      setActiveTab("preview");
      addLog("SYS", "ts2", "Pipeline finished. Navigating to preview...");
      if (!audioData.audioFile || !audioData.transcriptFile) {
        addLog("ERROR", "tv", "Missing audioFile or transcriptFile in response");
        setFooterMsg("Error: Missing files in pipeline response");
        return;
      }
      setTimeout(() => {
        router.push(
          `/preview?audio=${encodeURIComponent(audioData.audioFile)}&transcript=${encodeURIComponent(audioData.transcriptFile)}`,
        );
      }, 2000);
    } catch (err: any) {
      setGlobalState({ stat: "pipeline error", dotClass: "" });
      addLog("ERROR", "tv", String(err.message || err));
      setFooterMsg("Pipeline error — check log");
      if (timerRef.current) clearInterval(timerRef.current);
      // Mark any running agents as failed
      Object.keys(agents).forEach((id) => {
        if (agents[id as keyof typeof agents].state === "run")
          updateAgent(id, "err", "failed");
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    if (!result) return;
    setLoading(true);
    try {
      updateAgent("preview", "run", "preparing preview...");
      await fetch("/api/update-transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: result.transcriptFile,
          content: editableTranscript,
        }),
      });

      const codeRes = await fetch("/api/generate-video-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          transcript: editableTranscript,
          audioFile: result.audioFile,
          transcriptFile: result.transcriptFile,
          systemPrompt,
          stylePreset,
        }),
      });
      if (!codeRes.ok) throw new Error("Failed to update video code");
      if (!result.audioFile || !result.transcriptFile) {
        throw new Error("Missing audioFile or transcriptFile in result");
      }
      router.push(
        `/preview?audio=${encodeURIComponent(result.audioFile)}&transcript=${encodeURIComponent(result.transcriptFile)}`,
      );
      updateAgent("preview", "done", "preview ready");
    } catch (e: any) {
      addLog("ERR", "tv", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#08080a] text-[#eae8e0] font-mono text-[13px] overflow-hidden">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .hdr{padding:0 20px;border-bottom:1px solid #252530;display:flex;align-items:center;justify-content:space-between;background:#08080a;height:50px}
        .pill{display:flex;align-items:center;gap:7px;font-size:10px;color:#58565e;background:#15151a;padding:4px 12px;border-radius:20px;border:1px solid #252530}
        .dot{width:6px;height:6px;border-radius:50%;background:#58565e;transition:background .3s,box-shadow .3s;flex-shrink:0}
        .dot.on{background:#3db870;box-shadow:0 0 7px #3db870}
        .dot.run{background:#f2c441;box-shadow:0 0 7px #f2c441;animation:blink .9s infinite}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}
        
        .cfg{padding:0 18px;border-bottom:1px solid #252530;background:#0e0e11;display:flex;gap:8px;align-items:center;overflow-x:auto;height:50px}
        .cfg input, .cfg select {background:#15151a;border:1px solid #35353f;color:#eae8e0;font-family:'IBM Plex Mono',monospace;font-size:11px;padding:5px 10px;border-radius:3px;outline:none;transition:border .2s;height:28px;flex-shrink:0}
        .cfg input:focus, .cfg select:focus {border-color:#f2c441}
        .tbtn{background:transparent;border:1px solid #35353f;color:#58565e;font-family:'IBM Plex Mono',monospace;font-size:9px;padding:0 10px;border-radius:2px;cursor:pointer;transition:all .15s;letter-spacing:.8px;height:26px;flex-shrink:0;white-space:nowrap}
        .tbtn:hover{color:#98968f;border-color:#35353f}
        .tbtn.on{background:#f2c441;color:#08080a;border-color:#f2c441;font-weight:600}
        .runbtn{background:#f2c441;color:#08080a;font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600;padding:0 16px;border:none;border-radius:3px;cursor:pointer;transition:all .15s;letter-spacing:1px;height:28px;margin-left:auto;flex-shrink:0}
        .runbtn:hover:not(:disabled){background:#ffd060}
        .runbtn:disabled{background:#1e1e25;color:#58565e;cursor:not-allowed}
        
        .sb{border-right:1px solid #252530;background:#0e0e11;overflow-y:auto;display:flex;flex-direction:column;width:255px;flex-shrink:0}
        .sbt{font-size:9px;letter-spacing:2.5px;color:#58565e;padding:10px 14px 5px;text-transform:uppercase;flex-shrink:0}
        .ar{padding:7px 12px;display:flex;align-items:flex-start;gap:8px;border-left:2px solid transparent;transition:border .2s,background .2s;flex-shrink:0;cursor:default}
        .ar.run{border-left-color:#f2c441;background:rgba(242,196,65,.08);animation:bgPulse 1.5s infinite}
        @keyframes bgPulse{0%,100%{background:rgba(242,196,65,.04)}50%{background:rgba(242,196,65,.12)}}
        .ar.done{border-left-color:#3db870;background:rgba(61,184,112,.04)}
        .ar.err{border-left-color:#d94f4f}
        .as.idle{color:#58565e}.as.run{color:#f2c441}.as.done{color:#3db870}.as.err{color:#d94f4f}
        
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
        .tv{background:#1a0808;color:#d06060}.ts2{background:#181818;color:#58565e}
        
        .ftr{padding:0 18px;border-top:1px solid #252530;background:#08080a;display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#58565e;height:26px}
        
        .dark-input { background: #15151a; border: 1px solid #35353f; color: #eae8e0; padding: 12px; border-radius: 4px; outline: none; width: 100%; font-family: 'IBM Plex Mono', monospace; font-size: 12px; }
        .dark-input:focus { border-color: #f2c441; }
      `,
        }}
      />

      <div className="hdr">
        <span
          style={{
            fontFamily: "IBM Plex Mono",
            fontSize: 11,
            letterSpacing: 2,
            color: "#58565e",
            textTransform: "uppercase",
          }}
        >
          Director Layer <span style={{ color: "#f2c441" }}>v2</span>
        </span>
        <button
          onClick={() => router.push("/research")}
          className="tbtn ml-4 border-[#9060d0] text-[#9060d0] hover:bg-[#140a1e]"
        >
          🧠 Go to Research Agent
        </button>
        <div className="pill ml-auto">
          <span className={`dot ${globalState.dotClass}`}></span>
          <span>{globalState.stat}</span>
        </div>
      </div>

      <div className="cfg">
        <button
          className={`tbtn ${mode === "generate" ? "on" : ""}`}
          onClick={() => setMode("generate")}
        >
          WRITE SCRIPT
        </button>
        <button
          className={`tbtn ${mode === "generate-from-files" ? "on" : ""}`}
          onClick={() => setMode("generate-from-files")}
        >
          FROM FILES
        </button>
        <button
          className={`tbtn ${mode === "existing" ? "on" : ""}`}
          onClick={() => setMode("existing")}
        >
          EXISTING ASSET
        </button>
        <button
          className={`tbtn ${mode === "drafts" ? "on" : ""}`}
          onClick={() => setMode("drafts")}
        >
          DRAFTS
        </button>
        <button
          className={`tbtn ${mode === "renders" ? "on" : ""}`}
          onClick={() => setMode("renders")}
        >
          RENDERS
        </button>
        <div
          style={{
            width: 1,
            height: 20,
            background: "#35353f",
            margin: "0 2px",
            flexShrink: 0,
          }}
        ></div>

        <select value={voice} onChange={(e) => setVoice(e.target.value)}>
          <option value="21m00Tcm4TlvDq8ikWAM">Rachel (Default)</option>
          {voices.map((v) => (
            <option key={v.voice_id} value={v.voice_id}>
              {v.name}
            </option>
          ))}
        </select>

        <select
          value={stylePreset}
          onChange={(e) => setStylePreset(e.target.value)}
        >
          {stylePresets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        {!result ? (
          <button
            className="runbtn"
            disabled={loading || (mode === "generate" && !script.trim())}
            onClick={runDirectorPipeline}
          >
            {loading ? "⏳ RUNNING PIPELINE..." : "▶ RUN PIPELINE"}
          </button>
        ) : (
          <button
            className="runbtn"
            disabled={loading}
            onClick={handlePreview}
            style={{ background: "#9060d0", color: "white" }}
          >
            {loading ? "⏳ PREPARING..." : "▶ PREVIEW VIDEO"}
          </button>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="sb">
          <div className="sbt">pre-processing</div>
          <AgentRow id="transcript" icon="🎙" name="TRANSCRIPT" desc="TTS · Voice · Transcript" state={agents.transcript.state} msg={agents.transcript.msg} />
          
          <div className="sbt">planning</div>
          <AgentRow id="scriptAnalyzer" icon="🔍" name="SCRIPT ANALYZER" desc="Content · complexity" state={agents.scriptAnalyzer.state} msg={agents.scriptAnalyzer.msg} />
          <AgentRow id="visualSynthesizer" icon="🎨" name="VISUAL SYNTHESIZER" desc="Visual entities" state={agents.visualSynthesizer.state} msg={agents.visualSynthesizer.msg} />
          <AgentRow id="scenePlanner" icon="📋" name="SCENE PLANNER" desc="Production spec · scenes" state={agents.scenePlanner.state} msg={agents.scenePlanner.msg} />
          <AgentRow id="componentMapper" icon="🧩" name="COMPONENT MAPPER" desc="Visual → Components" state={agents.componentMapper.state} msg={agents.componentMapper.msg} />
          
          <div className="sbt">editor</div>
          <AgentRow id="editor" icon="✏️" name="SCENE EDITOR" desc="Edit · finalize scenes" state={agents.editor.state} msg={agents.editor.msg} />
          
          <div className="sbt">generation</div>
          <AgentRow id="composer" icon="⚡" name="COMPOSER" desc="Remotion code" state={agents.composer.state} msg={agents.composer.msg} />
          <AgentRow id="styleApplier" icon="🎭" name="STYLE APPLIER" desc="Design tokens · presets" state={agents.styleApplier.state} msg={agents.styleApplier.msg} />
          <AgentRow id="systemPrompt" icon="🛠" name="SYSTEM PROMPT" desc="Prompt building" state={agents.systemPrompt.state} msg={agents.systemPrompt.msg} />
          <AgentRow id="assetGenerator" icon="📦" name="ASSET GENERATOR" desc="Components · SFX" state={agents.assetGenerator.state} msg={agents.assetGenerator.msg} />
          
          <div className="sbt">preview</div>
          <AgentRow id="preview" icon="▶️" name="PREVIEW" desc="Playback · render" state={agents.preview.state} msg={agents.preview.msg} />
          
          <div className="sbt">validation</div>
          <AgentRow id="gatekeeper" icon="✅" name="GATEKEEPER" desc="Final review · polish" state={agents.gatekeeper.state} msg={agents.gatekeeper.msg} />
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="tabs">
            {["script", "log", "transcript", "system", "editor"].map((id) => (
              <div
                key={id}
                className={`tab ${activeTab === id ? "on" : ""}`}
                onClick={() => setActiveTab(id)}
              >
                {id.toUpperCase()}
              </div>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-[14px_18px] bg-[#08080a]">
            {activeTab === "log" && (
              <div className="flex flex-col">
                {logs.length === 0 ? (
                  <div className="text-[#58565e] p-4 text-[11px]">
                    Ready. Enter a script and hit Run.
                  </div>
                ) : (
                  logs.map((l, i) => (
                    <div key={i} className="ll">
                      <span className="lts">{l.time}</span>
                      <span className={`ltg ${l.cls}`}>{l.tag}</span>
                      <span className="lm">{l.msg}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "script" && (
              <div className="flex flex-col h-full gap-4">
                {mode === "generate" && (
                  <textarea
                    className="dark-input flex-1 resize-none"
                    placeholder="Enter your video script here... Plain text only, no markers"
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    disabled={loading}
                  />
                )}
                {mode === "generate-from-files" && (
                  <div className="flex flex-col gap-4">
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.txt,.md"
                      className="dark-input"
                      onChange={(e) => {
                        if (e.target.files)
                          setFiles(Array.from(e.target.files));
                      }}
                    />
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="dark-input"
                      placeholder="Duration (seconds)"
                    />
                    <button
                      onClick={handleGenerateScriptFromFiles}
                      disabled={isGeneratingScript}
                      className="p-2 bg-[#15151a] border border-[#35353f] hover:border-[#f2c441] rounded"
                    >
                      {isGeneratingScript ? "Generating..." : "Generate Script"}
                    </button>
                    {script && (
                      <textarea
                        className="dark-input h-48 mt-4"
                        value={script}
                        onChange={(e) => setScript(e.target.value)}
                      />
                    )}
                  </div>
                )}
                {mode === "existing" && (
                  <select
                    className="dark-input"
                    value={selectedAsset}
                    onChange={(e) => handleSelectAsset(e.target.value)}
                  >
                    <option value=""></option>
                    {assets.map((a) => (
                      <option key={a.timestamp} value={a.timestamp}>
                        {a.audioFile}
                      </option>
                    ))}
                  </select>
                )}
                {mode === "drafts" && (
                  <div className="flex flex-col gap-2">
                    {drafts.map((d) => (
                      <div
                        key={d.timestamp}
                        className="p-3 bg-[#15151a] border border-[#35353f] rounded cursor-pointer hover:border-[#f2c441]"
                        onClick={() => handleLoadDraft(d)}
                      >
                        {new Date(Number(d.timestamp)).toLocaleString()} -{" "}
                        {d.audioFile}
                      </div>
                    ))}
                  </div>
                )}
                {mode === "renders" && (
                  <div className="flex flex-col gap-3">
                    {renders.length === 0 && (
                      <div className="text-[#58565e] text-[11px] p-4">No renders yet.</div>
                    )}
                    {renders.map((r) => {
                      const durSec = Math.round((r.durationInFrames || 0) / 30);
                      const thumbUrl = r.thumbnailFile ? `/${r.thumbnailFile}` : null;
                      return (
                        <div
                          key={r.renderId}
                          className="p-3 bg-[#15151a] border border-[#35353f] rounded hover:border-[#f2c441] transition-colors"
                        >
                          <div className="flex gap-3 items-start">
                            {thumbUrl ? (
                              <img
                                src={thumbUrl}
                                alt="thumbnail"
                                className="rounded border border-[#35353f] shrink-0"
                                style={{ width: 128, height: 72, objectFit: "cover" }}
                              />
                            ) : (
                              <div
                                className="bg-[#252530] rounded border border-[#35353f] flex items-center justify-center shrink-0"
                                style={{ width: 128, height: 72 }}
                              >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#58565e" strokeWidth="1.5">
                                  <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] text-[#f2c441] font-semibold uppercase tracking-wider">
                                  {r.stylePreset || "unknown preset"}
                                </span>
                                <span className="text-[9px] text-[#58565e]">
                                  {durSec}s
                                </span>
                              </div>
                              <div className="text-[10px] text-[#98968f] mt-1 truncate">
                                {new Date(r.renderedAt).toLocaleString()}
                              </div>
                              {r.title && (
                                <div className="text-[11px] text-[#eae8e0] mt-1 font-semibold truncate">
                                  {r.title}
                                </div>
                              )}
                              {r.notes && (
                                <div className="text-[9px] text-[#58565e] mt-1 truncate">
                                  {r.notes}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                className="px-3 py-1 bg-[#9060d0] hover:bg-[#a070e0] text-white text-[9px] font-semibold rounded transition-colors"
                                onClick={() => {
                                  setResult({
                                    audioFile: r.audioFile,
                                    transcriptFile: r.transcriptFile,
                                    transcript: null,
                                  });
                                  setScript("");
                                  setActiveTab("transcript");
                                  setTimeout(() => {
                                    router.push(`/preview?audio=${encodeURIComponent(r.audioFile)}&transcript=${encodeURIComponent(r.transcriptFile)}`);
                                  }, 100);
                                }}
                              >
                                LOAD
                              </button>
                              <a
                                href={r.videoUrl}
                                download={r.videoFile}
                                className="px-3 py-1 bg-[#15151a] hover:bg-[#252530] border border-[#35353f] text-[#98968f] hover:text-[#eae8e0] text-[9px] font-semibold rounded transition-colors text-center block"
                              >
                                ↓ SAVE
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "transcript" && (
              <div className="h-full flex flex-col">
                {result ? (
                  <>
                    <div className="mb-4 text-[#98968f]">
                      Audio: {result.audioFile}
                    </div>
                    <textarea
                      className="dark-input flex-1 resize-none font-mono text-[10px]"
                      value={editableTranscript}
                      onChange={(e) => setEditableTranscript(e.target.value)}
                    />
                  </>
                ) : (
                  <div className="text-[#58565e]">
                    No transcript generated yet.
                  </div>
                )}
              </div>
            )}

            {activeTab === "system" && (
              <textarea
                className="dark-input h-full resize-none font-mono text-[10px]"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
              />
            )}

            {activeTab === "editor" && (
              <div className="h-full">
                {editorSpec ? (
                  <SceneEditor
                    spec={editorSpec}
                    transcript={editorTranscript}
                    audioFile={result?.audioFile || ""}
                    onSpecChange={(newSpec) => setEditorSpec(newSpec)}
                    onFinalize={handleEditorFinalize}
                    onCancel={() => setActiveTab("script")}
                  />
                ) : (
                  <div className="text-[#58565e] p-4 text-[11px]">
                    Generate scenes first to open the editor.
                  </div>
                )}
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
      <div className="text-[13px] mt-[1px] shrink-0 w-[18px] flex items-center justify-center">
        {state === "run" ? (
          <Loader2 size={14} className="animate-spin text-[#f2c441]" />
        ) : state === "done" ? (
          <CheckCircle2 size={14} className="text-[#3db870]" />
        ) : state === "err" ? (
          <AlertCircle size={14} className="text-[#d94f4f]" />
        ) : (
          <span className="opacity-50 grayscale">{icon}</span>
        )}
      </div>
      <div>
        <div
          className={`text-[10px] font-semibold tracking-wide ${state === "run" ? "text-[#f2c441]" : state === "done" ? "text-[#eae8e0]" : "text-[#58565e]"}`}
        >
          {name}
        </div>
        <div className="text-[9px] text-[#58565e] mt-[1px] leading-[1.4]">
          {desc}
        </div>
        <div
          className={`text-[9px] mt-[2px] transition-colors duration-200 as ${state}`}
        >
          {msg}
        </div>
      </div>
    </div>
  );
}
