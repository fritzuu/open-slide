import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findSpawnableCli } from '../detect.ts';
import { extractQuestionBlock, TEXT_QUESTIONS_INSTRUCTION } from '../prompt.ts';
import {
  type AgentProvider,
  clipDetail,
  type ProviderEvent,
  type ProviderRunOptions,
  relativeToCwd,
} from '../provider.ts';
import { newId } from '../store.ts';
import type {
  AgentEffort,
  AgentModelOption,
  AgentPermissionMode,
  AgentReferenceDir,
} from '../types.ts';

const AGY_CLI_COMMAND = 'agy';
const AGY_EFFORTS: AgentEffort[] = ['low', 'medium', 'high', 'xhigh', 'max'];
const MODELS_TIMEOUT_MS = 10_000;
const KILL_GRACE_MS = 3_000;
const MAX_STDERR_CHARS = 4_000;

const AGY_DEFAULT_MODEL: AgentModelOption = {
  id: '',
  label: 'Default',
  efforts: AGY_EFFORTS,
};

// biome-ignore lint/suspicious/noControlCharactersInRegex: stripping ANSI escape sequences from CLI output
const ANSI_RE = /\x1b\[[0-9;?]*[A-Za-z]/g;

export function parseAgyModels(output: string): AgentModelOption[] {
  const models: AgentModelOption[] = [];
  const seen = new Set<string>();
  const normalized = output.replace(ANSI_RE, '').replace(/\r/g, '\n');

  for (const rawLine of normalized.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.includes('Fetching available models')) continue;
    const match = /^([a-z0-9][a-z0-9._-]*)(?:\t+|\s{2,})(.+)$/i.exec(line);
    if (!match) continue;
    const id = match[1];
    const label = match[2].trim();
    if (!id || !label || seen.has(id)) continue;
    seen.add(id);
    models.push({ id, label, efforts: AGY_EFFORTS });
  }

  return models;
}

const modelsCache = new Map<string, Promise<AgentModelOption[]>>();

function readAgyModels(): Promise<AgentModelOption[]> {
  const cli = findSpawnableCli(AGY_CLI_COMMAND);
  if (!cli) return Promise.resolve([AGY_DEFAULT_MODEL]);
  let cached = modelsCache.get(cli);
  if (!cached) {
    cached = fetchAgyModels(cli).then((models) =>
      models.length > 0 ? [AGY_DEFAULT_MODEL, ...models] : [AGY_DEFAULT_MODEL],
    );
    modelsCache.set(cli, cached);
  }
  return cached;
}

function fetchAgyModels(cli: string): Promise<AgentModelOption[]> {
  return new Promise((resolve) => {
    let out = '';
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(cli, ['models'], {
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });
    } catch {
      resolve([]);
      return;
    }
    const timer = setTimeout(() => {
      child.kill();
      resolve([]);
    }, MODELS_TIMEOUT_MS);

    child.stdout?.on('data', (chunk: Buffer) => {
      out += chunk.toString('utf8');
    });
    child.on('error', () => {
      clearTimeout(timer);
      resolve([]);
    });
    child.on('close', () => {
      clearTimeout(timer);
      resolve(parseAgyModels(out));
    });
  });
}

export function agyPermissionArgs(mode: AgentPermissionMode): string[] {
  switch (mode) {
    case 'supervised':
      return ['--mode', 'plan'];
    case 'acceptEdits':
      return ['--mode', 'accept-edits'];
    case 'auto':
      return ['--mode', 'auto'];
    case 'fullAccess':
      return ['--dangerously-skip-permissions'];
  }
}

export function agyEffort(effort: AgentEffort | null): Exclude<AgentEffort, 'minimal'> | null {
  if (!effort) return null;
  return effort === 'minimal' ? 'low' : effort;
}

export function buildAgyArgs(opts: {
  prompt: string;
  systemPromptAppend: string;
  resume: string | null;
  model: string | null;
  effort: AgentEffort | null;
  permissionMode: AgentPermissionMode;
  referenceDirs?: AgentReferenceDir[];
}): string[] {
  const args = ['--output-format', 'stream-json', ...agyPermissionArgs(opts.permissionMode)];
  for (const dir of opts.referenceDirs ?? []) {
    if (dir.path) args.push('--add-dir', dir.path);
  }
  if (opts.resume) args.push('--resume', opts.resume);
  if (opts.model) args.push('--model', opts.model);
  const effort = agyEffort(opts.effort);
  if (effort) args.push('--effort', effort);
  const input = opts.resume ? opts.prompt : `${opts.systemPromptAppend}\n\n${opts.prompt}`;
  args.push(`--print=${input}`);
  return args;
}

type AgyToolInfo = {
  name?: string;
  parameters?: Record<string, unknown>;
  output?: string;
  error?: string;
};

