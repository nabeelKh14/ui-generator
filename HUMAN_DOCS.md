# UI Generator: Cinematic Infographic Engine

## What is this?

This is not a video editor. This is not an AI slideshow generator. This is a **World-Class Motion Design Engine** that transforms text and data into Apple Keynote / Netflix documentary quality cinematic explainer videos.

---

## Core Philosophy

We don't make "videos". We make **persuasive narrative experiences**.

> "If a viewer scrubs to *any* random 5 seconds of the video:
> 1. They must immediately understand what the current data or concept is
> 2. The frame must look like it belongs in a high-end documentary or Apple Keynote
> 3. The motion must feel fluid and intentional"
>
> — QUALITY_STANDARD.md

---

## For Content Creators & Producers

### How It Works

1. **Input**: You provide a script, research document, or raw data
2. **Planning Engine**: AI breaks your content into narrative beats, calculates energy curves, and assigns optimal visual components
3. **Quality Gates**: 12+ validation checks ensure no generic PowerPoint-style output
4. **Render**: Engine produces production-ready Remotion code that renders to broadcast quality video

### Key Capabilities

| Feature | Description |
|---------|-------------|
| **Script Parser** | Converts plain text scripts into fully timed video specs |
| **Scene Planner** | Automatically groups content into narrative acts with energy modulation |
| **Component Selector** | Chooses from 30+ premium visual components based on information type |
| **Transition Engine** | Ensures visual variety - never repeats the same transition twice |
| **Quality Validator** | Rejects boring, generic, or overcrowded scenes automatically |
| **Partial Render** | Preview single scenes in real-time without full video render |

---

## For Designers

### Visual Component Library

We have 35+ purpose-built motion components, organized by function:

#### 📊 Data Visualization
- `BarChart` - Animated bar charts with entrance animations
- `SparklineChart` - Elegant minimal line charts
- `CounterNumber` - Kinetic number count-up animations
- `DataCard` - Premium metric cards with trend indicators

#### ✍️ Typography
- `KineticTypography` - Word-by-word staggered entrance animations
- `EditorialNews` - NY Times style headline treatment
- `QuotePull` - Beautiful pull quotes with attribution
- `StaggeredText` - Rhythmic text reveal patterns

#### 🎨 Layout
- `BentoGrid` - Modern responsive grid layouts
- `TimelineSequence` - Animated chronological timelines
- `SplitScreen` - Side-by-side comparison layouts

#### ✨ Atmospheric Effects
- `AuroraBlur` - Organic gradient backgrounds
- `Grainient` - Film grain + gradient textures
- `LineWaves` - Subtle animated line patterns
- `MagicRings` - Concentric ring animations
- `Silk` - Flowing organic background motion

---

## For Developers

### Project Structure

```
src/
├── schemas/            # Complete Zod schema definitions
│   └── cinematicInfographicSchema.ts    # 550+ line production spec
├── planner/            # Core planning algorithms
│   ├── sceneGroupingEngine.ts          # Narrative act detection
│   ├── transitionEngine.ts             # Transition selection logic
│   ├── componentSelectionEngine.ts     # Component matching
│   └── animationCompletionEngine.ts    # Animation timing validation
├── renderer/
│   └── SpecRenderer.tsx    # Turns production specs into Remotion video
├── components/          # 35+ premium motion components
├── presets/             # Brand style presets
└── utils/
```

### Important Files to Know

| File | Purpose |
|------|---------|
| `src/schemas/cinematicInfographicSchema.ts` | The single source of truth for everything. If it's not in here, it doesn't exist. |
| `src/planner/sceneGroupingEngine.ts` | The heart of the narrative intelligence. Detects story beats and energy curves. |
| `src/renderer/SpecRenderer.tsx` | Universal renderer that can render any valid spec. |
| `QUALITY_STANDARD.md` | Non-negotiable quality bar. Read this before changing anything. |

---

## Quality Standard (Non-Negotiable)

### ❌ What We NEVER Do
- No static bullet points fading in
- No generic stock vector illustrations
- No paragraph after paragraph of static text
- No charts that just "appear" without animation
- No constant maximum energy - videos must breathe

### ✅ What We ALWAYS Do
- Every animation has a defined easing curve
- Every frame has exactly one clear focal point
- Adjacent scenes never use the same layout
- Numbers are characters in the story, not just data
- Motion blur on fast movements
- Subtle grain/texture on all backgrounds

---

## Common Workflows

### Generating a Video from Script
```bash
# 1. Convert script to production spec
const spec = convertToProductionSpec(yourScriptText);

# 2. Validate quality gates
const validation = validateQualityGates(spec);

# 3. Render with Remotion
<SpecRenderer spec={spec} />
```

### Editing a Scene
1. Open the Scene Editor UI
2. Adjust components, timing, and motion
3. AI will automatically suggest improvements
4. Partial render to preview changes instantly

---

## Performance Characteristics

- Average render time: 1.5x realtime on modern CPU
- 4K 60fps supported natively
- Partial scene renders: <1 second
- Spec generation: ~200ms for 10 minute script

---

## Contributing

1. First read `QUALITY_STANDARD.md` twice
2. All new components must follow the BlockRenderer interface
3. All animations must have complete entrance/active/exit behaviors
4. Run `npm test` before submitting changes
5. Never break backward compatibility with existing specs

---

## Support

If you're seeing something ugly in the output, it's a bug. The engine should never produce ugly output. Report all issues with the spec JSON that caused the problem.
