# AI DOCUMENTATION: UI GENERATOR CINEMATIC ENGINE
## FOR AGENT CONSUMPTION ONLY - ULTRA PRECISE SPECIFICATION

---

## SYSTEM IDENTITY
Name: UI Generator / Cinematic Infographic Engine
Version: 2.0.0
Core Contract: Produce output that meets or exceeds QUALITY_STANDARD.md at all times.

---

## ARCHITECTURE BOUNDARIES

### LAYER 0: SCHEMA (SOURCE OF TRUTH)
File: `src/schemas/cinematicInfographicSchema.ts:1-557`
This is the absolute authority. All valid input/output must conform to these Zod schemas. No exceptions.

### LAYER 1: PLANNING ENGINE
Input: Raw content, script, research
Output: `EnhancedCinematicInfographicSpec`

| Component | Responsibility |
|-----------|------------------|
| `sceneGroupingEngine.ts` | Detect narrative boundaries, energy breaks, sequence grouping |
| `componentSelectionEngine.ts` | Map information types to optimal visual components |
| `transitionEngine.ts` | Select transitions with energy impact matching |
| `animationCompletionEngine.ts` | Ensure all animations complete before scene boundaries |
| `promptGenerator.ts` | Generate LLM prompts for AI planning |
| `sceneVersionManager.ts` | Track spec versions and modifications |

### LAYER 2: VALIDATION LAYER
File: `src/validation/scenePlanningRules.ts`
12 quality gates that run on every spec before render. Rejects invalid output.

### LAYER 3: RENDERER
File: `src/renderer/SpecRenderer.tsx:1-328`
Pure function: `Spec -> Remotion Video`. Deterministic. No side effects.

---

## CORE DATA STRUCTURES

### CinematicInfographicSpec (Enhanced)
```typescript
{
  spec_version: "2.0.0",
  metadata: GlobalMetadata,
  story_structure: StoryStructure,
  style_guardrails: EnhancedStyleGuardrailSchema,
  scenes: EnhancedScenePlan[],
  transitions: TransitionSchema[],
  quality_gates: QualityGatesSchema,
  energy_curve: number[],  // 1-10 energy per second
  validation: {
    animation_completion_valid: boolean,
    transition_variety_valid: boolean,
    scene_contrast_valid: boolean,
    pacing_valid: boolean
  }
}
```

### EnhancedScenePlan
Every scene must have exactly one narrative job and one emotional job.
```typescript
{
  scene_id: string,
  start_time: number,
  end_time: number,
  duration: number,
  narrative_job: NarrativeJob,    // hook/context/problem/mechanism/evidence/comparison/implication/takeaway/cta
  emotional_job: string,
  energy: 1-10,
  blocks: LayerBlock[],
  transition_in: TransitionSchema,
  transition_out: TransitionSchema,
  why_not_generic: string,       // MANDATORY: explain what makes this not boring
  contrast_with_previous: string // MANDATORY: explain difference from prior scene
}
```

### LayerBlock
Every visual element has a reason to exist.
```typescript
{
  block_id: string,
  type: BlockType,
  role_in_shot: "primary_subject" | "supporting_context" | "annotation" | "transition_device" | "texture",
  visual_dominance: 1-5,    // 1=barely visible, 5=focal point
  reason_to_exist: string,  // MANDATORY
  entry_behavior: string,
  active_behavior: string,
  exit_behavior: string
}
```

---

## PLANNING ALGORITHM SPECIFICATION

### Scene Grouping Algorithm (sceneGroupingEngine.ts)
1. Group adjacent scenes with same narrative_job
2. Detect energy breaks >= 3 point difference
3. Split sequences at energy breaks
4. Assign sequences to 5-act structure:
   - Act 1: Hook
   - Act 2: Context/Problem
   - Act 3: Mechanism/Evidence
   - Act 4: Comparison/Implication
   - Act 5: Takeaway/CTA

