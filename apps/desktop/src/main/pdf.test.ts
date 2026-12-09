import path from 'node:path';
import type { BrowserWindow, WebContents } from 'electron';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fixture = vi.hoisted(() => ({
  saveDialog: vi.fn(async () => ({ canceled: true, filePath: undefined as string | undefined })),
  writeFile: vi.fn(async () => {}),
  track: vi.fn(),
}));

vi.mock('node:fs/promises', () => ({ writeFile: fixture.writeFile }));
vi.mock('electron', () => ({
  app: { getPath: () => '/downloads' },
  dialog: { showSaveDialog: fixture.saveDialog },
}));
vi.mock('./telemetry', () => ({ track: fixture.track }));

const { exportPdf } = await import('./pdf');

function fakePage(opts: { destroyed?: boolean; onPrint?: () => void } = {}) {
  let destroyed = opts.destroyed ?? false;
  return {
    setDestroyed: (v: boolean) => {
      destroyed = v;
    },
    contents: {
      isDestroyed: () => destroyed,
      printToPDF: vi.fn(async () => {
        opts.onPrint?.();
        return Buffer.from('%PDF');
      }),
    } as unknown as WebContents,
  };
}

function fakeWindow(destroyed = false) {
  let dead = destroyed;
  return {
    setDestroyed: (v: boolean) => {
      dead = v;
    },
    win: { isDestroyed: () => dead } as unknown as BrowserWindow,
  };
}

describe('exportPdf', () => {
  beforeEach(() => {
    fixture.saveDialog.mockClear();
    fixture.writeFile.mockClear();
    fixture.track.mockClear();
  });

  it('returns false without printing when page or parent is already destroyed', async () => {
    const deadPage = fakePage({ destroyed: true });
    const liveWin = fakeWindow(false);
    expect(await exportPdf(deadPage.contents, liveWin.win, 'deck.pdf')).toBe(false);
    expect(deadPage.contents.printToPDF).not.toHaveBeenCalled();

    const livePage = fakePage();
    const deadWin = fakeWindow(true);
    expect(await exportPdf(livePage.contents, deadWin.win, 'deck.pdf')).toBe(false);
    expect(livePage.contents.printToPDF).not.toHaveBeenCalled();
  });

  it('skips the save dialog when parent is destroyed during printToPDF', async () => {
    const win = fakeWindow(false);
    const page = fakePage({ onPrint: () => win.setDestroyed(true) });

    expect(await exportPdf(page.contents, win.win, 'deck.pdf')).toBe(false);
    expect(fixture.saveDialog).not.toHaveBeenCalled();
  });

  it('falls back to slides.pdf for dot-only filenames', async () => {
    const page = fakePage();
    const win = fakeWindow(false);

    for (const bad of ['.', '..', '...', '   ', '']) {
      fixture.saveDialog.mockClear();
      await exportPdf(page.contents, win.win, bad);
      expect(fixture.saveDialog).toHaveBeenCalledWith(
        win.win,
        expect.objectContaining({ defaultPath: path.join('/downloads', 'slides.pdf') }),
      );
    }
  });
});
