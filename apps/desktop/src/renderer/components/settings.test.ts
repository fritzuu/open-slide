import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Backdrop } from '../../shared/types';

describe('useSettingsSession', () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it('ignores a slow backdrop decode when settings is closed before decode finishes', async () => {
    const hooks: {
      onOpenCb: ((backdrop: Backdrop | null) => Promise<void> | void) | null;
      onCloseCb: (() => void) | null;
      resolveDecode: (() => void) | null;
    } = {
      onOpenCb: null,
      onCloseCb: null,
      resolveDecode: null,
    };
    const cleanups: (() => void)[] = [];

    class FakeImage {
      src = '';
      decode() {
        return new Promise<void>((resolve) => {
          hooks.resolveDecode = resolve;
        });
      }
    }
    vi.stubGlobal('Image', FakeImage);

    let currentSession: { open: boolean; backdrop: Backdrop | null } | null = null;
    const refs: { current: unknown }[] = [];

    vi.doMock('react', () => ({
      useState: () => [
        currentSession,
        (
          next:
            | { open: boolean; backdrop: Backdrop | null }
            | null
            | ((
                prev: { open: boolean; backdrop: Backdrop | null } | null,
              ) => { open: boolean; backdrop: Backdrop | null } | null),
        ) => {
          currentSession = typeof next === 'function' ? next(currentSession) : next;
        },
      ],
      useRef: (initial: unknown) => {
        const ref = { current: initial };
        refs.push(ref);
        return ref;
      },
      useEffect: (effect: () => undefined | (() => void)) => {
        const cleanup = effect();
        if (typeof cleanup === 'function') cleanups.push(cleanup);
      },
    }));

    vi.doMock('../lib/desktop', () => ({
      TELEMETRY_DOCS_URL: 'https://example.com',
      desktop: {
        settings: {
          onOpen: (cb: (backdrop: Backdrop | null) => Promise<void> | void) => {
            hooks.onOpenCb = cb;
            return () => {};
          },
          onClose: (cb: () => void) => {
            hooks.onCloseCb = cb;
            return () => {};
          },
          setOpen: () => {},
        },
      },
    }));
    vi.doMock('@/components/ui/button', () => ({ Button: () => null }));
    vi.doMock('@/components/ui/dialog', () => ({
      Dialog: () => null,
      DialogContent: () => null,
      DialogDescription: () => null,
      DialogTitle: () => null,
    }));
    vi.doMock('@/lib/utils', () => ({ cn: (...a: string[]) => a.join(' ') }));
    vi.doMock('../lib/workspace-actions', () => ({ openWorkspace: () => {} }));
    vi.doMock('./agents-section', () => ({ AgentsSection: () => null }));
    vi.doMock('./primitives', () => ({
      Segmented: () => null,
      SettingRow: () => null,
      SettingsGroup: () => null,
    }));

    const { useSettingsSession } = await import('./settings');
    const api = useSettingsSession();

    const opening = hooks.onOpenCb?.({ src: 'data:image/png;base64,AA==', top: 36 });
    api.close();
    hooks.resolveDecode?.();
    await opening;
    expect(currentSession).toBeNull();

    const openingAgain = hooks.onOpenCb?.({ src: 'data:image/png;base64,BB==', top: 36 });
    hooks.onCloseCb?.();
    hooks.resolveDecode?.();
    await openingAgain;
    expect(currentSession).toBeNull();

    const openingBeforeUnmount = hooks.onOpenCb?.({ src: 'data:image/png;base64,CC==', top: 36 });
    for (const cleanup of cleanups) cleanup();
    hooks.resolveDecode?.();
    await openingBeforeUnmount;
    expect(currentSession).toBeNull();
  });
});
