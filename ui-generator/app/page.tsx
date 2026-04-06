"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<'generate' | 'existing' | 'generate-from-files' | 'drafts'>('generate');
  const [assets, setAssets] = useState<any[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<string>('');
  const [drafts, setDrafts] = useState<any[]>([]);
  
  const [script, setScript] = useState('');
  const [duration, setDuration] = useState('30');
  const [files, setFiles] = useState<File[]>([]);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [editableTranscript, setEditableTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ audioFile: string; transcriptFile: string; transcript: any } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [promptSaved, setPromptSaved] = useState(false);

  useEffect(() => {
    // Load the system prompt initially
    fetch('/api/system-prompt')
      .then((res) => res.json())
      .then((data) => {
        if (data.content !== undefined) {
          setSystemPrompt(data.content);
        }
      })
      .catch((err) => console.error('Failed to load system prompt:', err));
  }, []);

  useEffect(() => {
    if (mode === 'existing') {
      fetch('/api/assets')
        .then(res => res.json())
        .then(data => {
          if (data.assets) setAssets(data.assets);
        })
        .catch(err => console.error('Failed to load assets:', err));
    }
    if (mode === 'drafts') {
      fetch('/api/drafts')
        .then(res => res.json())
        .then(data => {
          if (data.drafts) setDrafts(data.drafts);
        })
        .catch(err => console.error('Failed to load drafts:', err));
    }
  }, [mode]);

  useEffect(() => {
    // If there is a draftId in the URL, load it
    const searchParams = new URLSearchParams(window.location.search);
    const draftId = searchParams.get('draftId');
    if (draftId) {
      fetch('/api/drafts')
        .then(res => res.json())
        .then(data => {
          if (data.drafts) {
            const draft = data.drafts.find((d: any) => d.timestamp === draftId);
            if (draft) {
              handleLoadDraft(draft);
              setMode('generate');
            }
          }
        })
        .catch(err => console.error('Failed to load draft from URL:', err));
      
      // Clean up URL without reloading
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  const handleSelectAsset = (timestamp: string) => {
    setSelectedAsset(timestamp);
    const asset = assets.find(a => a.timestamp === timestamp);
    if (asset) {
      setResult({
        audioFile: asset.audioFile,
        transcriptFile: asset.transcriptFile,
        transcript: asset.transcript
      });
      setEditableTranscript(asset.transcript ? JSON.stringify(asset.transcript, null, 2) : '');
    } else {
      setResult(null);
      setEditableTranscript('');
    }
  };

  const handleGenerateScriptFromFiles = async () => {
    if (files.length === 0 || !duration) return;

    setIsGeneratingScript(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('duration', duration);
      files.forEach((file) => formData.append('files', file));

      const response = await fetch('/api/generate-script', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate script from files');
      }

      setScript(data.script);
      setMode('generate'); // switch to generate mode so they can edit the generated script and run it
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerate = async () => {
    if (!script.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate');
      }

      setResult(data);
      setEditableTranscript(JSON.stringify(data.transcript, null, 2));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrompt = async () => {
    try {
      setPromptSaved(false);
      await fetch('/api/system-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: systemPrompt }),
      });
      setPromptSaved(true);
      setTimeout(() => setPromptSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save prompt:', err);
    }
  };

  const handleLoadDraft = (draft: any) => {
    let parsedTranscript = draft.transcript;
    try {
      if (typeof draft.transcript === 'string') {
        parsedTranscript = JSON.parse(draft.transcript);
      }
    } catch (e) {
      console.warn("Could not parse draft transcript", e);
    }

    setResult({
      audioFile: draft.audioFile,
      transcriptFile: draft.transcriptFile,
      transcript: parsedTranscript
    });
    setEditableTranscript(
      typeof draft.transcript === 'string' 
        ? draft.transcript 
        : (draft.transcript ? JSON.stringify(draft.transcript, null, 2) : '')
    );
    setSystemPrompt(draft.systemPrompt || systemPrompt);
    setScript(draft.script || script);
  };

  const handlePreview = async () => {
    setLoading(true);
    setError(null);

    try {
      // 1. Save system prompt
      await fetch('/api/system-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: systemPrompt }),
      });

      // 2. Save transcript
      if (result) {
        const transcriptRes = await fetch('/api/update-transcript', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: result.transcriptFile,
            content: editableTranscript
          }),
        });
        
        if (!transcriptRes.ok) {
          const errData = await transcriptRes.json();
          throw new Error(errData.error || 'Failed to update transcript');
        }

        // 3. Generate Video Code
        if (script || editableTranscript) {
          const codeRes = await fetch('/api/generate-video-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              script,
              transcript: editableTranscript,
              audioFile: result.audioFile,
              transcriptFile: result.transcriptFile,
              systemPrompt
            }),
          });
          
          if (!codeRes.ok) {
            const errData = await codeRes.json();
            throw new Error(errData.error || 'Failed to generate video code');
          }
        }

        // 4. Navigate to preview
        router.push(`/preview?audio=${result.audioFile}&transcript=${result.transcriptFile}`);
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 my-8">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-10 text-white">
          <h1 className="text-3xl font-bold mb-2">Remotion Asset Generator</h1>
          <p className="text-blue-100">
            Generate audio via ElevenLabs and timestamped transcripts via Google Gemini.
          </p>
        </div>

        <div className="p-8">
          <div className="flex flex-wrap gap-4 mb-8">
            <button
              onClick={() => {
                setMode('generate');
                setResult(null);
                setEditableTranscript('');
                setSelectedAsset('');
              }}
              className={`px-6 py-2 rounded-xl font-semibold transition-all ${mode === 'generate' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Write script
            </button>
            <button
              onClick={() => {
                setMode('generate-from-files');
                setResult(null);
                setEditableTranscript('');
                setSelectedAsset('');
              }}
              className={`px-6 py-2 rounded-xl font-semibold transition-all ${mode === 'generate-from-files' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Generate script from files
            </button>
            <button
              onClick={() => {
                setMode('existing');
                setResult(null);
                setEditableTranscript('');
              }}
              className={`px-6 py-2 rounded-xl font-semibold transition-all ${mode === 'existing' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Use an existing audio file
            </button>
            <button
              onClick={() => {
                setMode('drafts');
                setResult(null);
                setEditableTranscript('');
              }}
              className={`px-6 py-2 rounded-xl font-semibold transition-all ${mode === 'drafts' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Saved Drafts
            </button>
            <button
              onClick={() => router.push('/research')}
              className="px-6 py-2 rounded-xl font-semibold transition-all bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-200 ml-auto"
            >
              🧠 Research Agent
            </button>
          </div>

          {mode === 'generate-from-files' && (
            <div className="mb-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Upload Documents (PDF, TXT, MD)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.txt,.md"
                  onChange={(e) => {
                    if (e.target.files) {
                      setFiles(Array.from(e.target.files));
                    }
                  }}
                  className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-800"
                  disabled={isGeneratingScript || loading}
                />
                {files.length > 0 && (
                  <p className="text-sm text-gray-500 mt-2">{files.length} file(s) selected.</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Desired Video Duration (seconds)
                </label>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800"
                  min="10"
                  max="300"
                  disabled={isGeneratingScript || loading}
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleGenerateScriptFromFiles}
                  disabled={isGeneratingScript || loading || files.length === 0 || !duration}
                  className="px-6 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isGeneratingScript ? 'Generating Script...' : 'Generate Script'}
                </button>
              </div>
            </div>
          )}

          {mode === 'generate' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Video Script
              </label>
              <textarea
                className="w-full h-48 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none text-gray-800 font-sans"
                placeholder="Enter your script here..."
                value={script}
                onChange={(e) => setScript(e.target.value)}
                disabled={loading}
              />
            </div>
          )}

          {mode === 'existing' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Existing Asset
              </label>
              <select
                className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 font-sans"
                value={selectedAsset}
                onChange={(e) => handleSelectAsset(e.target.value)}
                disabled={loading}
              >
                <option value="">-- Select an asset --</option>
                {assets.map((a) => (
                  <option key={a.timestamp} value={a.timestamp}>
                    {new Date(Number(a.timestamp)).toLocaleString()} - {a.audioFile}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === 'drafts' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-4">
                Saved Video Drafts
              </label>
              {drafts.length === 0 ? (
                <div className="p-8 text-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                  No saved drafts yet. Generate a video first to create a draft.
                </div>
              ) : (
                <div className="space-y-3">
                  {drafts.map((d) => (
                    <div
                      key={d.timestamp}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer"
                      onClick={() => handleLoadDraft(d)}
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {new Date(Number(d.timestamp)).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-500 font-mono">
                          {d.audioFile}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLoadDraft(d);
                          }}
                          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Load & Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/preview?audio=${d.audioFile}&transcript=${d.transcriptFile}`);
                          }}
                          className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold text-gray-700">
                Design System (system-prompt.md)
              </label>
              <button
                onClick={handleSavePrompt}
                className="text-xs px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 font-medium rounded-lg transition-colors"
              >
                {promptSaved ? 'Saved!' : 'Save Changes'}
              </button>
            </div>
            <textarea
              className="w-full h-48 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none text-gray-800 font-mono text-sm"
              placeholder="Loading system prompt..."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              disabled={loading}
            />
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-start">
              <svg className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold">Error</h3>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="mb-6 p-6 bg-green-50 border border-green-100 rounded-xl text-green-800">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 mr-3 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <h3 className="text-lg font-semibold">
                  {mode === 'generate' ? 'Generation Successful!' : 'Asset Loaded Successfully!'}
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100">
                  <h4 className="text-xs uppercase tracking-wider text-green-600 font-bold mb-1">Audio File</h4>
                  <p className="text-gray-800 font-mono text-sm break-all">{result.audioFile}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100">
                  <h4 className="text-xs uppercase tracking-wider text-green-600 font-bold mb-1">Transcript File</h4>
                  <p className="text-gray-800 font-mono text-sm break-all">{result.transcriptFile}</p>
                </div>
              </div>
              
              {mode === 'generate' && (
                <p className="text-sm mt-4 text-green-700">
                  These files have been saved to the <code className="bg-green-100 px-1 py-0.5 rounded">public/</code> directory of your Remotion project.
                </p>
              )}
              
              <div className="mt-4">
                <h4 className="text-sm font-semibold mb-2">Transcript Preview (Editable)</h4>
                <textarea
                  className="w-full h-40 bg-white p-4 rounded text-xs border border-green-200 font-mono text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none resize-none"
                  value={editableTranscript}
                  onChange={(e) => setEditableTranscript(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            {!result ? (
              <button
                onClick={handleGenerate}
                disabled={loading || (mode === 'generate' && !script.trim())}
                className={`px-8 py-3 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center ${mode === 'existing' ? 'hidden' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  'Generate Audio & Transcript'
                )}
              </button>
            ) : (
              <button
                onClick={handlePreview}
                disabled={loading}
                className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  'Preview your video'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
