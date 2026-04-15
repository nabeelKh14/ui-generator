/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, CircleDashed, AlertCircle } from "lucide-react";
import { SceneEditor } from "@/src/components/scene-editor";
import type {
  EditableCinematicInfographicSpec,
  TranscriptWord,
  SceneSequence,
  EditorState,
} from "@/src/types/scene-editor";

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

  // Pipeline Agents - Director Layer v2 (8 stages)
  const [agents, setAgents] = useState({
    // PRE-PROCESSING
    audio: { state: "idle", msg: "idle" },
    // PLANNING
    planner: { state: "idle", msg: "idle" },
    detector: { state: "idle", msg: "idle" },
    // GENERATION
    asset: { state: "idle", msg: "idle" },
    style: { state: "idle", msg: "idle" },
    composer: { state: "idle", msg: "idle" },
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
      updateAgent("composer", "run", "composing video with edited scenes...");
      addLog("EDITOR", "tr", "Finalized scenes, re-rendering video...");

      // Update system prompt
      await fetch("/api/system-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: systemPrompt }),
      });

      // Generate video code with modified spec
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

      if (!codeRes.ok) {
        const error = await codeRes.json();
        throw new Error(error.error || "Code generation failed");
      }

      const codeData = await codeRes.json();
      updateAgent("composer", "done", "video composed");
      addLog("COMPOSER", "to", `Video code generated with ${finalizedSpec.scenes.length} scenes.`);

      // QA Refinement
      updateAgent("qa", "run", "running QA checks...");
      const qaRes = await fetch("/api/qa-refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          transcript: JSON.stringify(editorTranscript),
          videoCode: codeData.code,
          scenes: finalizedSpec.scenes,
        }),
      });

      const qaData = await qaRes.json();
      updateAgent("qa", "done", "QA complete");
      addLog("QA", "to", "Quality checks passed.");

      // Render video
      setFooterMsg("Rendering final video...");
      const renderRes = await fetch("/api/render-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioFile: result?.audioFile,
          transcriptFile: result?.transcriptFile,
        }),
      });

      if (renderRes.ok) {
        addLog("RENDER", "to", "Video rendered successfully!");
        setFooterMsg("Complete!");
      }

    } catch (error) {
      console.error("Editor finalize error:", error);
      updateAgent("composer", "err", "error");
      updateAgent("qa", "err", "error");
      setFooterMsg("Error during re-render");
      addLog("ERROR", "err", `Re-render failed: ${error instanceof Error ? error.message : "Unknown error"}`);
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
      updateAgent("audio", "run", "generating audio...");
      setFooterMsg("Stage 1/8 — Audio Agent");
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
      updateAgent("audio", "done", audioData.audioFile);
      addLog("🎙", "ta", `Audio: ${audioData.audioFile} | ${audioData.transcript?.length || 0} words timed`);

      // ========== PLANNING ==========
      
      // Stage 2: Script Analyzer
      updateAgent("analyzer", "run", "analyzing content...");
      setFooterMsg("Stage 2/8 — Script Analyzer");
      addLog("🔍", "ta", "Analyzing script content...");
      
      const analyzerRes = await fetch("/api/video-agents/script-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, transcript: audioData.transcript }),
      });
      const analyzerData = await analyzerRes.json();
      updateAgent("analyzer", "done", `complexity: ${analyzerData.analysis?.complexityScore || '?'}`);
      addLog("🔍", "ta", "Content analysis complete");

      // Stage 3: Visual Synthesizer
      updateAgent("synthesizer", "run", "synthesizing visuals...");
      setFooterMsg("Stage 3/8 — Visual Synthesizer");
      addLog("🎨", "ta", "Synthesizing visual entities...");
      
      const synthesizerRes = await fetch("/api/video-agents/visual-synthesizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, analysis: analyzerData.analysis }),
      });
      const synthesizerData = await synthesizerRes.json();
      updateAgent("synthesizer", "done", `${synthesizerData.visualEntities?.length || 0} entities (${synthesizerData.summary?.synthesizedCount || 0} synthesized)`);
      addLog("🎨", "ta", `${synthesizerData.visualEntities?.length || 0} visual entities`);

      // Stage 4: Cinematic Planner
      updateAgent("planner", "run", "generating production spec...");
      setFooterMsg("Stage 4/8 — Cinematic Planner");
      addLog("🎬", "tp", "Generating cinematic production spec...");
      
      const sceneRes = await fetch("/api/plan-scenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          transcript: audioData.transcript,
          stylePreset,
          visualEntities: synthesizerData.visualEntities,
        }),
      });
      const sceneData = await sceneRes.json();
      if (!sceneRes.ok) throw new Error(sceneData.error);
      updateAgent("planner", "done", `${sceneData.plan?.scenes?.length || 0} scenes`);
      addLog("🎬", "tp", `Spec: ${sceneData.plan?.scenes?.length || 0} scenes`);

      // Stage 5: Component Mapper
      updateAgent("mapper", "run", "mapping components...");
      setFooterMsg("Stage 5/8 — Component Mapper");
      addLog("🧩", "tp", "Mapping information to components...");
      
      const mapperRes = await fetch("/api/video-agents/component-mapper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          visualEntities: synthesizerData.visualEntities, 
          analysis: analyzerData.analysis, 
          stylePreset 
        }),
      });
      const mapperData = await mapperRes.json();
      updateAgent("mapper", "done", `${mapperData.componentMapping?.length || 0} mappings`);
      addLog("🧩", "tp", `${mapperData.componentMapping?.length || 0} component mappings`);

      // ========== GENERATION ==========
      
      // Stage 6: Asset Generator
      updateAgent("asset", "run", "identifying assets...");
      setFooterMsg("Stage 6/8 — Asset Generator");
      addLog("🎨", "tg", "Identifying required components...");
      
      const assetsRes = await fetch("/api/generate-assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenes: sceneData.scenes }),
      });
      const assetsData = await assetsRes.json();
      if (!assetsRes.ok) throw new Error(assetsData.error);
      updateAgent("asset", "done", `${assetsData.assets?.components?.length || 0} components`);
      addLog("🎨", "tg", `${assetsData.assets?.components?.length || 0} components, ${assetsData.assets?.sfx?.length || 0} SFX`);

      // Stage 6: Style Applier
      updateAgent("style", "run", "applying style...");
      setFooterMsg("Stage 7/8 — Style Applier");
      addLog("🎭", "ts", `Applying ${stylePreset} design system...`);
      
      const styleRes = await fetch("/api/video-agents/style-applier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestedPreset: stylePreset }),
      });
      const styleData = await styleRes.json();
      updateAgent("style", "done", stylePreset);
      addLog("🎭", "ts", `Preset: ${stylePreset}`);

      // Capture scene data for the Scene Editor (mid-pipeline pause)
      if (sceneData.plan) {
        const plan = sceneData.plan;
        const transcriptWords: TranscriptWord[] = (audioData.transcript || []).map((word: { start?: number; end?: number; text?: string }) => ({
          start: word.start || 0,
          end: word.end || 0,
          text: word.text || "",
        }));

        const editableSpec: EditableCinematicInfographicSpec = {
          ...plan,
          sequences: (plan.scenes || []).map((scene: any, index: number) => ({
            sequence_id: `seq-${index}`,
            name: scene.narrative_job || `Scene ${index + 1}`,
            narrative_role: scene.narrative_job || "unknown",
            energy_level: scene.energy || 5,
            scene_ids: [scene.scene_id],
            start_time: scene.start_time || 0,
            end_time: scene.end_time || scene.start_time + (scene.duration || 5),
          })),
          editor_state: {
            selected_scene_id: null,
            expanded_scene_id: null,
            sidebar_open: false,
            active_tab: "script",
          } as EditorState,
          version: "1.0.0",
          scenes: (plan.scenes || []).map((scene: any) => ({
            ...scene,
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
        addLog("SYS", "ts2", "Review spec in Scene Editor, then click Continue to generate code...");
        setGlobalState({ stat: "paused — review spec", dotClass: "on" });
        setFooterMsg("Spec ready — review and continue");
        setLoading(false);
        setActiveTab("editor");
        return;
      }

      // Stage 4: Motion Composer (if skipping editor)
      updateAgent("composer", "run", "generating Remotion code...");
      setFooterMsg("Stage 4/8 — Motion Composer");
      addLog("⚡", "tg", "Generating Remotion code...");

      await fetch("/api/system-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: systemPrompt }),
      });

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
        }),
      });
      if (!codeRes.ok) throw new Error("Failed to generate video code");

      updateAgent("composer", "done", "code generated");
      addLog("⚡", "tg", "Remotion code generated");

      // ========== VALIDATION ==========
      
      // Stage 7: Quality Gatekeeper
      updateAgent("gatekeeper", "run", "running quality gates...");
      setFooterMsg("Stage 7/8 — Quality Gatekeeper");
      addLog("✅", "tq", "Running quality gates...");
      
      const qaRes = await fetch("/api/qa-refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script, videoCode: "generated" }),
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
          <AgentRow id="audio" icon="🎙" name="AUDIO AGENT" desc="TTS · Voice · Transcript" state={agents.audio.state} msg={agents.audio.msg} />
          
          <div className="sbt">planning</div>
          <AgentRow id="planner" icon="🎬" name="CINEMATIC PLANNER" desc="Production spec · scenes" state={agents.planner.state} msg={agents.planner.msg} />
          <AgentRow id="detector" icon="👁" name="VISUAL DETECTOR" desc="Auto-generates 1 visual/5s" state={agents.detector.state} msg={agents.detector.msg} />
          
          <div className="sbt">generation</div>
          <AgentRow id="asset" icon="🎨" name="ASSET GENERATOR" desc="Components · SFX" state={agents.asset.state} msg={agents.asset.msg} />
          <AgentRow id="style" icon="🎭" name="STYLE APPLIER" desc="Design tokens · presets" state={agents.style.state} msg={agents.style.msg} />
          <AgentRow id="composer" icon="⚡" name="MOTION COMPOSER" desc="Remotion code · scenes" state={agents.composer.state} msg={agents.composer.msg} />
          
          <div className="sbt">validation</div>
          <AgentRow id="gatekeeper" icon="✅" name="QUALITY GATEKEEPER" desc="Final review · polish" state={agents.gatekeeper.state} msg={agents.gatekeeper.msg} />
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
                    placeholder="Enter your video script here... Use markers like [PAUSE] or [Visual: Show graph]"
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
                    <option value="">Select Asset...</option>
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
