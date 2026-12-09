import type { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fixture = vi.hoisted(() => ({
  forkArgs: [] as { modulePath: string; args: string[]; options: Record<string, unknown> }[],
  child: null as
    | (EventEmitter & {
        pid: number;
        exitCode: number | null;
        signalCode: NodeJS.Signals | null;
        stdout: EventEmitter;
        stderr: EventEmitter;
        kill: ReturnType<typeof vi.fn>;
      })
    | null,
}));

vi.mock('node:child_process', async () => {
  const { EventEmitter: EE } = await import('node:events');
  return {
    fork: (modulePath: string, args: string[], options: Record<string, unknown>) => {
      fixture.forkArgs.push({ modulePath, args, options });
      const proc = Object.assign(new EE(), {
        pid: 424242,
        exitCode: null as number | null,
        signalCode: null as NodeJS.Signals | null,
        stdout: new EE(),
        stderr: new EE(),
        kill: vi.fn(),
      });
      fixture.child = proc;
      return proc;
    },
  };
});

vi.mock('node:fs', () => ({ existsSync: () => true }));
vi.mock('node:net', async () => {
  const { EventEmitter: EE } = await import('node:events');
  return {
    default: {
      createServer: () => {
        const srv = Object.assign(new EE(), {
          unref: () => {},
          listen: (_port: number, _host: string, cb: () => void) => cb(),
          address: () => ({ port: 5173 }),
          close: (cb: () => void) => cb(),
        });
        return srv;
      },
    },
  };
});
vi.mock('./workspace', () => ({
  bundledCore: () => ({ bin: '/fake/bin.js', version: '1.0.0' }),
  needsInstall: () => false,
}));

const { DevServer } = await import('./server');

describe('DevServer process group supervision', () => {
  beforeEach(() => {
    fixture.forkArgs = [];
    fixture.child = null;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('spawns detached on POSIX, signals the process group, and settles via fallback if child never exits', async () => {
    const killSpy = vi.spyOn(process, 'kill').mockImplementation(() => true);
    const server = new DevServer(
      async () => ({}),
      { get: () => null, set: () => {} },
      () => '/tmp/cache',
    );

    await server.start('/tmp/workspace');
    expect(fixture.forkArgs[0]?.options.detached).toBe(process.platform !== 'win32');

    let stopped = false;
    const stopping = server.stop().then(() => {
      stopped = true;
    });

    await vi.advanceTimersByTimeAsync(0);
    if (process.platform !== 'win32') {
      expect(killSpy).toHaveBeenCalledWith(-424242, 'SIGTERM');
    }
    expect(stopped).toBe(false);

    await vi.advanceTimersByTimeAsync(10_000);
    await stopping;

    expect(stopped).toBe(true);
    if (process.platform !== 'win32') {
      expect(killSpy).toHaveBeenCalledWith(-424242, 'SIGKILL');
    }
  });
});
