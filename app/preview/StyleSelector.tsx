"use client";

import { useState } from "react";

const DESIGN_SYSTEMS = [
  { id: "taste", name: "Taste", description: "Premium high-agency design", accent: "#3B82F6" },
  { id: "figma_modern", name: "Figma Modern", description: "Clean YouTube-worthy editorial", accent: "#18A0FB" },
  { id: "vox_professional", name: "Vox Professional", description: "High-contrast editorial journalism", accent: "#FF3B30" },
  { id: "gay_ishaan", name: "Gay Ishaan", description: "Tech-noir neon aesthetic", accent: "#E0AAFF" },
  { id: "minimalist", name: "Minimalist", description: "Editorial clean (Notion/Linear)", accent: "#10B981" },
  { id: "soft", name: "Soft UI", description: "Expensive premium feel with depth", accent: "#8B5CF6" },
  { id: "broadcast", name: "Broadcast", description: "Dark cinematic terminal", accent: "#F59E0B" },
  { id: "futuristic_ai", name: "Futuristic AI", description: "Tron/cyberpunk aesthetics", accent: "#00F5D4" },
  { id: "consulting", name: "Consulting Clean", description: "McKinsey-style infographics", accent: "#1E3A8A" },
  { id: "startup", name: "Startup Launch", description: "Vercel/Linear tier SaaS", accent: "#6366F1" },
] as const;

export function StyleSelector({ 
  currentStyle, 
  onChange 
}: { 
  currentStyle: string; 
  onChange: (style: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const activeStyle = DESIGN_SYSTEMS.find(s => s.id === currentStyle) || DESIGN_SYSTEMS[0];

  return (
    <div className="relative">
      <div className="text-[10px] text-[#58565e] uppercase mb-2">Design System</div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 border border-[#35353f] bg-[#15151a] rounded-xl flex items-center justify-between hover:border-[#58565e] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: activeStyle.accent }}
          />
          <div className="text-left">
            <div className="text-xs text-[#eae8e0]">{activeStyle.name}</div>
            <div className="text-[10px] text-[#58565e]">{activeStyle.description}</div>
          </div>
        </div>
        <svg className={`w-4 h-4 text-[#58565e] transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#15151a] border border-[#35353f] rounded-xl overflow-hidden z-50 shadow-xl">
          {DESIGN_SYSTEMS.map((style) => (
            <button
              key={style.id}
              onClick={() => {
                onChange(style.id);
                setIsOpen(false);
              }}
              className="w-full p-3 flex items-center gap-3 hover:bg-[#252530] transition-colors"
            >
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: style.accent }}
              />
              <div className="text-left">
                <div className="text-xs text-[#eae8e0]">{style.name}</div>
                <div className="text-[10px] text-[#58565e]">{style.description}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}