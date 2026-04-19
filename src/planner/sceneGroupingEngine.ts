import type { EditableScenePlan, SceneSequence } from '../types/scene-editor';
import { NARRATIVE_JOB_NAMES } from '../types/scene-editor';

interface SequenceBoundary {
  scenes: EditableScenePlan[];
  narrative_role: string;
  startIndex: number;
  endIndex: number;
}

const ENERGY_BREAK_THRESHOLD = 3;
const MIN_SCENES_PER_SEQUENCE = 2;

export function detectSceneSequences(scenes: EditableScenePlan[]): SceneSequence[] {
  if (!scenes || scenes.length === 0) return [];

  const sequences: SceneSequence[] = [];

  const byNarrativeJob = groupByNarrativeJob(scenes);
  const energyBreaks = findEnergyBreaks(scenes);
  const boundaries = mergeBoundaries(byNarrativeJob, energyBreaks);

  boundaries.forEach((boundary, index) => {
    const firstScene = boundary.scenes[0];
    const lastScene = boundary.scenes[boundary.scenes.length - 1];
    const avgEnergy = calculateAverageEnergy(boundary.scenes);

    sequences.push({
      sequence_id: `seq_${index + 1}`,
      name: generateSequenceName(firstScene.narrative_job, avgEnergy, index + 1),
      narrative_role: boundary.narrative_role,
      energy_level: avgEnergy,
      scene_ids: boundary.scenes.map(s => s.scene_id),
      start_time: firstScene.start_time,
      end_time: lastScene.end_time,
    });
  });

  return sequences;
}

function groupByNarrativeJob(scenes: EditableScenePlan[]): SequenceBoundary[] {
  const boundaries: SequenceBoundary[] = [];
  let currentGroup: EditableScenePlan[] = [];
  let currentRole = '';

  scenes.forEach((scene, index) => {
    if (currentRole === '' || scene.narrative_job === currentRole) {
      currentGroup.push(scene);
      currentRole = scene.narrative_job;
    } else {
      if (currentGroup.length > 0) {
        boundaries.push({
          scenes: currentGroup,
          narrative_role: currentRole,
          startIndex: index - currentGroup.length,
          endIndex: index - 1,
        });
      }
      currentGroup = [scene];
      currentRole = scene.narrative_job;
    }
  });

  if (currentGroup.length > 0) {
    boundaries.push({
      scenes: currentGroup,
      narrative_role: currentRole,
      startIndex: scenes.length - currentGroup.length,
      endIndex: scenes.length - 1,
    });
  }

  return boundaries;
}

function findEnergyBreaks(scenes: EditableScenePlan[]): number[] {
  const breaks: number[] = [];

  for (let i = 1; i < scenes.length; i++) {
    const prevEnergy = scenes[i - 1].energy;
    const currEnergy = scenes[i].energy;
    const energyDiff = Math.abs(currEnergy - prevEnergy);

    if (energyDiff >= ENERGY_BREAK_THRESHOLD) {
      breaks.push(i);
    }
  }

  return breaks;
}

function mergeBoundaries(
  narrativeBoundaries: SequenceBoundary[],
  energyBreaks: number[]
): SequenceBoundary[] {
  if (energyBreaks.length === 0) return narrativeBoundaries;

  const merged: SequenceBoundary[] = [];
  let currentStart = 0;

  narrativeBoundaries.forEach((boundary) => {
    const relevantBreaks = energyBreaks.filter(
      b => b > currentStart && b <= boundary.endIndex
    );

    if (relevantBreaks.length === 0 || boundary.scenes.length <= MIN_SCENES_PER_SEQUENCE) {
      merged.push(boundary);
    } else {
      let subStart = currentStart;

      relevantBreaks.forEach((breakPoint, i) => {
        const subScenes = boundary.scenes.filter(
          (_, idx) => idx + currentStart >= subStart && idx + currentStart < breakPoint
        );

        if (subScenes.length > 0) {
          merged.push({
            scenes: subScenes,
            narrative_role: boundary.narrative_role,
            startIndex: subStart,
            endIndex: breakPoint - 1,
          });
        }

        const afterBreakScenes = boundary.scenes.filter(
          (_, idx) => idx + currentStart >= breakPoint
        );

        if (afterBreakScenes.length > 0 && i === relevantBreaks.length - 1) {
          merged.push({
            scenes: afterBreakScenes,
            narrative_role: boundary.narrative_role,
            startIndex: breakPoint,
            endIndex: currentStart + boundary.scenes.length - 1,
          });
        }

        subStart = breakPoint;
      });
    }

    currentStart += boundary.scenes.length;
  });

  return merged;
}

