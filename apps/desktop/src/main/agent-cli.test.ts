import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fixture = vi.hoisted(() => ({
  base: '',
  appPath: '',
  userData: '',
  tarballGate: null as (() => void) | null,
  chunk1: Buffer.from('chunk-one-bytes'),
  chunk2: Buffer.from('chunk-two-bytes'),
}));

vi.mock('electron', () => ({
  app: {
    getAppPath: () => fixture.appPath,
    getPath: () => fixture.userData,
  },
  net: {
    fetch: vi.fn(async (url: string) => {
      const payload = Buffer.concat([fixture.chunk1, fixture.chunk2]);
      const sha512 = createHash('sha512').update(payload).digest('base64');
      if (!url.endsWith('.tgz')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            dist: {
              tarball: 'https://registry.npmjs.org/@anthropic-ai/claude.tgz',
              integrity: `sha512-${sha512}`,
            },
          }),
        };
      }
      const stream = new Readable({ read() {} });
      stream.push(fixture.chunk1);
      fixture.tarballGate = () => {
        stream.push(fixture.chunk2);
        stream.push(null);
      };
      return {
        ok: true,
        status: 200,
        headers: { get: (k: string) => (k === 'content-length' ? String(payload.length) : null) },
        body: Readable.toWeb(stream),
      };
    }),
  },
}));

vi.mock('./process', () => ({
  windowsTool: (exe: string) => exe,
  run: (_cmd: string, args: string[]) => {
    const into = args[args.indexOf('-C') + 1];
    const pkgDir = path.join(into, 'package');
    mkdirSync(pkgDir, { recursive: true });
    writeFileSync(
      path.join(pkgDir, process.platform === 'win32' ? 'claude.exe' : 'claude'),
      '#!/bin/sh\n',
    );
    return {
      done: Promise.resolve({ code: 0, output: '', timedOut: false }),
      terminate: async () => {},
    };
  },
}));

describe('installCli coalesced progress', () => {
  beforeEach(() => {
    fixture.tarballGate = null;
    fixture.base = mkdtempSync(path.join(tmpdir(), 'open-slide-agent-cli-'));
    fixture.appPath = path.join(fixture.base, 'app');
    fixture.userData = path.join(fixture.base, 'userData');
    const platform = `${process.platform}-${process.arch}`;
    const sdkDir = path.join(fixture.appPath, 'node_modules', '@anthropic-ai', 'claude-agent-sdk');
    mkdirSync(sdkDir, { recursive: true });
    writeFileSync(
      path.join(sdkDir, 'package.json'),
      JSON.stringify({
        name: '@anthropic-ai/claude-agent-sdk',
        optionalDependencies: {
          [`@anthropic-ai/claude-agent-sdk-${platform}`]: '1.2.3',
        },
      }),
    );
  });

  afterEach(() => {
    rmSync(fixture.base, { recursive: true, force: true });
    vi.resetModules();
  });

  it('replays latest progress and streams subsequent updates to a coalesced caller', async () => {
    const { installCli } = await import('./agent-cli');
    const firstUpdates: { received: number; total: number | null }[] = [];
    const secondUpdates: { received: number; total: number | null }[] = [];

    const first = installCli('claude', (p) => firstUpdates.push(p));
    await vi.waitFor(() => expect(firstUpdates.length).toBeGreaterThan(0));

    const second = installCli('claude', (p) => secondUpdates.push(p));
    expect(secondUpdates.length).toBe(1);
    expect(secondUpdates[0]).toEqual(firstUpdates.at(-1));

    fixture.tarballGate?.();
    await Promise.all([first, second]);

    const total = fixture.chunk1.length + fixture.chunk2.length;
    expect(secondUpdates.at(-1)).toEqual({ received: total, total });
  });

  it('isolates throwing progress listeners from sibling listeners and the shared install', async () => {
    const { installCli } = await import('./agent-cli');
    const siblingUpdates: { received: number; total: number | null }[] = [];

    const first = installCli('claude', () => {
      throw new Error('listener boom');
    });
    await vi.waitFor(() => expect(fixture.tarballGate).not.toBeNull());

    const second = installCli('claude', (p) => siblingUpdates.push(p));
    const third = installCli('claude', () => {
      throw new Error('replay boom');
    });

    fixture.tarballGate?.();
    await expect(Promise.all([first, second, third])).resolves.toEqual([
      undefined,
      undefined,
      undefined,
    ]);

    const total = fixture.chunk1.length + fixture.chunk2.length;
    expect(siblingUpdates.at(-1)).toEqual({ received: total, total });
  });
});