type AgyStepUpdate = {
  conversation_id?: string;
  step_index?: number;
  state?: string;
  step_type?: string;
  text_delta?: string;
  tool_name?: string;
  tool_info?: AgyToolInfo;
  error?: string;
};

type AgyResultPayload = {
  conversation_id?: string;
  status?: string;
  response?: string;
  duration_seconds?: number;
  error?: string;
  message?: string;
};

export type AgyStreamEvent = {
  event?: string;
  conversation_id?: string;
  step_update?: AgyStepUpdate;
  result?: AgyResultPayload;
  error?: string | { message?: string };
  message?: string;
};

function describeAgyTool(
  cwd: string,
  name: string,
  params: Record<string, unknown> | undefined,
): { title: string; detail: string | null } {
  const p = params ?? {};
  const fileDetail = (key: string) =>
    clipDetail(relativeToCwd(cwd, p[key]) ?? (typeof p[key] === 'string' ? p[key] : null));

  switch (name) {
    case 'run_command':
      return { title: 'Run command', detail: clipDetail(p.CommandLine) };
    case 'view_file':
    case 'read_file':
      return { title: 'Read', detail: fileDetail('Path') ?? fileDetail('AbsolutePath') };
    case 'write_to_file':
    case 'write_file':
      return { title: 'Write', detail: fileDetail('TargetFile') ?? fileDetail('Path') };
    case 'replace_file_content':
    case 'multi_replace_file_content':
    case 'edit_file':
    case 'sed_file':
      return { title: 'Edit', detail: fileDetail('TargetFile') ?? fileDetail('Path') };
    case 'list_dir':
      return { title: 'List', detail: fileDetail('DirectoryPath') };
    case 'find_by_name':
      return { title: 'Find', detail: clipDetail(p.Pattern ?? p.SearchDirectory) };
    case 'grep_search':
      return { title: 'Search', detail: clipDetail(p.Query) };
    case 'search_web':
      return { title: 'Web search', detail: clipDetail(p.query) };
    default:
      return { title: name, detail: clipDetail(params) };
  }
}

export function createAgyMapper(cwd: string, emit: (event: ProviderEvent) => void) {
  const textSteps = new Map<number, { id: string; buffer: string }>();
  const toolSteps = new Map<number, string>();
  let lastSessionId: string | null = null;
  let resultSeen = false;

  const emitSessionId = (id: unknown) => {
    if (typeof id === 'string' && id && id !== lastSessionId) {
      lastSessionId = id;
      emit({ type: 'session-id', id });
    }
  };

  const handleStep = (step: AgyStepUpdate) => {
    emitSessionId(step.conversation_id);
    const index = typeof step.step_index === 'number' ? step.step_index : -1;
    const state = step.state ?? '';

    if (step.step_type === 'agent_response') {
      const delta = typeof step.text_delta === 'string' ? step.text_delta : '';
      let entry = textSteps.get(index);
      if (delta) {
        if (!entry) {
          entry = { id: newId('t'), buffer: '' };
          textSteps.set(index, entry);
          emit({ type: 'text-start', id: entry.id });
        }
        entry.buffer += delta;
        emit({ type: 'text-delta', id: entry.id, text: delta });
      }
      if (state === 'DONE' && entry) {
        textSteps.delete(index);
        const asked = extractQuestionBlock(entry.buffer);
        if (asked) {
          emit({ type: 'text-end', id: entry.id, text: asked.text });
          emit({ type: 'questions', questions: asked.questions });
        } else {
          emit({ type: 'text-end', id: entry.id, text: null });
        }
      }
      return;
    }

    if (step.step_type === 'tool') {
      const toolName = step.tool_name || step.tool_info?.name || 'tool';
      let id = toolSteps.get(index);
      if (!id) {
        id = newId('a');
        toolSteps.set(index, id);
        const { title, detail } = describeAgyTool(cwd, toolName, step.tool_info?.parameters);
        emit({ type: 'tool-start', id, name: toolName, title, detail });
      }
      if (state === 'DONE' || state === 'ERROR' || state === 'FAILED' || state === 'CANCELLED') {
        toolSteps.delete(index);
        const ok = state === 'DONE' && !step.error && !step.tool_info?.error;
        emit({ type: 'tool-end', id, ok });
      }
    }
  };

  return {
    get resultSeen() {
      return resultSeen;
    },
    handle(event: AgyStreamEvent): void {
      if (!event || typeof event !== 'object') return;
      emitSessionId(event.conversation_id);

      switch (event.event) {
        case 'init':
          return;
        case 'step_update':
          if (event.step_update) handleStep(event.step_update);
          return;
        case 'result': {
          resultSeen = true;
          const res = event.result;
          emitSessionId(res?.conversation_id);
          if (res?.status && res.status !== 'SUCCESS') {
            emit({
              type: 'error',
              text: res.error || res.message || `Antigravity exited with status: ${res.status}`,
            });
          }
          const durationMs =
            typeof res?.duration_seconds === 'number'
              ? Math.round(res.duration_seconds * 1000)
              : null;
          emit({ type: 'result', durationMs, costUsd: null });
          return;
        }
        case 'error': {
          const text =
            typeof event.error === 'string'
              ? event.error
              : (event.error?.message ?? event.message ?? 'Antigravity error');
          emit({ type: 'error', text });
          return;
        }
        default:
          return;
      }
    },
  };
}

