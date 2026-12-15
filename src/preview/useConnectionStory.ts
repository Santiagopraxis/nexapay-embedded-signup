import { useEffect, useState } from 'react';
import type { Phase } from '../meta/useEmbeddedSignup';
import {
  flowStoryStage,
  nextStoryStage,
  STORY_DURATION_MS,
  type StoryStage,
} from './livePreview';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduced;
}

export function useConnectionStory(phase: Phase, companyName: string, focused: boolean) {
  const reduced = usePrefersReducedMotion();
  const flow = flowStoryStage(phase);
  const pinned = focused || companyName.trim().length > 0;
  const [autoStage, setAutoStage] = useState<StoryStage>(1);
  const [picked, setPicked] = useState<StoryStage | null>(null);
  const [playId, setPlayId] = useState(0);

  const stage: StoryStage = flow ?? picked ?? (pinned || reduced ? 3 : autoStage);
  const held = Boolean(flow === 3 || reduced || (pinned && picked === null && stage === 3));

  useEffect(() => {
    setPlayId((current) => current + 1);
  }, [stage]);

  useEffect(() => {
    if (flow || reduced) return undefined;

    if (picked) {
      const timer = window.setTimeout(() => {
        if (pinned) {
          setPicked(null);
          return;
        }
        setAutoStage(nextStoryStage(picked));
        setPicked(null);
      }, STORY_DURATION_MS[picked]);
      return () => window.clearTimeout(timer);
    }

    if (pinned) return undefined;

    const timer = window.setTimeout(() => {
      setAutoStage((current) => nextStoryStage(current));
    }, STORY_DURATION_MS[autoStage]);
    return () => window.clearTimeout(timer);
  }, [autoStage, flow, picked, pinned, reduced]);

  const select = (next: StoryStage) => {
    if (flow) return;
    setAutoStage(next);
    setPicked(next);
  };

  const holdPhone = () => {
    setPicked(null);
  };

  return {
    stage,
    select,
    holdPhone,
    duration: STORY_DURATION_MS[stage],
    playId,
    held,
    reduced,
  };
}
