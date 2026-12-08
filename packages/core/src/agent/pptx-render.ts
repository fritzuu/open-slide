import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const RENDER_TIMEOUT_MS = 45_000;
const MAX_REF_IMAGES = 20;

const SOFFICE_CANDIDATES = [
  'soffice',
  'libreoffice',
  '/Applications/LibreOffice.app/Contents/MacOS/soffice',
  '/opt/homebrew/bin/soffice',
  '/usr/local/bin/soffice',
];

async function findExecutable(candidates: string[]): Promise<string | null> {
  for (const cmd of candidates) {
    if (cmd.includes('/')) {
      if (existsSync(cmd)) return cmd;
      continue;
    }
    try {
      await execFileAsync('which', [cmd], { timeout: 3000 });
      return cmd;
    } catch {
      // try next candidate
    }
  }
  return null;
}

/**
 * Best-effort visual renderer: converts PPTX -> PDF via LibreOffice (`soffice`),
 * then PDF -> PNGs via `pdftoppm` or ImageMagick (`magick`).
 * Returns `[]` gracefully when tools are unavailable so imports never fail.
 */
export async function renderPptxSlideReferences(
  bytes: Uint8Array,
  outputDir: string,
): Promise<string[]> {
  const soffice = await findExecutable(SOFFICE_CANDIDATES);
  if (!soffice) return [];

  const pdftoppm = await findExecutable(['pdftoppm', '/opt/homebrew/bin/pdftoppm']);
  const magick = pdftoppm
    ? null
    : await findExecutable(['magick', '/opt/homebrew/bin/magick', '/usr/local/bin/magick']);
  if (!pdftoppm && !magick) return [];

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'open-slide-pptx-render-'));
  try {
    const pptxPath = path.join(tmpDir, 'source.pptx');
    const pdfPath = path.join(tmpDir, 'source.pdf');
    await fs.writeFile(pptxPath, bytes);

    await execFileAsync(
      soffice,
      ['--headless', '--norestore', '--convert-to', 'pdf', '--outdir', tmpDir, pptxPath],
      { timeout: RENDER_TIMEOUT_MS },
    );

    if (!existsSync(pdfPath)) return [];

    await fs.mkdir(outputDir, { recursive: true });
    // Clear previous renders in outputDir
    const existing = await fs.readdir(outputDir).catch(() => []);
    await Promise.all(
      existing
        .filter((f) => f.endsWith('.png'))
        .map((f) => fs.rm(path.join(outputDir, f), { force: true })),
    );

    if (pdftoppm) {
      await execFileAsync(
        pdftoppm,
        ['-png', '-r', '144', '-l', String(MAX_REF_IMAGES), pdfPath, path.join(outputDir, 'slide')],
        { timeout: RENDER_TIMEOUT_MS },
      );
    } else if (magick) {
      await execFileAsync(
        magick,
        [
          '-density',
          '144',
          `${pdfPath}[0-${MAX_REF_IMAGES - 1}]`,
          '-quality',
          '85',
          path.join(outputDir, 'slide-%02d.png'),
        ],
        { timeout: RENDER_TIMEOUT_MS },
      );
    }

    const files = (await fs.readdir(outputDir))
      .filter((f) => f.endsWith('.png'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    return files.map((f) => path.join(outputDir, f));
  } catch {
    return [];
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