export function parseJwtEmail(jwt: string): string | null {
  const parts = jwt.split('.');
  if (parts.length < 2 || !parts[1]) return null;
  try {
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    const payload = JSON.parse(json) as { email?: unknown; name?: unknown };
    if (typeof payload.email === 'string' && payload.email.trim()) {
      return payload.email.trim();
    }
    if (typeof payload.name === 'string' && payload.name.trim()) {
      return payload.name.trim();
    }
    return null;
  } catch {
    return null;
  }
}

export function readAgyAccount(homeDir = os.homedir()): string | null {
  const candidates = [
    path.join(homeDir, '.gemini', 'antigravity-cli', 'antigravity-oauth-token'),
    path.join(homeDir, '.gemini', 'jetski-standalone-oauth-token'),
  ];
  for (const file of candidates) {
    try {
      const raw = readFileSync(file, 'utf8');
      const parsed = JSON.parse(raw) as {
        id_token_email?: unknown;
        id_token?: unknown;
        email?: unknown;
      };
      if (typeof parsed.id_token_email === 'string' && parsed.id_token_email.trim()) {
        return parsed.id_token_email.trim();
      }
      if (typeof parsed.id_token === 'string') {
        const email = parseJwtEmail(parsed.id_token);
        if (email) return email;
      }
      if (typeof parsed.email === 'string' && parsed.email.trim()) {
        return parsed.email.trim();
      }
    } catch {
      // Missing or unreadable token file; try next candidate.
    }
  }
  return null;
}

export function createAgyProvider(): AgentProvider {
  return {
    id: 'agy',
    name: 'Antigravity',
    sdkPackage: '',
    cliCommand: AGY_CLI_COMMAND,
    askInstruction: TEXT_QUESTIONS_INSTRUCTION,
    canRewind: false,
    models: readAgyModels,
    account: async () => readAgyAccount(),
    async run(opts: ProviderRunOptions): Promise<void> {
      const cli = findSpawnableCli(AGY_CLI_COMMAND);
      if (!cli) {
        throw new Error('Antigravity CLI (agy) not found on PATH.');
      }

      const args = buildAgyArgs({
        prompt: opts.prompt,
        systemPromptAppend: opts.systemPromptAppend,
        resume: opts.resume,
        model: opts.model,
        effort: opts.effort,
        permissionMode: opts.permissionMode,
        referenceDirs: opts.referenceDirs,
      });

      const mapper = createAgyMapper(opts.cwd, opts.emit);

      await new Promise<void>((resolve, reject) => {
        if (opts.signal.aborted) {
          resolve();
          return;
        }

        const child = spawn(cli, args, {
          cwd: opts.cwd,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true,
        });

        let lineBuffer = '';
        let stderr = '';
        let killTimer: ReturnType<typeof setTimeout> | undefined;

        const processLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed) return;
          try {
            const parsed = JSON.parse(trimmed) as AgyStreamEvent;
            mapper.handle(parsed);
          } catch {
            // Ignore non-JSON lines emitted by CLI diagnostics.
          }
        };

        const onAbort = () => {
          child.kill('SIGTERM');
          killTimer = setTimeout(() => {
            child.kill('SIGKILL');
          }, KILL_GRACE_MS);
        };

        const cleanup = () => {
          opts.signal.removeEventListener('abort', onAbort);
          if (killTimer) clearTimeout(killTimer);
        };

        opts.signal.addEventListener('abort', onAbort, { once: true });

        child.stdout?.on('data', (chunk: Buffer) => {
          lineBuffer += chunk.toString('utf8');
          const lines = lineBuffer.split('\n');
          lineBuffer = lines.pop() ?? '';
          for (const line of lines) processLine(line);
        });

        child.stderr?.on('data', (chunk: Buffer) => {
          if (stderr.length < MAX_STDERR_CHARS) {
            stderr += chunk.toString('utf8').slice(0, MAX_STDERR_CHARS - stderr.length);
          }
        });

        child.on('error', (err) => {
          cleanup();
          if (opts.signal.aborted) resolve();
          else reject(err);
        });

        child.on('close', (code) => {
          cleanup();
          if (lineBuffer.trim()) processLine(lineBuffer);
          if (opts.signal.aborted || mapper.resultSeen || code === 0) {
            resolve();
            return;
          }
          const detail = stderr.trim() || `agy exited with code ${code ?? 'unknown'}`;
          reject(new Error(detail));
        });
      });
    },
  };
}
