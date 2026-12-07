import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AgentReferenceDir, AgentReferenceDirMode } from './types.ts';

const MAX_REFERENCE_DIRS = 8;
const PICKER_TIMEOUT_MS = 2 * 60 * 1000;

export function isReferenceDirMode(value: unknown): value is AgentReferenceDirMode {
  return value === 'read' || value === 'readWrite';
}

export function expandHomeDir(raw: string, homeDir = os.homedir()): string {
  const trimmed = raw.trim();
  if (trimmed === '~') return homeDir;
  if (trimmed.startsWith('~/') || trimmed.startsWith('~\\')) {
    return path.join(homeDir, trimmed.slice(2));
  }
  return trimmed;
}

export function normalizeReferenceDir(raw: unknown, homeDir = os.homedir()): string | null {
  if (typeof raw !== 'string') return null;
  const expanded = expandHomeDir(raw, homeDir);
  if (!expanded || !path.isAbsolute(expanded)) return null;
  const resolved = path.resolve(expanded);
  try {
    if (!statSync(resolved, { throwIfNoEntry: false })?.isDirectory()) return null;
    return resolved;
  } catch {
    return null;
  }
}

export function parseReferenceDirs(raw: unknown, homeDir = os.homedir()): AgentReferenceDir[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const dirs: AgentReferenceDir[] = [];
  for (const entry of raw) {
    if (dirs.length >= MAX_REFERENCE_DIRS) break;
    let rawPath: unknown;
    let mode: AgentReferenceDirMode = 'read';
    if (typeof entry === 'string') {
      rawPath = entry;
    } else if (entry && typeof entry === 'object') {
      const r = entry as Record<string, unknown>;
      rawPath = r.path;
      if (isReferenceDirMode(r.mode)) mode = r.mode;
    } else {
      continue;
    }
    const normalized = normalizeReferenceDir(rawPath, homeDir);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    dirs.push({ path: normalized, mode });
  }
  return dirs;
}

export function pickDirectoryNative(): Promise<{ path: string | null; supported: boolean }> {
  if (process.platform !== 'darwin') {
    return Promise.resolve({ path: null, supported: false });
  }
  return new Promise((resolve) => {
    let stdout = '';
    const script = 'POSIX path of (choose folder with prompt "Select project folder for context")';
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn('osascript', ['-e', script], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch {
      resolve({ path: null, supported: false });
      return;
    }

    const timer = setTimeout(() => {
      child.kill();
      resolve({ path: null, supported: true });
    }, PICKER_TIMEOUT_MS);

    child.stdout?.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });
    child.on('error', () => {
      clearTimeout(timer);
      resolve({ path: null, supported: false });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        resolve({ path: null, supported: true });
        return;
      }
      resolve({ path: normalizeReferenceDir(stdout), supported: true });
    });
  });
}
