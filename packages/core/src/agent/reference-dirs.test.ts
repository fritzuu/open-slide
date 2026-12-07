import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildTurnPrompt } from './prompt.ts';
import { expandHomeDir, normalizeReferenceDir, parseReferenceDirs } from './reference-dirs.ts';

let dir: string;
let dir2: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'open-slide-refdir-'));
  dir2 = await mkdtemp(path.join(tmpdir(), 'open-slide-refdir2-'));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
  await rm(dir2, { recursive: true, force: true });
});

describe('expandHomeDir', () => {
  it('expands leading tilde to home directory', () => {
    expect(expandHomeDir('~', '/Users/test')).toBe('/Users/test');
    expect(expandHomeDir('~/Coding-Project/app', '/Users/test')).toBe(
      path.join('/Users/test', 'Coding-Project/app'),
    );
    expect(expandHomeDir('/abs/path', '/Users/test')).toBe('/abs/path');
  });
});

describe('normalizeReferenceDir & parseReferenceDirs', () => {
  it('accepts existing directories and rejects files or missing paths', async () => {
    const file = path.join(dir, 'file.txt');
    await writeFile(file, 'hello');

    expect(normalizeReferenceDir(dir)).toBe(path.resolve(dir));
    expect(normalizeReferenceDir(file)).toBeNull();
    expect(normalizeReferenceDir(path.join(dir, 'nope'))).toBeNull();
    expect(normalizeReferenceDir('relative/path')).toBeNull();
  });

  it('parses both legacy string entries and read/readWrite objects, deduplicating by path', () => {
    const parsed = parseReferenceDirs([
      dir,
      `${dir}/`,
      { path: dir2, mode: 'readWrite' },
      { path: '/definitely-missing-xyz', mode: 'readWrite' },
      123,
    ]);
    expect(parsed).toEqual([
      { path: path.resolve(dir), mode: 'read' },
      { path: path.resolve(dir2), mode: 'readWrite' },
    ]);
  });
});

describe('buildTurnPrompt with referenceDirs', () => {
  it('distinguishes read-only and read-write directories in prompt context', () => {
    const prompt = buildTurnPrompt('Sync docs and build deck', {
      referenceDirs: [
        { path: '/Users/dev/readonly-app', mode: 'read' },
        { path: '/Users/dev/writable-app', mode: 'readWrite' },
      ],
    });
    expect(prompt).toContain(
      '<reference-dir mode="read-only">/Users/dev/readonly-app</reference-dir>',
    );
    expect(prompt).toContain('NEVER modify files inside these directories');
    expect(prompt).toContain(
      '<reference-dir mode="read-write">/Users/dev/writable-app</reference-dir>',
    );
    expect(prompt).toContain('READ & WRITE access');
  });

  it('includes referenceDirs alongside newDeck context', () => {
    const prompt = buildTurnPrompt('Build pitch deck', {
      slideId: 'untitled-1',
      newDeck: true,
      referenceDirs: [{ path: '/Users/dev/my-app', mode: 'read' }],
    });
    expect(prompt).toContain('create-slide');
    expect(prompt).toContain('<reference-dir mode="read-only">/Users/dev/my-app</reference-dir>');
  });
});
