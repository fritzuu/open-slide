import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ProviderEvent } from '../provider.ts';
import {
  agyEffort,
  agyPermissionArgs,
  buildAgyArgs,
  createAgyMapper,
  parseAgyModels,
  parseJwtEmail,
  readAgyAccount,
} from './agy.ts';

describe('parseAgyModels', () => {
  it('strips spinner frames and parses id/label rows', () => {
    const raw = [
      '\r⠋ Fetching available models...\r⠙ Fetching available models...\rgemini-4-neon-high             Gemini 4 Neon (High)',
      'gemini-4-neon-medium\tGemini 4 Neon (Medium)',
      'claude-opus-5-5-high           Claude Opus 5.5 (High)',
      'gemini-4-neon-high             Duplicate Should Be Skipped',
      'not a valid row',
    ].join('\n');

    expect(parseAgyModels(raw)).toEqual([
      {
        id: 'gemini-4-neon-high',
        label: 'Gemini 4 Neon (High)',
        efforts: ['low', 'medium', 'high', 'xhigh', 'max'],
      },
      {
        id: 'gemini-4-neon-medium',
        label: 'Gemini 4 Neon (Medium)',
        efforts: ['low', 'medium', 'high', 'xhigh', 'max'],
      },
      {
        id: 'claude-opus-5-5-high',
        label: 'Claude Opus 5.5 (High)',
        efforts: ['low', 'medium', 'high', 'xhigh', 'max'],
      },
    ]);
  });
});

describe('agyPermissionArgs and agyEffort', () => {
  it('maps permission modes to agy CLI flags', () => {
    expect(agyPermissionArgs('supervised')).toEqual(['--mode', 'plan']);
    expect(agyPermissionArgs('acceptEdits')).toEqual(['--mode', 'accept-edits']);
    expect(agyPermissionArgs('auto')).toEqual(['--mode', 'auto']);
    expect(agyPermissionArgs('fullAccess')).toEqual(['--dangerously-skip-permissions']);
  });

  it('clamps minimal effort to low', () => {
    expect(agyEffort('minimal')).toBe('low');
    expect(agyEffort('high')).toBe('high');
    expect(agyEffort(null)).toBeNull();
  });
});

describe('buildAgyArgs', () => {
  it('attaches prompt to --print= and includes system prompt on first turn', () => {
    const args = buildAgyArgs({
      prompt: 'Create intro slide',
      systemPromptAppend: 'SYS',
      resume: null,
      model: 'gemini-4-neon-medium',
      effort: 'high',
      permissionMode: 'auto',
      referenceDirs: [
        { path: '/Users/dev/app-a', mode: 'read' },
        { path: '/Users/dev/app-b', mode: 'readWrite' },
      ],
    });

    expect(args).toEqual([
      '--output-format',
      'stream-json',
      '--mode',
      'auto',
      '--add-dir',
      '/Users/dev/app-a',
      '--add-dir',
      '/Users/dev/app-b',
      '--model',
      'gemini-4-neon-medium',
      '--effort',
      'high',
      '--print=SYS\n\nCreate intro slide',
    ]);
  });

  it('uses --resume and omits system prompt on follow-up turns', () => {
    const args = buildAgyArgs({
      prompt: 'Make title bigger',
      systemPromptAppend: 'SYS',
      resume: 'conv-123',
      model: null,
      effort: null,
      permissionMode: 'fullAccess',
    });

    expect(args).toEqual([
      '--output-format',
      'stream-json',
      '--dangerously-skip-permissions',
      '--resume',
      'conv-123',
      '--print=Make title bigger',
    ]);
  });
});

