import type { AIPrompt, EditableScenePlan, SceneContext, NarrativeJob, EnergyLevel } from '../types/scene-editor';
import { DEFAULT_USER_PROMPTS } from '../types/scene-editor';

const STORAGE_KEY = 'scene_editor_ai_prompts';

export function getDynamicPrompts(
  scene: EditableScenePlan,
  context: SceneContext
): AIPrompt[] {
  const prompts: AIPrompt[] = [];

  const sceneTypePrompts = SCENE_TYPE_PROMPTS[scene.narrative_job as NarrativeJob];
  if (sceneTypePrompts) {
    prompts.push(...sceneTypePrompts);
  }

  const energyPrompts = getEnergyBasedPrompts(scene.energy as EnergyLevel);
  prompts.push(...energyPrompts);

  if (context.previous) {
    prompts.push({
      id: 'contrast_prev',
      label: 'Contrast with previous',
      prompt: `Create strong visual contrast with the previous scene: "${context.previous.visual_summary}". Use different layout, colors, or motion style.`,
      icon: '⚡',
      sceneTypes: [scene.narrative_job],
      energyRange: [1, 10],
      enabled: true,
    });
  }

  if (context.next) {
    prompts.push({
      id: 'prepare_next',
      label: 'Bridge to next scene',
      prompt: `Prepare for smooth transition to next scene: "${context.next.visual_summary}". Consider pacing and visual lead-in.`,
      icon: '🔗',
      sceneTypes: [scene.narrative_job],
      energyRange: [1, 10],
      enabled: true,
    });
  }

  if (scene.blocks.length > 3) {
    prompts.push({
      id: 'simplify',
      label: 'Simplify composition',
      prompt: 'Reduce visual complexity. Focus on the most impactful elements. Consider removing or combining some blocks.',
      icon: '✨',
      sceneTypes: [scene.narrative_job],
      energyRange: [1, 10],
      enabled: true,
    });
  }

  if (scene.blocks.length < 2) {
    prompts.push({
      id: 'add_elements',
      label: 'Add visual depth',
      prompt: 'Add supporting visual elements to create more visual interest and depth.',
      icon: '🎯',
      sceneTypes: [scene.narrative_job],
      energyRange: [1, 10],
      enabled: true,
    });
  }

  const userPrompts = loadUserPrompts();
  prompts.push(...userPrompts.filter(p => p.enabled));

  return prompts.filter(p => {
    const matchesType = p.sceneTypes.includes('all') || p.sceneTypes.includes(scene.narrative_job);
    const matchesEnergy = scene.energy >= p.energyRange[0] && scene.energy <= p.energyRange[1];
    return matchesType && matchesEnergy;
  });
}

function getEnergyBasedPrompts(energy: EnergyLevel): AIPrompt[] {
  const prompts: AIPrompt[] = [];

  if (energy <= 3) {
    prompts.push(
      {
        id: 'add_energy',
        label: 'Add more energy',
        prompt: 'Increase visual energy and motion. Add dynamic elements while maintaining the message.',
        icon: '🔥',
        sceneTypes: ['all'],
        energyRange: [1, 3],
        enabled: true,
      },
      {
        id: 'calm_intensity',
        label: 'Deepen calm',
        prompt: 'Embrace the minimal energy. Use subtle animations, whitespace, and typography to create impact.',
        icon: '🧘',
        sceneTypes: ['all'],
        energyRange: [1, 3],
        enabled: true,
      }
    );
  }

  if (energy >= 4 && energy <= 6) {
    prompts.push(
      {
        id: 'punchier',
        label: 'Make it punchier',
        prompt: 'Increase visual impact. Add bold typography, sharper transitions, or stronger contrast.',
        icon: '💪',
        sceneTypes: ['all'],
        energyRange: [4, 6],
        enabled: true,
      },
      {
        id: 'calmer',
        label: 'Soften it down',
        prompt: 'Reduce intensity. Use smoother animations, softer colors, and more breathing room.',
        icon: '🌊',
        sceneTypes: ['all'],
        energyRange: [4, 6],
        enabled: true,
      }
    );
  }

  if (energy >= 7) {
    prompts.push(
      {
        id: 'control_energy',
        label: 'Control the chaos',
        prompt: 'High energy scene - ensure it does not become overwhelming. Use focused motion and clear focal points.',
        icon: '🎬',
        sceneTypes: ['all'],
        energyRange: [7, 10],
        enabled: true,
      },
      {
        id: 'explode',
        label: 'Go full power',
        prompt: 'Embrace maximum energy. Add more dynamic elements, faster motion, and bolder visuals.',
        icon: '🚀',
        sceneTypes: ['all'],
        energyRange: [7, 10],
        enabled: true,
      }
    );
  }

  return prompts;
}

