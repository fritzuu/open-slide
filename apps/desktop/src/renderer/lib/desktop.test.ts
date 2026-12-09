import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AppState } from '../../shared/types';

function makeState(activeTabId: string | null): AppState {
  return {
    platform: 'darwin',
    translucent: true,
    accent: null,
    fullscreen: false,
    onboarding: false,
    intro: false,
    workspace: null,
    workspaceError: null,
    recent: [],
    server: { state: 'idle' },
    tabs: [],
    activeTabId,
  };
}

describe('desktop renderer store race safety', () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it('subscribes to onState before getState and does not overwrite a fresher push', async () => {
    const order: string[] = [];
    const hooks: {
      pushState: ((s: AppState) => void) | null;
      resolveInitial: ((s: AppState) => void) | null;
    } = {
      pushState: null,
      resolveInitial: null,
    };

    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      desktop: {
        onState: (cb: (s: AppState) => void) => {
          order.push('onState');
          hooks.pushState = cb;
          return () => {};
        },
        getState: () => {
          order.push('getState');
          return new Promise<AppState>((resolve) => {
            hooks.resolveInitial = resolve;
          });
        },
        switcher: { onState: () => () => {} },
        agents: {
          onLoginState: () => () => {},
          logins: async () => [],
        },
        window: {
          onFocus: () => () => {},
          isFocused: async () => true,
        },
      },
    });
    vi.stubGlobal('document', {
      documentElement: {
        classList: { toggle() {} },
        style: { colorScheme: '', setProperty() {}, removeProperty() {} },
        toggleAttribute() {},
      },
    });

    const snapshots: (AppState | null)[] = [];
    vi.doMock('react', () => ({
      useEffect: () => {},
      useState: (v: unknown) => [v, () => {}],
      useSyncExternalStore: (
        subscribe: (cb: () => void) => () => void,
        getSnapshot: () => AppState | null,
      ) => {
        subscribe(() => snapshots.push(getSnapshot()));
        return getSnapshot();
      },
    }));

    const { useAppState } = await import('./desktop');
    expect(order).toEqual(['onState', 'getState']);

    useAppState();
    const pushed = makeState('fresh-tab');
    hooks.pushState?.(pushed);
    expect(useAppState()?.activeTabId).toBe('fresh-tab');

    hooks.resolveInitial?.(makeState('stale-tab'));
    await Promise.resolve();
    await Promise.resolve();

    expect(useAppState()?.activeTabId).toBe('fresh-tab');
    expect(snapshots.map((s) => s?.activeTabId)).toEqual(['fresh-tab']);
  });
});