function generateSequenceName(narrativeJob: string, avgEnergy: number, _index: number): string {
  const jobName = NARRATIVE_JOB_NAMES[narrativeJob as keyof typeof NARRATIVE_JOB_NAMES] || narrativeJob;
  
  const energyLabel = getEnergyLabel(avgEnergy);
  
  const actNumber = getActNumber(narrativeJob);
  
  return `${actNumber}: ${jobName} ${energyLabel}`;
}

function getEnergyLabel(energy: number): string {
  if (energy >= 8) return '(High Energy)';
  if (energy >= 5) return '(Medium)';
  if (energy >= 3) return '(Low Energy)';
  return '(Minimal)';
}

function getActNumber(narrativeJob: string): string {
  switch (narrativeJob) {
    case 'hook':
      return 'Act 1';
    case 'context':
    case 'problem':
      return 'Act 2';
    case 'mechanism':
    case 'evidence':
      return 'Act 3';
    case 'comparison':
    case 'implication':
      return 'Act 4';
    case 'takeaway':
    case 'cta':
      return 'Act 5';
    default:
      return 'Section';
  }
}

function calculateAverageEnergy(scenes: EditableScenePlan[]): number {
  if (scenes.length === 0) return 5;
  const sum = scenes.reduce((acc, s) => acc + s.energy, 0);
  return Math.round(sum / scenes.length);
}

export function getSequenceForScene(
  sequences: SceneSequence[],
  sceneId: string
): SceneSequence | undefined {
  return sequences.find(seq => seq.scene_ids.includes(sceneId));
}

export function getSceneIndexInSequence(
  sequences: SceneSequence[],
  sceneId: string
): { sequenceIndex: number; sceneIndex: number } | undefined {
  for (let i = 0; i < sequences.length; i++) {
    const seq = sequences[i];
    const sceneIndex = seq.scene_ids.indexOf(sceneId);
    if (sceneIndex !== -1) {
      return { sequenceIndex: i, sceneIndex };
    }
  }
  return undefined;
}

export function reorderScenes(
  scenes: EditableScenePlan[],
  fromIndex: number,
  toIndex: number
): EditableScenePlan[] {
  const result = [...scenes];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return recalculateSceneTimings(result);
}

export function recalculateSceneTimings(
  scenes: EditableScenePlan[]
): EditableScenePlan[] {
  let currentTime = 0;
  
  return scenes.map((scene) => {
    const duration = scene.duration;
    const startTime = currentTime;
    const endTime = currentTime + duration;
    currentTime = endTime;
    
    return {
      ...scene,
      start_time: startTime,
      end_time: endTime,
      audio_timestamp_start: startTime,
      audio_timestamp_end: endTime,
    };
  });
}

export function splitScene(
  scene: EditableScenePlan,
  splitAt: number
): [EditableScenePlan, EditableScenePlan] {
  const scene1Duration = splitAt - scene.start_time;
  const scene2Duration = scene.end_time - splitAt;

  const scene1: EditableScenePlan = {
    ...scene,
    scene_id: `${scene.scene_id}_a`,
    start_time: scene.start_time,
    end_time: splitAt,
    duration: scene1Duration,
    audio_timestamp_end: splitAt,
  };

  const scene2: EditableScenePlan = {
    ...scene,
    scene_id: `${scene.scene_id}_b`,
    start_time: splitAt,
    end_time: scene.end_time,
    duration: scene2Duration,
    audio_timestamp_start: splitAt,
    narrative_job: 'continuation',
  };

  return [scene1, scene2];
}

export function mergeScenes(
  scene1: EditableScenePlan,
  scene2: EditableScenePlan
): EditableScenePlan {
  return {
    ...scene1,
    scene_id: scene1.scene_id.replace(/_[ab]$/, ''),
    end_time: scene2.end_time,
    duration: scene2.end_time - scene1.start_time,
    audio_timestamp_end: scene2.audio_timestamp_end,
    blocks: [...scene1.blocks, ...scene2.blocks],
    is_modified: true,
  };
}