### Component Selection Rules
| Information Type | Optimal Component |
|------------------|-------------------|
| emotional_emphasis | KineticTypography, PatternInterrupt |
| statistic | CounterNumber, DataCard, StatBurst |
| comparison | SplitScreen, BarChart |
| timeline | TimelineSequence |
| sequence | BulletPoints, Montage |
| abstract_concept | Hero3DObject, VisualMetaphor |
| quote | QuotePull |
| data_series | SparklineChart, BarChart |

### Transition Selection Rules
- Minimum 3 unique transition types per video
- Never repeat same transition on adjacent scenes
- Transition energy impact must match scene energy delta
- Duration: 15 frames standard, 30 frames for high energy cuts

---

## QUALITY GATES (AUTOMATICALLY ENFORCED)

| Gate | Threshold |
|------|-----------|
| `ban_generic_feature_grid` | true |
| `ban_overuse_of_same_transition` | true |
| `ban_centered_everything` | true |
| `ban_constant_max_energy` | true |
| `ban_decorative_motion_without_information` | true |
| `require_scene_contrast` | true |
| `require_single_focal_anchor_per_shot` | true |
| `require_novelty_every_n_seconds` | 6 |
| `require_motif_recurrence` | true |
| `require_animation_completion` | true |
| `max_consecutive_text_scenes` | 2 |
| `min_transition_types` | 3 |

---

## MOTION SPECIFICATION

All animations must have:
1. **Entrance**: Defined easing curve (never linear)
2. **Active**: Subtle idle motion if on screen > 3 seconds
3. **Exit**: Clean exit animation before scene end

### Approved Easing Profiles
```
gentle_spring    // Default for most elements
bouncy_spring    // For playful high-energy content
ease_out_cubic   // For smooth entrances
ease_out_expo    // For dramatic reveals
sharp_ease_in    // For fast exits
```

### Performance Rules
- Maximum 8 concurrent animations per frame
- Motion blur only on elements moving > 200px/second
- Reduce motion fallback for all animated elements

---

## RENDERER CONTRACT

SpecRenderer guarantees:
1. Deterministic output - same spec = same video every time
2. All animations complete before scene end
3. Safe margins respected on all aspect ratios
4. 60fps native support
5. Partial render capability for individual scenes

---

## EDITOR STATE MANAGEMENT

File: `src/components/scene-editor/hooks/useSceneEditor.ts`

State structure:
```typescript
{
  spec: EditableCinematicInfographicSpec | null,
  selectedSceneId: string | null,
  activeTab: 'script' | 'components' | 'design',
  previewMode: 'full' | 'scene',
  isPlaying: boolean,
  currentTime: number,
  versionHistory: { undoStack, redoStack },
  pendingSuggestion: AISuggestion | null
}
```

---

## EXTENSION POINTS

### Adding New Components
1. Add type to BlockTypeSchema in schemas
2. Implement component with `startFrame` prop
3. Add case in BlockRenderer switch statement
4. Add selection rule in componentSelectionEngine

### Adding New Style Presets
1. Add preset to visualStylePresets.ts
2. Define palette, typography, and motion defaults
3. Register preset in getStylePreset function

---

## TESTING SPECIFICATION

Test coverage requirements:
- All planner algorithms: 100% coverage
- Schema validation: 100% coverage
- Components: Visual regression tests
- Renderer: Integration tests with sample specs

Run tests: `npm test`

---

## ERROR RECOVERY

If you encounter invalid state:
1. Re-validate full spec against schema
2. Run quality gates to identify issues
3. Fall back to default component for unknown block types
4. Never crash - always render something usable

---

## INTERNAL CONTRACT

When modifying this system:
1. Never break backward compatibility with existing specs
2. All new features must pass quality gates
3. No visual element exists without a reason
4. All motion must serve information, not decoration
5. If it looks generic, it's a bug.
