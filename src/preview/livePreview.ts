import type { Phase } from '../meta/useEmbeddedSignup';

export const DEFAULT_COMPANY_NAME = 'Tu Empresa';

export type StoryStage = 1 | 2 | 3;

export const STORY_DURATION_MS: Record<StoryStage, number> = {
  1: 2200,
  2: 3200,
  3: 5000,
};

export function flowStoryStage(phase: Phase): StoryStage | null {
  if (phase === 'preparing') return 1;
  if (phase === 'awaiting_meta' || phase === 'submitting') return 2;
  if (phase === 'success' || phase === 'preview') return 3;
  return null;
}

export function nextStoryStage(stage: StoryStage): StoryStage {
  if (stage === 1) return 2;
  if (stage === 2) return 3;
  return 1;
}

export function storyRailStates(stage: StoryStage, mode: RailMode): [RailStepState, RailStepState, RailStepState] {
  if (mode === 'error') return ['bad', 'pending', 'pending'];
  if (mode === 'connected') return ['done', 'done', 'done'];
  return [0, 1, 2].map((index) => {
    if (index < stage - 1) return 'done';
    if (index === stage - 1) return 'current';
    return 'pending';
  }) as [RailStepState, RailStepState, RailStepState];
}

export type RailMode = 'idle' | 'connecting' | 'connected' | 'error';
export type RailStepState = 'pending' | 'current' | 'done' | 'bad';

export function displayCompanyName(value: string): string {
  const trimmed = value.replace(/\s+/g, ' ').trim();
  return trimmed || DEFAULT_COMPANY_NAME;
}

function letterOf(word: string): string {
  const plain = word.normalize('NFD').replace(/\p{M}/gu, '');
  const match = plain.match(/\p{L}/u);
  return (match?.[0] ?? 'A').toLocaleUpperCase('es');
}

export function companyInitials(value: string): string {
  const words = displayCompanyName(value).split(' ').filter(Boolean);
  if (words.length >= 2) return `${letterOf(words[0])}${letterOf(words[1])}`;
  const plain = words[0].normalize('NFD').replace(/\p{M}/gu, '');
  const letters = [...plain].filter((char) => /\p{L}/u.test(char));
  return (letters.slice(0, 2).join('') || 'A').toLocaleUpperCase('es');
}

export function railModeFromPhase(phase: Phase): RailMode {
  switch (phase) {
    case 'preparing':
    case 'awaiting_meta':
    case 'submitting':
      return 'connecting';
    case 'success':
    case 'preview':
      return 'connected';
    case 'cancelled':
    case 'error':
    case 'popup_blocked':
    case 'sdk_error':
    case 'submit_error':
    case 'finished_without_code':
      return 'error';
    default:
      return 'idle';
  }
}

export function railStepStates(mode: RailMode): [RailStepState, RailStepState, RailStepState] {
  if (mode === 'connecting') return ['done', 'current', 'pending'];
  if (mode === 'connected') return ['done', 'done', 'done'];
  if (mode === 'error') return ['bad', 'pending', 'pending'];
  return ['current', 'pending', 'pending'];
}
