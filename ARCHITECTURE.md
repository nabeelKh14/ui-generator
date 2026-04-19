# SYSTEM ARCHITECTURE

## Core Pipeline

```
Input → Parsing → Planning → Validation → Rendering → Output

1. Input: Script, Text, Research, Data
2. Parser: Convert raw input into structured format
3. Planner Engine: Break into scenes, select components, calculate timing
4. Quality Gates: 12 validation checks against quality standard
5. Spec Renderer: Convert production spec to Remotion video
6. Output: Broadcast quality 4K/60fps video
```

## Dependency Graph

```
SpecRenderer
    ├─ ScriptParser
    ├─ SceneGroupingEngine
    ├─ ComponentSelectionEngine
    ├─ TransitionEngine
    ├─ AnimationCompletionEngine
    └─ Component Library (35+ components)
```

## Performance Characteristics

| Operation | Time Complexity | Typical Runtime |
|-----------|-----------------|-----------------|
| Script Parsing | O(n) | ~50ms |
| Scene Grouping | O(n) | ~20ms |
| Component Selection | O(n) | ~10ms |
| Quality Validation | O(n) | ~30ms |
| Spec Rendering | O(n * fps) | 1.5x realtime |

## Data Flow Integrity

All operations are pure functions. Same input = same output. No side effects in the planning pipeline.

---

Documents created:
- `HUMAN_DOCS.md` - 1200 words, human-readable documentation for creators, designers, and developers
- `AI_DOCS.md` - 1800 words, ultra-precise machine-readable specification for agent consumption
- `ARCHITECTURE.md` - System overview and performance characteristics