describe('createAgyMapper', () => {
  it('maps init, tool calls, streamed text, and result events', () => {
    const events: ProviderEvent[] = [];
    const mapper = createAgyMapper('/ws', (e) => events.push(e));

    mapper.handle({ event: 'init', conversation_id: 'conv-1' });
    // Thinking-only step without text_delta should not create an assistant item.
    mapper.handle({
      event: 'step_update',
      step_update: {
        conversation_id: 'conv-1',
        step_index: 1,
        state: 'DONE',
        step_type: 'agent_response',
      },
    });
    mapper.handle({
      event: 'step_update',
      step_update: {
        conversation_id: 'conv-1',
        step_index: 2,
        state: 'ACTIVE',
        step_type: 'tool',
        tool_name: 'replace_file_content',
        tool_info: {
          name: 'replace_file_content',
          parameters: { TargetFile: '/ws/slides/intro/index.tsx' },
        },
      },
    });
    mapper.handle({
      event: 'step_update',
      step_update: {
        conversation_id: 'conv-1',
        step_index: 2,
        state: 'DONE',
        step_type: 'tool',
        tool_name: 'replace_file_content',
      },
    });
    mapper.handle({
      event: 'step_update',
      step_update: {
        conversation_id: 'conv-1',
        step_index: 3,
        state: 'ACTIVE',
        step_type: 'agent_response',
        text_delta: 'Updated ',
      },
    });
    mapper.handle({
      event: 'step_update',
      step_update: {
        conversation_id: 'conv-1',
        step_index: 3,
        state: 'DONE',
        step_type: 'agent_response',
        text_delta: 'slide.',
      },
    });
    mapper.handle({
      event: 'result',
      result: {
        conversation_id: 'conv-1',
        status: 'SUCCESS',
        duration_seconds: 2.5,
      },
    });

    expect(mapper.resultSeen).toBe(true);
    expect(events.map((e) => e.type)).toEqual([
      'session-id',
      'tool-start',
      'tool-end',
      'text-start',
      'text-delta',
      'text-delta',
      'text-end',
      'result',
    ]);
    expect(events[1]).toMatchObject({
      type: 'tool-start',
      name: 'replace_file_content',
      title: 'Edit',
      detail: 'slides/intro/index.tsx',
    });
    expect(events[2]).toMatchObject({ type: 'tool-end', ok: true });
    expect(events[7]).toEqual({ type: 'result', durationMs: 2500, costUsd: null });
  });

  it('extracts tagged questions block on agent_response completion', () => {
    const events: ProviderEvent[] = [];
    const mapper = createAgyMapper('/ws', (e) => events.push(e));
    const reply = [
      'Before I draft the deck:',
      '<open-slide-questions>',
      JSON.stringify([
        {
          header: 'Tone',
          question: 'What tone?',
          options: [{ label: 'Technical' }, { label: 'Executive' }],
          multiSelect: false,
        },
      ]),
      '</open-slide-questions>',
    ].join('\n');

    mapper.handle({
      event: 'step_update',
      step_update: {
        step_index: 1,
        state: 'DONE',
        step_type: 'agent_response',
        text_delta: reply,
      },
    });

    const textEnd = events.find((e) => e.type === 'text-end');
    const questions = events.find((e) => e.type === 'questions');
    expect(textEnd).toMatchObject({ type: 'text-end', text: 'Before I draft the deck:' });
    expect(questions).toMatchObject({
      type: 'questions',
      questions: [{ header: 'Tone', question: 'What tone?' }],
    });
  });

  it('emits error when result status is not SUCCESS', () => {
    const events: ProviderEvent[] = [];
    const mapper = createAgyMapper('/ws', (e) => events.push(e));

    mapper.handle({
      event: 'result',
      result: { status: 'FAILED', error: 'Quota exceeded', duration_seconds: 1.2 },
    });

    expect(events).toEqual([
      { type: 'error', text: 'Quota exceeded' },
      { type: 'result', durationMs: 1200, costUsd: null },
    ]);
  });
});

function fakeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.sig`;
}

describe('parseJwtEmail & readAgyAccount', () => {
  it('extracts email from JWT payload and handles malformed tokens', () => {
    expect(parseJwtEmail(fakeJwt({ email: 'user@example.com', name: 'Test User' }))).toBe(
      'user@example.com',
    );
    expect(parseJwtEmail(fakeJwt({ name: 'Fallback Name' }))).toBe('Fallback Name');
    expect(parseJwtEmail('not-a-jwt')).toBeNull();
    expect(parseJwtEmail('a.!!!.c')).toBeNull();
  });

  it('reads active account from antigravity-oauth-token in home dir', () => {
    const tmp = mkdtempSync(path.join(os.tmpdir(), 'agy-acct-'));
    try {
      expect(readAgyAccount(tmp)).toBeNull();

      const cliDir = path.join(tmp, '.gemini', 'antigravity-cli');
      mkdirSync(cliDir, { recursive: true });
      writeFileSync(
        path.join(cliDir, 'antigravity-oauth-token'),
        JSON.stringify({ id_token: fakeJwt({ email: 'alt-account@gmail.com' }) }),
      );
      expect(readAgyAccount(tmp)).toBe('alt-account@gmail.com');

      writeFileSync(
        path.join(cliDir, 'antigravity-oauth-token'),
        JSON.stringify({ id_token_email: 'refreshed-account@gmail.com' }),
      );
      expect(readAgyAccount(tmp)).toBe('refreshed-account@gmail.com');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
