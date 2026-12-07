import fs from 'node:fs/promises';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { slugifyTitle } from '../editing/slide-ops.ts';

const ALLOWED_MEDIA_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);
const MAX_MEDIA_FILES = 60;
const MAX_SLIDES_IN_SUMMARY = 30;
const EMU_PER_PIXEL_1080P = 12_192_000 / 1920; // 6350 EMUs per px on standard 16:9 widescreen

export type PptxBounds = {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
};

export type PptxTextRun = {
  text: string;
  font: string | null;
  sizePt: number | null;
  color: string | null;
  bold: boolean;
  italic: boolean;
};

export type PptxShapeSummary = {
  kind: 'shape';
  geometry: string | null;
  bounds: PptxBounds | null;
  fill: string | null;
  stroke: string | null;
  align: string | null;
  text: string;
  runs: PptxTextRun[];
};

export type PptxImageSummary = {
  kind: 'image';
  asset: string;
  bounds: PptxBounds | null;
};

export type PptxAnimationSummary = {
  presetClass: string;
  presetId: string | null;
  durationMs: number | null;
};

export type PptxSlideSummary = {
  index: number;
  background: {
    color: string | null;
    image: string | null;
  };
  transition: {
    type: string;
    speed: string | null;
    durationMs: number | null;
  } | null;
  animations: PptxAnimationSummary[];
  elements: Array<PptxShapeSummary | PptxImageSummary>;
};

export type PptxExtraction = {
  slug: string;
  sourceFilename: string;
  canvas: {
    widthEmu: number;
    heightEmu: number;
    widthPx: number;
    heightPx: number;
  };
  themeColors: Record<string, string>;
  themeFonts: {
    heading: string | null;
    body: string | null;
  };
  dominantColors: Array<{ hex: string; count: number }>;
  fontsUsed: Array<{ family: string; count: number; sizesPt: number[] }>;
  slideCount: number;
  assets: string[];
  slides: PptxSlideSummary[];
};

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h: string) => String.fromCodePoint(Number.parseInt(h, 16)));
}

function normalizeHex(val: string | undefined): string | null {
  if (!val) return null;
  const clean = val.replace(/^#/, '').trim().toUpperCase();
  return /^[0-9A-F]{6}$/.test(clean) ? `#${clean}` : null;
}

function readAttr(tag: string, name: string): string | null {
  const re = new RegExp(`\\b${name}="([^"]*)"`);
  const m = re.exec(tag);
  return m ? decodeXmlEntities(m[1]) : null;
}

function parseCanvasSize(presentationXml: string | null): PptxExtraction['canvas'] {
  const defaultW = 12_192_000;
  const defaultH = 6_858_000;
  if (!presentationXml) {
    return { widthEmu: defaultW, heightEmu: defaultH, widthPx: 1920, heightPx: 1080 };
  }
  const m = /<p:sldSz\b[^>]*>/i.exec(presentationXml);
  const cx = m ? Number(readAttr(m[0], 'cx')) : Number.NaN;
  const cy = m ? Number(readAttr(m[0], 'cy')) : Number.NaN;
  const widthEmu = Number.isFinite(cx) && cx > 0 ? cx : defaultW;
  const heightEmu = Number.isFinite(cy) && cy > 0 ? cy : defaultH;
  return {
    widthEmu,
    heightEmu,
    widthPx: Math.round(widthEmu / EMU_PER_PIXEL_1080P),
    heightPx: Math.round(heightEmu / EMU_PER_PIXEL_1080P),
  };
}

function parseThemeXml(themeXml: string | null): {
  themeColors: Record<string, string>;
  themeFonts: { heading: string | null; body: string | null };
} {
  const themeColors: Record<string, string> = {};
  const themeFonts: { heading: string | null; body: string | null } = {
    heading: null,
    body: null,
  };
  if (!themeXml) return { themeColors, themeFonts };

  const clrBlock = /<a:clrScheme\b[^>]*>([\s\S]*?)<\/a:clrScheme>/i.exec(themeXml)?.[1];
  if (clrBlock) {
    const slots = [
      'dk1',
      'lt1',
      'dk2',
      'lt2',
      'accent1',
      'accent2',
      'accent3',
      'accent4',
      'accent5',
      'accent6',
      'hlink',
      'folHlink',
    ];
    for (const slot of slots) {
      const slotXml = new RegExp(`<a:${slot}\\b[^>]*>([\\s\\S]*?)<\\/a:${slot}>`, 'i').exec(
        clrBlock,
      )?.[1];
      if (!slotXml) continue;
      const srgb = /<a:srgbClr\b[^>]*val="([0-9a-fA-F]{6})"/i.exec(slotXml)?.[1];
      const sys = /<a:sysClr\b[^>]*lastClr="([0-9a-fA-F]{6})"/i.exec(slotXml)?.[1];
      const hex = normalizeHex(srgb ?? sys);
      if (hex) themeColors[slot] = hex;
    }
  }

  const majorBlock = /<a:majorFont\b[^>]*>([\s\S]*?)<\/a:majorFont>/i.exec(themeXml)?.[1];
  const minorBlock = /<a:minorFont\b[^>]*>([\s\S]*?)<\/a:minorFont>/i.exec(themeXml)?.[1];
  const majorLatin = majorBlock ? /<a:latin\b[^>]*typeface="([^"]+)"/i.exec(majorBlock)?.[1] : null;
  const minorLatin = minorBlock ? /<a:latin\b[^>]*typeface="([^"]+)"/i.exec(minorBlock)?.[1] : null;
  themeFonts.heading = majorLatin ? decodeXmlEntities(majorLatin) : null;
  themeFonts.body = minorLatin ? decodeXmlEntities(minorLatin) : null;

  return { themeColors, themeFonts };
}