const SCENE_TYPE_PROMPTS: Record<NarrativeJob, AIPrompt[]> = {
  hook: [
    {
      id: 'kinetic_hook',
      label: 'Explosive entrance',
      prompt: 'Create an attention-grabbing opening. Use explosive kinetic typography, particle effects, or unexpected reveals.',
      icon: '💥',
      sceneTypes: ['hook'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'mystery_hook',
      label: 'Add mystery',
      prompt: 'Create intrigue with mysterious visual elements, obscured text, or hint-at reveals.',
      icon: '🔮',
      sceneTypes: ['hook'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'question_hook',
      label: 'Pose a question',
      prompt: 'Lead with a compelling question in bold typography. Build anticipation for the answer.',
      icon: '❓',
      sceneTypes: ['hook'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  context: [
    {
      id: 'world_building',
      label: 'Build the world',
      prompt: 'Establish context with maps, timelines, or system diagrams. Help viewers understand the setting.',
      icon: '🌍',
      sceneTypes: ['context'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'stakes_context',
      label: 'Raise the stakes',
      prompt: 'Emphasize why this context matters. Add visual weight to implications.',
      icon: '⚖️',
      sceneTypes: ['context'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  problem: [
    {
      id: 'dramatic_problem',
      label: 'Make it dramatic',
      prompt: 'Heighten the drama of the problem. Use tension-building visuals, warning colors, or alarming stats.',
      icon: '⚠️',
      sceneTypes: ['problem'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'clarify_problem',
      label: 'Clarify the issue',
      prompt: 'Make the problem crystal clear. Use simple visuals, direct language, and strong contrast.',
      icon: '🎯',
      sceneTypes: ['problem'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  mechanism: [
    {
      id: 'step_by_step',
      label: 'Show the process',
      prompt: 'Break down the mechanism into clear steps. Use numbered sequences, arrows, or flow diagrams.',
      icon: '⚙️',
      sceneTypes: ['mechanism'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'simplify_mechanism',
      label: 'Simplify explanation',
      prompt: 'Distill complexity into digestible visuals. Focus on the essential parts.',
      icon: '🔬',
      sceneTypes: ['mechanism'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  evidence: [
    {
      id: 'data_emphasis',
      label: 'Emphasize data',
      prompt: 'Strengthen data visualization. Use charts, stats, and comparisons to build credibility.',
      icon: '📊',
      sceneTypes: ['evidence'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'proof_visual',
      label: 'Add proof visuals',
      prompt: 'Include concrete evidence: graphs, expert quotes, before/after comparisons, or source citations.',
      icon: '✅',
      sceneTypes: ['evidence'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'tiered_evidence',
      label: 'Tier the evidence',
      prompt: 'Organize evidence from strongest to supporting. Use visual hierarchy.',
      icon: '🏗️',
      sceneTypes: ['evidence'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  comparison: [
    {
      id: 'side_by_side',
      label: 'Better comparison',
      prompt: 'Create clear visual comparison. Use split screen, dual charts, or before/after layouts.',
      icon: '⚖️',
      sceneTypes: ['comparison'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'vs_visual',
      label: 'Add VS element',
      prompt: 'Introduce a "versus" visual element. Highlight the contrast between options.',
      icon: '🎭',
      sceneTypes: ['comparison'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  implication: [
    {
      id: 'future_visual',
      label: 'Show implications',
      prompt: 'Visualize the future impact. Use timeline projections, growth charts, or scenario illustrations.',
      icon: '🔮',
      sceneTypes: ['implication'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'chain_reaction',
      label: 'Show cascade',
      prompt: 'Illustrate cause and effect. Show how one thing leads to another.',
      icon: '⛓️',
      sceneTypes: ['implication'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  takeaway: [
    {
      id: 'memorable_visual',
      label: 'Make it memorable',
      prompt: 'Create a memorable visual key takeaway. Use bold typography, iconic imagery, or emotional resonance.',
      icon: '💡',
      sceneTypes: ['takeaway'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'distill_key',
      label: 'Distill to key point',
      prompt: 'Focus on the single most important message. Remove distractions.',
      icon: '🎯',
      sceneTypes: ['takeaway'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
  cta: [
    {
      id: 'actionable_cta',
      label: 'Make it actionable',
      prompt: 'Include clear call-to-action. Use contrasting button styles, urgency elements, or next steps.',
      icon: '👉',
      sceneTypes: ['cta'],
      energyRange: [1, 10],
      enabled: true,
    },
    {
      id: 'inspiring_cta',
      label: 'Add inspiration',
      prompt: 'Inspire action with motivational visuals. Use uplifting colors, forward motion, or empowerment themes.',
      icon: '✨',
      sceneTypes: ['cta'],
      energyRange: [1, 10],
      enabled: true,
    },
  ],
};

export function loadUserPrompts(): AIPrompt[] {
  if (typeof window === 'undefined') return DEFAULT_USER_PROMPTS;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      return data.prompts || DEFAULT_USER_PROMPTS;
    }
  } catch (e) {
    console.error('Failed to load user prompts:', e);
  }

  return DEFAULT_USER_PROMPTS;
}

export function saveUserPrompts(prompts: AIPrompt[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        prompts,
        lastUpdated: Date.now(),
      })
    );
  } catch (e) {
    console.error('Failed to save user prompts:', e);
  }
}

export function addUserPrompt(prompt: Omit<AIPrompt, 'id' | 'isCustom'>): AIPrompt {
  const prompts = loadUserPrompts();
  const newPrompt: AIPrompt = {
    ...prompt,
    id: `custom_${Date.now()}`,
    isCustom: true,
  };
  prompts.push(newPrompt);
  saveUserPrompts(prompts);
  return newPrompt;
}

export function updateUserPrompt(id: string, updates: Partial<AIPrompt>): void {
  const prompts = loadUserPrompts();
  const index = prompts.findIndex(p => p.id === id);
  if (index !== -1) {
    prompts[index] = { ...prompts[index], ...updates };
    saveUserPrompts(prompts);
  }
}

export function deleteUserPrompt(id: string): void {
  const prompts = loadUserPrompts();
  const filtered = prompts.filter(p => p.id !== id && !p.isCustom);
  saveUserPrompts([...DEFAULT_USER_PROMPTS.filter(p => p.id !== id), ...filtered.filter(p => p.isCustom)]);
}

export function resetUserPrompts(): void {
  saveUserPrompts(DEFAULT_USER_PROMPTS);
}

export function buildReplanPrompt(
  scene: EditableScenePlan,
  context: SceneContext,
  customInstruction: string
): string {
  let prompt = `
You are a Motion Designer re-planning a single scene based on user feedback.

## Current Scene
- Scene ID: ${scene.scene_id}
- Narrative Job: ${scene.narrative_job}
- Energy Level: ${scene.energy}/10
- Duration: ${scene.duration}s
- Visual Prompt: ${scene.visual_prompt || scene.visual_summary}
- Audio Prompt: ${scene.audio_prompt || 'Not specified'}
`;

  if (context.previous) {
    prompt += `
## Previous Scene (for contrast)
- Type: ${context.previous.narrative_job}
- Energy: ${context.previous.energy}/10
- Visual: ${context.previous.visual_summary}
`;
  } else {
    prompt += `
## Previous Scene
This is the opening scene (no previous scene).
`;
  }

  if (context.next) {
    prompt += `
## Next Scene (for smooth transition)
- Type: ${context.next.narrative_job}
- Energy: ${context.next.energy}/10
- Visual: ${context.next.visual_summary}
`;
  } else {
    prompt += `
## Next Scene
This is the closing scene (no next scene).
`;
  }

  prompt += `
## User Instruction
${customInstruction}

## Current Blocks
${scene.blocks.map((b, i) => `${i + 1}. ${b.type} - ${b.reason_to_exist}`).join('\n')}

## Requirements
1. Maintain the core message and data integrity
2. Apply the user's instruction effectively
3. Ensure visual contrast with adjacent scenes where appropriate
4. Consider energy flow (prev: ${context.previous?.energy || 'N/A'} → current: ${scene.energy} → next: ${context.next?.energy || 'N/A'})
5. Output ONLY valid JSON matching EditableScenePlan schema
6. Animation completion times must be respected (counter: 2.5s, chart: 2.2s, timeline: 4s)

Return JSON with these exact fields:
- updated_scene: The modified scene (full scene object)
- diff: List of specific changes (array of {field, label, oldValue, newValue})
`;

  return prompt;
}
