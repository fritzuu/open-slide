import { describe, expect, it, vi } from 'vitest';

const fixture = vi.hoisted(() => ({
  runNodeScript: vi.fn(() => ({
    done: Promise.resolve({ code: 0, output: '', timedOut: false }),
  })),
}));

vi.mock('electron', () => ({ app: { getAppPath: () => '/app' } }));
vi.mock('./process', () => ({
  run: vi.fn(),
  runNodeScript: fixture.runNodeScript,
}));

const { syncSkills } = await import('./workspace');

describe('syncSkills', () => {
  it('passes a 60 second timeout to runNodeScript', async () => {
    fixture.runNodeScript.mockClear();

    const result = await syncSkills('/workspace', {}, () => {});

    expect(result).toEqual({ ok: true });
    expect(fixture.runNodeScript).toHaveBeenCalledWith(
      expect.any(String),
      ['sync:skills'],
      expect.objectContaining({ cwd: '/workspace', timeoutMs: 60_000 }),
    );
  });
});