function parseRels(relsXml: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!relsXml) return map;
  const re = /<Relationship\b[^>]*>/gi;
  for (const match of relsXml.matchAll(re)) {
    const id = readAttr(match[0], 'Id');
    const target = readAttr(match[0], 'Target');
    if (id && target) map.set(id, target);
  }
  return map;
}

function resolveColor(xml: string, themeColors: Record<string, string>): string | null {
  const srgb = /<a:srgbClr\b[^>]*val="([0-9a-fA-F]{6})"/i.exec(xml)?.[1];
  if (srgb) return normalizeHex(srgb);
  const scheme = /<a:schemeClr\b[^>]*val="([^"]+)"/i.exec(xml)?.[1];
  if (scheme) {
    const alias = scheme === 'bg1' ? 'lt1' : scheme === 'tx1' ? 'dk1' : scheme;
    return themeColors[alias] ?? null;
  }
  return null;
}

function parseBounds(xml: string, canvas: PptxExtraction['canvas']): PptxBounds | null {
  const off = /<a:off\b[^>]*>/i.exec(xml)?.[0];
  const ext = /<a:ext\b[^>]*>/i.exec(xml)?.[0];
  if (!off || !ext) return null;
  const x = Number(readAttr(off, 'x'));
  const y = Number(readAttr(off, 'y'));
  const cx = Number(readAttr(ext, 'cx'));
  const cy = Number(readAttr(ext, 'cy'));
  if (![x, y, cx, cy].every(Number.isFinite)) return null;
  const round1 = (n: number) => Math.round(n * 10) / 10;
  return {
    xPct: round1((x / canvas.widthEmu) * 100),
    yPct: round1((y / canvas.heightEmu) * 100),
    wPct: round1((cx / canvas.widthEmu) * 100),
    hPct: round1((cy / canvas.heightEmu) * 100),
  };
}

function parseTransition(slideXml: string): PptxSlideSummary['transition'] {
  const m = /<p:transition\b([^>]*)>([\s\S]*?)<\/p:transition>/i.exec(slideXml);
  if (!m) return null;
  const attrs = m[1];
  const body = m[2];
  const child = /<p:([a-zA-Z0-9]+)\b/.exec(body)?.[1];
  const speed = readAttr(attrs, 'spd');
  const durRaw = readAttr(attrs, 'p14:dur') ?? readAttr(attrs, 'dur');
  const dur = durRaw ? Number(durRaw) : Number.NaN;
  return {
    type: child ?? 'fade',
    speed,
    durationMs: Number.isFinite(dur) ? dur : null,
  };
}

