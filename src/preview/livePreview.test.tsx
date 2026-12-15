/** @vitest-environment happy-dom */
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

afterEach(() => {
  cleanup();
});
import { App } from '../App';
import {
  companyInitials,
  displayCompanyName,
  flowStoryStage,
  nextStoryStage,
  railModeFromPhase,
  railStepStates,
  STORY_DURATION_MS,
  storyRailStates,
} from './livePreview';

describe('live WhatsApp preview model', () => {
  it('uses Tu Empresa until a company name is written', () => {
    expect(displayCompanyName('   ')).toBe('Tu Empresa');
    expect(companyInitials('')).toBe('TE');
  });

  it('builds initials from the typed company name', () => {
    expect(displayCompanyName('  Banco   Pacífico ')).toBe('Banco Pacífico');
    expect(companyInitials('Banco Pacífico')).toBe('BP');
    expect(companyInitials('Ándes')).toBe('AN');
  });

  it('maps the Meta flow onto the connection rail', () => {
    expect(railModeFromPhase('ready')).toBe('idle');
    expect(railStepStates('idle')).toEqual(['current', 'pending', 'pending']);
    expect(railModeFromPhase('awaiting_meta')).toBe('connecting');
    expect(railModeFromPhase('success')).toBe('connected');
    expect(railStepStates('connected')).toEqual(['done', 'done', 'done']);
    expect(railModeFromPhase('popup_blocked')).toBe('error');
  });

  it('times the connection story and syncs it with Meta', () => {
    expect(STORY_DURATION_MS).toEqual({ 1: 2200, 2: 3200, 3: 5000 });
    expect(nextStoryStage(1)).toBe(2);
    expect(nextStoryStage(3)).toBe(1);
    expect(flowStoryStage('preparing')).toBe(1);
    expect(flowStoryStage('awaiting_meta')).toBe(2);
    expect(flowStoryStage('submitting')).toBe(2);
    expect(flowStoryStage('success')).toBe(3);
    expect(flowStoryStage('ready')).toBeNull();
    expect(storyRailStates(2, 'idle')).toEqual(['done', 'current', 'pending']);
    expect(storyRailStates(3, 'connected')).toEqual(['done', 'done', 'done']);
  });
});

describe('company name input', () => {
  it('updates the live WhatsApp preview on every change', async () => {
    const user = userEvent.setup();
    render(<App />);

    const preview = screen.getAllByTestId('wa-company');
    expect(preview.some((node) => node.textContent === 'Tu Empresa')).toBe(true);

    const input = screen.getByRole('textbox', { name: /nombre de la empresa/i });
    await user.type(input, 'Banco Pacífico');

    expect(screen.getAllByTestId('wa-company').every((node) => node.textContent === 'Banco Pacífico')).toBe(true);
    expect(screen.getAllByTestId('wa-initials').every((node) => node.textContent === 'BP')).toBe(true);
  });

  it('jumps to the phone mockup when the company field is focused', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId('story-stage').getAttribute('data-stage')).toBe('1');
    await user.click(screen.getByRole('textbox', { name: /nombre de la empresa/i }));
    expect(screen.getByTestId('story-stage').getAttribute('data-stage')).toBe('3');
    expect(screen.getByTestId('story-phone').getAttribute('data-active')).toBe('true');
  });
});