function parseAnimations(slideXml: string): PptxAnimationSummary[] {
  const timing = /<p:timing\b[^>]*>([\s\S]*?)<\/p:timing>/i.exec(slideXml)?.[1];
  if (!timing) return [];
  const results: PptxAnimationSummary[] = [];
  const seen = new Set<string>();
  for (const m of timing.matchAll(/<p:cTn\b[^>]*>/gi)) {
    const tag = m[0];
    const presetClass = readAttr(tag, 'presetClass');
    if (!presetClass) continue;
    const presetId = readAttr(tag, 'presetID');
    const durRaw = readAttr(tag, 'dur');
    const dur = durRaw && durRaw !== 'indefinite' ? Number(durRaw) : Number.NaN;
    const durationMs = Number.isFinite(dur) ? dur : null;
    const key = `${presetClass}:${presetId ?? ''}:${durationMs ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({ presetClass, presetId, durationMs });
  }
  return results;
}

function parseShape(
  spXml: string,
  canvas: PptxExtraction['canvas'],
  themeColors: Record<string, string>,
  themeFonts: PptxExtraction['themeFonts'],
  colorCounts: Map<string, number>,
  fontStats: Map<string, { count: number; sizes: Set<number> }>,
): PptxShapeSummary | null {
  const spPr = /<p:spPr\b[^>]*>([\s\S]*?)<\/p:spPr>/i.exec(spXml)?.[1] ?? '';
  const bounds = parseBounds(spPr, canvas);
  const geometry = /<a:prstGeom\b[^>]*prst="([^"]+)"/i.exec(spPr)?.[1] ?? null;
  const fillXml = /<a:solidFill\b[^>]*>([\s\S]*?)<\/a:solidFill>/i.exec(spPr)?.[1];
  const fill = fillXml ? resolveColor(fillXml, themeColors) : null;
  const lnXml = /<a:ln\b[^>]*>([\s\S]*?)<\/a:ln>/i.exec(spPr)?.[1];
  const stroke = lnXml ? resolveColor(lnXml, themeColors) : null;
  if (fill) colorCounts.set(fill, (colorCounts.get(fill) ?? 0) + 1);
  if (stroke) colorCounts.set(stroke, (colorCounts.get(stroke) ?? 0) + 1);

  const txBody = /<p:txBody\b[^>]*>([\s\S]*?)<\/p:txBody>/i.exec(spXml)?.[1] ?? '';
  const align = /<a:pPr\b[^>]*algn="([^"]+)"/i.exec(txBody)?.[1] ?? null;

  const runs: PptxTextRun[] = [];
  for (const rMatch of txBody.matchAll(/<a:r\b[^>]*>([\s\S]*?)<\/a:r>/gi)) {
    const rXml = rMatch[1];
    const tRaw = /<a:t\b[^>]*>([\s\S]*?)<\/a:t>/i.exec(rXml)?.[1];
    if (!tRaw) continue;
    const text = decodeXmlEntities(tRaw);
    if (!text) continue;
    const rPr = /<a:rPr\b([^>]*)>([\s\S]*?)<\/a:rPr>/i.exec(rXml);
    const rPrSelf = /<a:rPr\b([^>]*)\/>/i.exec(rXml);
    const rPrAttrs = rPr?.[1] ?? rPrSelf?.[1] ?? '';
    const rPrBody = rPr?.[2] ?? '';

    const szRaw = readAttr(rPrAttrs, 'sz');
    const sizePt = szRaw && Number.isFinite(Number(szRaw)) ? Number(szRaw) / 100 : null;
    const bold = readAttr(rPrAttrs, 'b') === '1';
    const italic = readAttr(rPrAttrs, 'i') === '1';
    const rawFace = /<a:latin\b[^>]*typeface="([^"]+)"/i.exec(rPrBody)?.[1] ?? null;
    let font = rawFace ? decodeXmlEntities(rawFace) : null;
    if (font === '+mj-lt') font = themeFonts.heading;
    if (font === '+mn-lt') font = themeFonts.body;
    const color = resolveColor(rPrBody, themeColors);
    if (color) colorCounts.set(color, (colorCounts.get(color) ?? 0) + 1);
    if (font) {
      const entry = fontStats.get(font) ?? { count: 0, sizes: new Set<number>() };
      entry.count += 1;
      if (sizePt !== null) entry.sizes.add(sizePt);
      fontStats.set(font, entry);
    }
    runs.push({ text, font, sizePt, color, bold, italic });
  }

  const combinedText = runs
    .map((r) => r.text)
    .join('')
    .trim();
  if (!combinedText && !fill && !stroke) return null;

  return {
    kind: 'shape',
    geometry,
    bounds,
    fill,
    stroke,
    align,
    text: combinedText.slice(0, 400),
    runs: runs.slice(0, 8),
  };
}

function resolveMediaAsset(
  rId: string | null,
  rels: Map<string, string>,
  mediaMap: Map<string, string>,
): string | null {
  if (!rId) return null;
  const target = rels.get(rId);
  if (!target) return null;
  const normalized = path.posix.normalize(path.posix.join('ppt/slides', target));
  return mediaMap.get(normalized) ?? null;
}

export function extractPptxData(
  bytes: Uint8Array,
  sourceFilename: string,
): { extraction: PptxExtraction; mediaFiles: Map<string, Uint8Array> } {
  const archive = unzipSync(bytes);
  const readText = (entryPath: string): string | null => {
    const file = archive[entryPath];
    return file ? strFromU8(file) : null;
  };

  const stem = sourceFilename.replace(/\.pptx$/i, '');
  const slug = slugifyTitle(stem) || 'canva-theme';
  const canvas = parseCanvasSize(readText('ppt/presentation.xml'));
  const { themeColors, themeFonts } = parseThemeXml(readText('ppt/theme/theme1.xml'));

  // Extract media files safely
  const mediaFiles = new Map<string, Uint8Array>();
  const mediaMap = new Map<string, string>();
  const mediaEntries = Object.keys(archive)
    .filter((k) => k.startsWith('ppt/media/') && !k.endsWith('/'))
    .sort();

  for (const entryPath of mediaEntries) {
    if (mediaFiles.size >= MAX_MEDIA_FILES) break;
    const base = path.posix.basename(entryPath).replace(/[^a-zA-Z0-9._-]/g, '_');
    const ext = path.posix.extname(base).toLowerCase();
    if (!ALLOWED_MEDIA_EXTS.has(ext) || !base) continue;
    mediaFiles.set(base, archive[entryPath]);
    mediaMap.set(entryPath, base);
  }

  // Locate and numerically sort slides
  const slideEntries = Object.keys(archive)
    .map((k) => {
      const m = /^ppt\/slides\/slide(\d+)\.xml$/.exec(k);
      return m ? { path: k, num: Number(m[1]) } : null;
    })
    .filter((x): x is { path: string; num: number } => x !== null)
    .sort((a, b) => a.num - b.num);

  const colorCounts = new Map<string, number>();
  const fontStats = new Map<string, { count: number; sizes: Set<number> }>();
  const slides: PptxSlideSummary[] = [];

  for (const entry of slideEntries.slice(0, MAX_SLIDES_IN_SUMMARY)) {
    const slideXml = readText(entry.path);
    if (!slideXml) continue;
    const relsPath = `ppt/slides/_rels/slide${entry.num}.xml.rels`;
    const rels = parseRels(readText(relsPath));

    const bgXml = /<p:bg\b[^>]*>([\s\S]*?)<\/p:bg>/i.exec(slideXml)?.[1] ?? '';
    const bgColor = bgXml ? resolveColor(bgXml, themeColors) : null;
    if (bgColor) colorCounts.set(bgColor, (colorCounts.get(bgColor) ?? 0) + 3);
    const bgBlipId = bgXml ? (/<a:blip\b[^>]*r:embed="([^"]+)"/i.exec(bgXml)?.[1] ?? null) : null;
    const bgImage = resolveMediaAsset(bgBlipId, rels, mediaMap);

    const elements: Array<PptxShapeSummary | PptxImageSummary> = [];
    for (const spMatch of slideXml.matchAll(/<p:sp\b[^>]*>[\s\S]*?<\/p:sp>/gi)) {
      const parsed = parseShape(
        spMatch[0],
        canvas,
        themeColors,
        themeFonts,
        colorCounts,
        fontStats,
      );
      if (parsed) elements.push(parsed);
    }

    for (const picMatch of slideXml.matchAll(/<p:pic\b[^>]*>([\s\S]*?)<\/p:pic>/gi)) {
      const picXml = picMatch[1];
      const rId = /<a:blip\b[^>]*r:embed="([^"]+)"/i.exec(picXml)?.[1] ?? null;
      const asset = resolveMediaAsset(rId, rels, mediaMap);
      if (!asset) continue;
      const bounds = parseBounds(picXml, canvas);
      elements.push({ kind: 'image', asset, bounds });
    }

    slides.push({
      index: entry.num,
      background: { color: bgColor, image: bgImage },
      transition: parseTransition(slideXml),
      animations: parseAnimations(slideXml),
      elements,
    });
  }

  const dominantColors = Array.from(colorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([hex, count]) => ({ hex, count }));

  const fontsUsed = Array.from(fontStats.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8)
    .map(([family, info]) => ({
      family,
      count: info.count,
      sizesPt: Array.from(info.sizes).sort((a, b) => b - a),
    }));

  return {
    extraction: {
      slug,
      sourceFilename,
      canvas,
      themeColors,
      themeFonts,
      dominantColors,
      fontsUsed,
      slideCount: slideEntries.length,
      assets: Array.from(mediaFiles.keys()),
      slides,
    },
    mediaFiles,
  };
}

export async function savePptxImport(opts: {
  bytes: Uint8Array;
  sourceFilename: string;
  userCwd: string;
  globalAssetsRoot: string;
}): Promise<{
  extraction: PptxExtraction;
  summaryRelPath: string;
  assetsRelDir: string;
}> {
  const { extraction, mediaFiles } = extractPptxData(opts.bytes, opts.sourceFilename);
  const assetsDir = path.join(opts.globalAssetsRoot, 'pptx-import', extraction.slug);
  const summaryDir = path.join(opts.userCwd, 'node_modules', '.open-slide', 'pptx-imports');
  const summaryPath = path.join(summaryDir, `${extraction.slug}.json`);

  await fs.mkdir(summaryDir, { recursive: true });
  if (mediaFiles.size > 0) {
    await fs.mkdir(assetsDir, { recursive: true });
    await Promise.all(
      Array.from(mediaFiles.entries()).map(([name, data]) =>
        fs.writeFile(path.join(assetsDir, name), data),
      ),
    );
  }
  await fs.writeFile(summaryPath, `${JSON.stringify(extraction, null, 2)}\n`, 'utf8');

  return {
    extraction,
    summaryRelPath: path.relative(opts.userCwd, summaryPath),
    assetsRelDir: path.relative(opts.userCwd, assetsDir),
  };
}

export function buildImportPptxThemePrompt(opts: {
  extraction: PptxExtraction;
  summaryRelPath: string;
  assetsRelDir: string;
}): string {
  const { extraction, summaryRelPath, assetsRelDir } = opts;
  const hasAnimations = extraction.slides.some(
    (s) => s.transition !== null || s.animations.length > 0,
  );
  const lines = [
    `Use the create-theme skill to convert the imported Canva/PowerPoint template "${extraction.sourceFilename}" into a reusable open-slide theme bundle: themes/${extraction.slug}.md and themes/${extraction.slug}.demo.tsx.`,
    `Full extracted OOXML blueprint (palette, fonts, per-slide layouts, coordinates, transitions, and animations): ${summaryRelPath}.`,
    extraction.assets.length > 0
      ? `Extracted media assets (${extraction.assets.length} files) are saved in ${assetsRelDir}/ — inspect key background/decorative images and import them in themes/${extraction.slug}.demo.tsx (and document their usage in themes/${extraction.slug}.md).`
      : 'No raster/SVG media assets were embedded in this PPTX; recreate decorative shapes with clean CSS/SVG.',
    `Requirements:`,
    `- Do NOT ask scoping questions first — build the reusable theme directly from the extracted blueprint.`,
    `- Match the exact color palette (themeColors + dominantColors), typography hierarchy (load matching Google Fonts via slide-authoring webfonts pattern, or closest Google Font fallback if proprietary), spacing, and recurring layout archetypes (Cover, Section Divider, Content, Comparison/Metric, Closing) from the ${extraction.slideCount} slide(s).`,
    hasAnimations
      ? `- Preserve the template's transitions and animations found in the blueprint by translating them into reusable CSS @keyframes, SlideTransition, and <Steps>/<Step> motion patterns in both the .md Motion section and .demo.tsx.`
      : `- Canva omitted OOXML animation timings in this export; craft cohesive, smooth entrance & reveal CSS @keyframes + SlideTransition + <Steps> matching the template's visual vibe and document them in the Motion section.`,
    `- Make themes/${extraction.slug}.demo.tsx showcase the key layout archetypes cleanly so it previews live in the Themes gallery.`,
  ];
  return lines.join('\n');
}
