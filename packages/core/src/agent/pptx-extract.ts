import fs from 'node:fs/promises';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { slugifyTitle } from '../editing/slide-ops.ts';

const ALLOWED_MEDIA_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);
const MAX_MEDIA_FILES = 120;
const MAX_SLIDES_IN_SUMMARY = 40;
const EMU_PER_POINT = 12_700;
const TARGET_STAGE_WIDTH = 1920;
const TARGET_STAGE_HEIGHT = 1080;
const EMU_PER_PIXEL_1080P = 12_192_000 / TARGET_STAGE_WIDTH; // 6350 EMUs per px on standard 16:9 widescreen

export type PptxBounds = {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  xPx: number;
  yPx: number;
  wPx: number;
  hPx: number;
};

export type PptxGradientStop = {
  color: string;
  opacity: number;
  posPct: number;
};

export type PptxGradient = {
  angleDeg: number;
  stops: PptxGradientStop[];
  css: string;
};

export type PptxTextRun = {
  text: string;
  font: string | null;
  sizePt: number | null;
  sizePx: number | null;
  color: string | null;
  opacity: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  letterSpacingPx: number | null;
};

export type PptxParagraph = {
  align: string | null;
  lineHeight: number | null;
  spaceAfterPx: number | null;
  runs: PptxTextRun[];
};

export type PptxShapeSummary = {
  kind: 'shape';
  geometry: string | null;
  bounds: PptxBounds | null;
  rotationDeg: number;
  flipH: boolean;
  flipV: boolean;
  fill: string | null;
  fillOpacity: number;
  gradient: PptxGradient | null;
  stroke: string | null;
  strokeWidthPx: number | null;
  borderRadiusPx: number | null;
  shadow: string | null;
  verticalAlign: 'top' | 'middle' | 'bottom' | null;
  align: string | null;
  text: string;
  runs: PptxTextRun[];
  paragraphs: PptxParagraph[];
};

export type PptxImageSummary = {
  kind: 'image';
  asset: string;
  bounds: PptxBounds | null;
  rotationDeg: number;
  flipH: boolean;
  flipV: boolean;
  opacity: number;
  borderRadiusPx: number | null;
  geometry: string | null;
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
    gradient: PptxGradient | null;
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
    stageWidthPx: number;
    stageHeightPx: number;
    ptToStagePx: number;
  };
  themeColors: Record<string, string>;
  themeFonts: {
    heading: string | null;
    body: string | null;
  };
  dominantColors: Array<{ hex: string; count: number }>;
  fontsUsed: Array<{ family: string; count: number; sizesPt: number[]; sizesPx: number[] }>;
  slideCount: number;
  assets: string[];
  slides: PptxSlideSummary[];
};

type GroupTransform = {
  /** Maps child EMU coordinates into slide EMU coordinates. */
  mapX: (x: number) => number;
  mapY: (y: number) => number;
  scaleX: number;
  scaleY: number;
  rotationDeg: number;
};

const IDENTITY_TRANSFORM: GroupTransform = {
  mapX: (x) => x,
  mapY: (y) => y,
  scaleX: 1,
  scaleY: 1,
  rotationDeg: 0,
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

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
  const re = new RegExp(`(?:^|[\\s<])${name}="([^"]*)"`);
  const m = re.exec(tag);
  return m ? decodeXmlEntities(m[1]) : null;
}

function hexToRgba(hex: string, opacity: number): string {
  if (opacity >= 0.999) return hex;
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.round(opacity * 1000) / 1000})`;
}

function parseAlpha(xml: string): number {
  const m = /<a:alpha\b[^>]*val="(\d+)"/i.exec(xml);
  if (!m) return 1;
  const val = Number(m[1]);
  if (!Number.isFinite(val)) return 1;
  return Math.max(0, Math.min(1, val / 100_000));
}

function parseCanvasSize(presentationXml: string | null): PptxExtraction['canvas'] {
  const defaultW = 12_192_000;
  const defaultH = 6_858_000;
  const m = presentationXml ? /<p:sldSz\b[^>]*>/i.exec(presentationXml) : null;
  const cx = m ? Number(readAttr(m[0], 'cx')) : Number.NaN;
  const cy = m ? Number(readAttr(m[0], 'cy')) : Number.NaN;
  const widthEmu = Number.isFinite(cx) && cx > 0 ? cx : defaultW;
  const heightEmu = Number.isFinite(cy) && cy > 0 ? cy : defaultH;
  const stageHeightPx = Math.round((heightEmu / widthEmu) * TARGET_STAGE_WIDTH);
  const widthPt = widthEmu / EMU_PER_POINT;
  return {
    widthEmu,
    heightEmu,
    widthPx: Math.round(widthEmu / EMU_PER_PIXEL_1080P),
    heightPx: Math.round(heightEmu / EMU_PER_PIXEL_1080P),
    stageWidthPx: TARGET_STAGE_WIDTH,
    stageHeightPx: stageHeightPx || TARGET_STAGE_HEIGHT,
    ptToStagePx: round1((TARGET_STAGE_WIDTH / widthPt) * 100) / 100,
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

type RelEntry = { target: string; type: string };

function parseRels(relsXml: string | null): Map<string, RelEntry> {
  const map = new Map<string, RelEntry>();
  if (!relsXml) return map;
  const re = /<Relationship\b[^>]*>/gi;
  for (const match of relsXml.matchAll(re)) {
    const id = readAttr(match[0], 'Id');
    const target = readAttr(match[0], 'Target');
    const type = readAttr(match[0], 'Type') ?? '';
    if (id && target) map.set(id, { target, type });
  }
  return map;
}

function resolveColorWithAlpha(
  xml: string,
  themeColors: Record<string, string>,
): { color: string | null; opacity: number } {
  const srgbMatch = /<a:srgbClr\b([^>]*)(?:\/>|>([\s\S]*?)<\/a:srgbClr>)/i.exec(xml);
  if (srgbMatch) {
    const hex = normalizeHex(readAttr(srgbMatch[1], 'val') ?? undefined);
    const opacity = srgbMatch[2] ? parseAlpha(srgbMatch[2]) : 1;
    return { color: hex, opacity };
  }
  const schemeMatch = /<a:schemeClr\b([^>]*)(?:\/>|>([\s\S]*?)<\/a:schemeClr>)/i.exec(xml);
  if (schemeMatch) {
    const scheme = readAttr(schemeMatch[1], 'val');
    const alias =
      scheme === 'bg1'
        ? 'lt1'
        : scheme === 'bg2'
          ? 'lt2'
          : scheme === 'tx1'
            ? 'dk1'
            : scheme === 'tx2'
              ? 'dk2'
              : scheme;
    const color = alias ? (themeColors[alias] ?? null) : null;
    const opacity = schemeMatch[2] ? parseAlpha(schemeMatch[2]) : 1;
    return { color, opacity };
  }
  return { color: null, opacity: 1 };
}

function parseGradient(xml: string, themeColors: Record<string, string>): PptxGradient | null {
  const gradXml = /<a:gradFill\b[^>]*>([\s\S]*?)<\/a:gradFill>/i.exec(xml)?.[1];
  if (!gradXml) return null;

  const stops: PptxGradientStop[] = [];
  for (const m of gradXml.matchAll(/<a:gs\b([^>]*)>([\s\S]*?)<\/a:gs>/gi)) {
    const posRaw = Number(readAttr(m[1], 'pos'));
    const posPct = Number.isFinite(posRaw) ? round1(posRaw / 1000) : 0;
    const { color, opacity } = resolveColorWithAlpha(m[2], themeColors);
    if (color) stops.push({ color, opacity, posPct });
  }
  if (stops.length < 2) return null;
  stops.sort((a, b) => a.posPct - b.posPct);

  const linTag = /<a:lin\b[^>]*>/i.exec(gradXml)?.[0];
  const angRaw = linTag ? Number(readAttr(linTag, 'ang')) : Number.NaN;
  // OOXML 0 deg = left-to-right (CSS 90deg); angle increases clockwise.
  const ooxmlDeg = Number.isFinite(angRaw) ? angRaw / 60_000 : 0;
  const angleDeg = Math.round((ooxmlDeg + 90) % 360);
  const cssStops = stops.map((s) => `${hexToRgba(s.color, s.opacity)} ${s.posPct}%`).join(', ');
  return {
    angleDeg,
    stops,
    css: `linear-gradient(${angleDeg}deg, ${cssStops})`,
  };
}

function parseShadow(
  spPr: string,
  canvas: PptxExtraction['canvas'],
  themeColors: Record<string, string>,
): string | null {
  const m = /<a:outerShdw\b([^>]*)>([\s\S]*?)<\/a:outerShdw>/i.exec(spPr);
  if (!m) return null;
  const attrs = m[1];
  const body = m[2];
  const scale = canvas.stageWidthPx / canvas.widthEmu;
  const blurRad = Number(readAttr(attrs, 'blurRad') ?? 0) * scale;
  const dist = Number(readAttr(attrs, 'dist') ?? 0) * scale;
  const dirDeg = Number(readAttr(attrs, 'dir') ?? 0) / 60_000;
  const rad = (dirDeg * Math.PI) / 180;
  const dx = round1(Math.cos(rad) * dist);
  const dy = round1(Math.sin(rad) * dist);
  const { color, opacity } = resolveColorWithAlpha(body, themeColors);
  const rgba = hexToRgba(color ?? '#000000', opacity);
  return `${dx}px ${dy}px ${round1(blurRad)}px ${rgba}`;
}

function parseXfrm(
  xml: string,
  canvas: PptxExtraction['canvas'],
  parentTransform: GroupTransform,
): {
  bounds: PptxBounds | null;
  rotationDeg: number;
  flipH: boolean;
  flipV: boolean;
} {
  const xfrmMatch = /<a:xfrm\b([^>]*)>([\s\S]*?)<\/a:xfrm>/i.exec(xml);
  if (!xfrmMatch) {
    return { bounds: null, rotationDeg: parentTransform.rotationDeg, flipH: false, flipV: false };
  }
  const attrs = xfrmMatch[1];
  const body = xfrmMatch[2];
  const rotRaw = Number(readAttr(attrs, 'rot'));
  const localRot = Number.isFinite(rotRaw) ? round1(rotRaw / 60_000) : 0;
  const rotationDeg = round1(parentTransform.rotationDeg + localRot);
  const flipH = readAttr(attrs, 'flipH') === '1';
  const flipV = readAttr(attrs, 'flipV') === '1';

  const off = /<a:off\b[^>]*>/i.exec(body)?.[0];
  const ext = /<a:ext\b[^>]*>/i.exec(body)?.[0];
  if (!off || !ext) return { bounds: null, rotationDeg, flipH, flipV };
  const rawX = Number(readAttr(off, 'x'));
  const rawY = Number(readAttr(off, 'y'));
  const rawCx = Number(readAttr(ext, 'cx'));
  const rawCy = Number(readAttr(ext, 'cy'));
  if (![rawX, rawY, rawCx, rawCy].every(Number.isFinite)) {
    return { bounds: null, rotationDeg, flipH, flipV };
  }

  const x = parentTransform.mapX(rawX);
  const y = parentTransform.mapY(rawY);
  const cx = rawCx * parentTransform.scaleX;
  const cy = rawCy * parentTransform.scaleY;

  const xPct = round1((x / canvas.widthEmu) * 100);
  const yPct = round1((y / canvas.heightEmu) * 100);
  const wPct = round1((cx / canvas.widthEmu) * 100);
  const hPct = round1((cy / canvas.heightEmu) * 100);
  const xPx = round1((x / canvas.widthEmu) * canvas.stageWidthPx);
  const yPx = round1((y / canvas.heightEmu) * canvas.stageHeightPx);
  const wPx = round1((cx / canvas.widthEmu) * canvas.stageWidthPx);
  const hPx = round1((cy / canvas.heightEmu) * canvas.stageHeightPx);

  return {
    bounds: { xPct, yPct, wPct, hPct, xPx, yPx, wPx, hPx },
    rotationDeg,
    flipH,
    flipV,
  };
}

function composeGroupTransform(grpSpPr: string, parent: GroupTransform): GroupTransform {
  const xfrmMatch = /<a:xfrm\b([^>]*)>([\s\S]*?)<\/a:xfrm>/i.exec(grpSpPr);
  if (!xfrmMatch) return parent;
  const attrs = xfrmMatch[1];
  const body = xfrmMatch[2];
  const off = /<a:off\b[^>]*>/i.exec(body)?.[0];
  const ext = /<a:ext\b[^>]*>/i.exec(body)?.[0];
  const chOff = /<a:chOff\b[^>]*>/i.exec(body)?.[0];
  const chExt = /<a:chExt\b[^>]*>/i.exec(body)?.[0];
  if (!off || !ext || !chOff || !chExt) return parent;

  const gx = Number(readAttr(off, 'x'));
  const gy = Number(readAttr(off, 'y'));
  const gcx = Number(readAttr(ext, 'cx'));
  const gcy = Number(readAttr(ext, 'cy'));
  const chx = Number(readAttr(chOff, 'x'));
  const chy = Number(readAttr(chOff, 'y'));
  const chcx = Number(readAttr(chExt, 'cx'));
  const chcy = Number(readAttr(chExt, 'cy'));

  if (
    ![gx, gy, gcx, gcy, chx, chy, chcx, chcy].every(Number.isFinite) ||
    chcx === 0 ||
    chcy === 0
  ) {
    return parent;
  }

  const localScaleX = gcx / chcx;
  const localScaleY = gcy / chcy;
  const rotRaw = Number(readAttr(attrs, 'rot'));
  const localRot = Number.isFinite(rotRaw) ? round1(rotRaw / 60_000) : 0;

  return {
    mapX: (x) => parent.mapX(gx + (x - chx) * localScaleX),
    mapY: (y) => parent.mapY(gy + (y - chy) * localScaleY),
    scaleX: parent.scaleX * localScaleX,
    scaleY: parent.scaleY * localScaleY,
    rotationDeg: round1(parent.rotationDeg + localRot),
  };
}

function parseBorderRadiusPx(
  spPr: string,
  geometry: string | null,
  bounds: PptxBounds | null,
): number | null {
  if (!bounds || !geometry) return null;
  const minSide = Math.min(bounds.wPx, bounds.hPx);
  if (geometry === 'ellipse') return round1(minSide / 2);
  if (geometry === 'roundRect' || geometry === 'round2SameRect' || geometry === 'round1Rect') {
    const adjMatch = /<a:gd\b[^>]*name="adj"[^>]*fmla="val\s+(\d+)"/i.exec(spPr);
    const adj = adjMatch ? Number(adjMatch[1]) : 16_667;
    if (Number.isFinite(adj)) {
      return round1((adj / 100_000) * minSide);
    }
  }
  return null;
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
  parentTransform: GroupTransform,
  themeColors: Record<string, string>,
  themeFonts: PptxExtraction['themeFonts'],
  colorCounts: Map<string, number>,
  fontStats: Map<string, { count: number; sizesPt: Set<number>; sizesPx: Set<number> }>,
): PptxShapeSummary | null {
  const spPr = /<p:spPr\b[^>]*>([\s\S]*?)<\/p:spPr>/i.exec(spXml)?.[1] ?? '';
  const { bounds, rotationDeg, flipH, flipV } = parseXfrm(spPr, canvas, parentTransform);
  const geometry = /<a:prstGeom\b[^>]*prst="([^"]+)"/i.exec(spPr)?.[1] ?? null;

  // Strip <a:ln> before inspecting shape fill so stroke fill doesn't bleed into shape fill.
  const spPrNoLn = spPr.replace(/<a:ln\b[^>]*>[\s\S]*?<\/a:ln>/gi, '');
  const hasNoFill = /<a:noFill\b/i.test(spPrNoLn);
  const gradient = hasNoFill ? null : parseGradient(spPrNoLn, themeColors);
  const solidFillXml =
    !hasNoFill && !gradient
      ? /<a:solidFill\b[^>]*>([\s\S]*?)<\/a:solidFill>/i.exec(spPrNoLn)?.[1]
      : undefined;
  const fillResolved = solidFillXml
    ? resolveColorWithAlpha(solidFillXml, themeColors)
    : { color: null, opacity: 1 };

  const lnMatch = /<a:ln\b([^>]*)>([\s\S]*?)<\/a:ln>/i.exec(spPr);
  const lnHasNoFill = lnMatch ? /<a:noFill\b/i.test(lnMatch[2]) : false;
  const strokeResolved =
    lnMatch && !lnHasNoFill
      ? resolveColorWithAlpha(lnMatch[2], themeColors)
      : { color: null, opacity: 1 };
  const lnW = lnMatch ? Number(readAttr(lnMatch[1], 'w')) : Number.NaN;
  const strokeWidthPx =
    strokeResolved.color && Number.isFinite(lnW) && lnW > 0
      ? Math.max(1, round1((lnW / canvas.widthEmu) * canvas.stageWidthPx))
      : strokeResolved.color
        ? 1
        : null;

  const borderRadiusPx = parseBorderRadiusPx(spPr, geometry, bounds);
  const shadow = parseShadow(spPr, canvas, themeColors);

  if (fillResolved.color) {
    colorCounts.set(fillResolved.color, (colorCounts.get(fillResolved.color) ?? 0) + 1);
  }
  if (strokeResolved.color) {
    colorCounts.set(strokeResolved.color, (colorCounts.get(strokeResolved.color) ?? 0) + 1);
  }

  const txBody = /<p:txBody\b[^>]*>([\s\S]*?)<\/p:txBody>/i.exec(spXml)?.[1] ?? '';
  const bodyPrTag = /<a:bodyPr\b[^>]*>/i.exec(txBody)?.[0] ?? '';
  const anchorRaw = readAttr(bodyPrTag, 'anchor');
  const verticalAlign: PptxShapeSummary['verticalAlign'] =
    anchorRaw === 'ctr'
      ? 'middle'
      : anchorRaw === 'b'
        ? 'bottom'
        : anchorRaw === 't'
          ? 'top'
          : null;

  const paragraphs: PptxParagraph[] = [];
  const allRuns: PptxTextRun[] = [];
  const scalePtToPx = canvas.ptToStagePx;

  for (const pMatch of txBody.matchAll(/<a:p\b[^>]*>([\s\S]*?)<\/a:p>/gi)) {
    const pXml = pMatch[1];
    const pPrMatch = /<a:pPr\b([^>]*)(?:\/>|>([\s\S]*?)<\/a:pPr>)/i.exec(pXml);
    const pPrAttrs = pPrMatch?.[1] ?? '';
    const pPrBody = pPrMatch?.[2] ?? '';
    const pAlign = readAttr(pPrAttrs, 'algn');

    let lineHeight: number | null = null;
    const lnSpcPct = /<a:lnSpc>[\s\S]*?<a:spcPct\b[^>]*val="(\d+)"/i.exec(pPrBody)?.[1];
    if (lnSpcPct && Number.isFinite(Number(lnSpcPct))) {
      lineHeight = Math.round((Number(lnSpcPct) / 100_000) * 100) / 100;
    }
    let spaceAfterPx: number | null = null;
    const spcAftPts = /<a:spcAft>[\s\S]*?<a:spcPts\b[^>]*val="(\d+)"/i.exec(pPrBody)?.[1];
    if (spcAftPts && Number.isFinite(Number(spcAftPts))) {
      spaceAfterPx = round1((Number(spcAftPts) / 100) * scalePtToPx);
    }

    const pRuns: PptxTextRun[] = [];
    for (const rMatch of pXml.matchAll(/<a:r\b[^>]*>([\s\S]*?)<\/a:r>/gi)) {
      const rXml = rMatch[1];
      const tRaw = /<a:t\b[^>]*>([\s\S]*?)<\/a:t>/i.exec(rXml)?.[1];
      if (tRaw === undefined) continue;
      const text = decodeXmlEntities(tRaw);
      if (!text) continue;
      const rPr = /<a:rPr\b([^>]*)>([\s\S]*?)<\/a:rPr>/i.exec(rXml);
      const rPrSelf = /<a:rPr\b([^>]*)\/>/i.exec(rXml);
      const rPrAttrs = rPr?.[1] ?? rPrSelf?.[1] ?? '';
      const rPrBody = rPr?.[2] ?? '';

      const szRaw = readAttr(rPrAttrs, 'sz');
      const sizePt = szRaw && Number.isFinite(Number(szRaw)) ? Number(szRaw) / 100 : null;
      const sizePx = sizePt !== null ? round1(sizePt * scalePtToPx) : null;
      const bold = readAttr(rPrAttrs, 'b') === '1';
      const italic = readAttr(rPrAttrs, 'i') === '1';
      const underline = readAttr(rPrAttrs, 'u') !== null && readAttr(rPrAttrs, 'u') !== 'none';
      const spcRaw = readAttr(rPrAttrs, 'spc');
      const letterSpacingPx =
        spcRaw && Number.isFinite(Number(spcRaw))
          ? round1((Number(spcRaw) / 100) * scalePtToPx)
          : null;

      const rawFace = /<a:latin\b[^>]*typeface="([^"]+)"/i.exec(rPrBody)?.[1] ?? null;
      let font = rawFace ? decodeXmlEntities(rawFace) : null;
      if (font === '+mj-lt') font = themeFonts.heading;
      if (font === '+mn-lt') font = themeFonts.body;
      const { color, opacity } = resolveColorWithAlpha(rPrBody, themeColors);
      if (color) colorCounts.set(color, (colorCounts.get(color) ?? 0) + 1);
      if (font) {
        const entry = fontStats.get(font) ?? {
          count: 0,
          sizesPt: new Set<number>(),
          sizesPx: new Set<number>(),
        };
        entry.count += 1;
        if (sizePt !== null) entry.sizesPt.add(sizePt);
        if (sizePx !== null) entry.sizesPx.add(sizePx);
        fontStats.set(font, entry);
      }
      const run: PptxTextRun = {
        text,
        font,
        sizePt,
        sizePx,
        color,
        opacity,
        bold,
        italic,
        underline,
        letterSpacingPx,
      };
      pRuns.push(run);
      allRuns.push(run);
    }

    if (pRuns.length > 0) {
      paragraphs.push({ align: pAlign, lineHeight, spaceAfterPx, runs: pRuns });
    }
  }

  const combinedText = paragraphs
    .map((p) => p.runs.map((r) => r.text).join(''))
    .join('\n')
    .trim();
  const align = paragraphs.find((p) => p.align)?.align ?? null;

  if (!combinedText && !fillResolved.color && !gradient && !strokeResolved.color) return null;

  return {
    kind: 'shape',
    geometry,
    bounds,
    rotationDeg,
    flipH,
    flipV,
    fill: fillResolved.color,
    fillOpacity: fillResolved.opacity,
    gradient,
    stroke: strokeResolved.color,
    strokeWidthPx,
    borderRadiusPx,
    shadow,
    verticalAlign,
    align,
    text: combinedText.slice(0, 800),
    runs: allRuns.slice(0, 20),
    paragraphs,
  };
}

function resolveRelTarget(
  baseDir: string,
  rId: string | null,
  rels: Map<string, RelEntry>,
): string | null {
  if (!rId) return null;
  const rel = rels.get(rId);
  if (!rel) return null;
  return path.posix.normalize(path.posix.join(baseDir, rel.target));
}

function resolveMediaAsset(
  baseDir: string,
  rId: string | null,
  rels: Map<string, RelEntry>,
  mediaMap: Map<string, string>,
): string | null {
  const normalized = resolveRelTarget(baseDir, rId, rels);
  return normalized ? (mediaMap.get(normalized) ?? null) : null;
}

/**
 * Extracts direct child element blocks of a container (`<p:spTree>` or `<p:grpSp>`)
 * in exact document (Z-) order so shapes, pictures, and nested groups layer accurately.
 */
function extractDirectTreeChildren(
  xml: string,
): Array<{ tag: 'p:sp' | 'p:pic' | 'p:grpSp' | 'p:cxnSp'; xml: string }> {
  const result: Array<{ tag: 'p:sp' | 'p:pic' | 'p:grpSp' | 'p:cxnSp'; xml: string }> = [];
  const targets = new Set(['p:sp', 'p:pic', 'p:grpSp', 'p:cxnSp']);
  const tagRe = /<(\/?)(p:sp|p:pic|p:grpSp|p:cxnSp)(?=[\s/>])/g;

  let depth = 0;
  let currentTag: 'p:sp' | 'p:pic' | 'p:grpSp' | 'p:cxnSp' | null = null;
  let startIdx = -1;

  for (const m of xml.matchAll(tagRe)) {
    const isClose = m[1] === '/';
    const name = m[2] as 'p:sp' | 'p:pic' | 'p:grpSp' | 'p:cxnSp';
    const idx = m.index ?? 0;
    if (!targets.has(name)) continue;

    // Check if self-closing
    const endOfTag = xml.indexOf('>', idx);
    const isSelfClosing = !isClose && endOfTag > idx && xml[endOfTag - 1] === '/';

    if (!isClose) {
      if (depth === 0) {
        currentTag = name;
        startIdx = idx;
      }
      if (isSelfClosing) {
        if (depth === 0 && currentTag) {
          result.push({ tag: currentTag, xml: xml.slice(startIdx, endOfTag + 1) });
          currentTag = null;
          startIdx = -1;
        }
      } else {
        depth += 1;
      }
    } else {
      depth -= 1;
      if (depth === 0 && currentTag && endOfTag >= 0) {
        result.push({ tag: currentTag, xml: xml.slice(startIdx, endOfTag + 1) });
        currentTag = null;
        startIdx = -1;
      } else if (depth < 0) {
        depth = 0;
      }
    }
  }
  return result;
}

function walkSpTree(
  containerXml: string,
  baseDir: string,
  rels: Map<string, RelEntry>,
  mediaMap: Map<string, string>,
  canvas: PptxExtraction['canvas'],
  parentTransform: GroupTransform,
  themeColors: Record<string, string>,
  themeFonts: PptxExtraction['themeFonts'],
  colorCounts: Map<string, number>,
  fontStats: Map<string, { count: number; sizesPt: Set<number>; sizesPx: Set<number> }>,
  out: Array<PptxShapeSummary | PptxImageSummary>,
): void {
  const children = extractDirectTreeChildren(containerXml);
  for (const child of children) {
    if (child.tag === 'p:sp' || child.tag === 'p:cxnSp') {
      const parsed = parseShape(
        child.xml,
        canvas,
        parentTransform,
        themeColors,
        themeFonts,
        colorCounts,
        fontStats,
      );
      if (parsed) out.push(parsed);
    } else if (child.tag === 'p:pic') {
      const rId = /<a:blip\b[^>]*r:embed="([^"]+)"/i.exec(child.xml)?.[1] ?? null;
      const asset = resolveMediaAsset(baseDir, rId, rels, mediaMap);
      if (!asset) continue;
      const spPr = /<p:spPr\b[^>]*>([\s\S]*?)<\/p:spPr>/i.exec(child.xml)?.[1] ?? child.xml;
      const { bounds, rotationDeg, flipH, flipV } = parseXfrm(spPr, canvas, parentTransform);
      const geometry = /<a:prstGeom\b[^>]*prst="([^"]+)"/i.exec(spPr)?.[1] ?? null;
      const borderRadiusPx = parseBorderRadiusPx(spPr, geometry, bounds);
      const alphaMod = /<a:alphaModFix\b[^>]*amt="(\d+)"/i.exec(child.xml)?.[1];
      const opacity =
        alphaMod && Number.isFinite(Number(alphaMod)) ? Number(alphaMod) / 100_000 : 1;
      out.push({
        kind: 'image',
        asset,
        bounds,
        rotationDeg,
        flipH,
        flipV,
        opacity,
        borderRadiusPx,
        geometry,
      });
    } else if (child.tag === 'p:grpSp') {
      const grpSpPr = /<p:grpSpPr\b[^>]*>([\s\S]*?)<\/p:grpSpPr>/i.exec(child.xml)?.[1] ?? '';
      const nextTransform = composeGroupTransform(grpSpPr, parentTransform);
      // Strip outer <p:grpSp> wrapper tags so we walk its inner children.
      const firstGt = child.xml.indexOf('>');
      const lastLt = child.xml.lastIndexOf('</p:grpSp>');
      if (firstGt >= 0 && lastLt > firstGt) {
        const inner = child.xml.slice(firstGt + 1, lastLt);
        walkSpTree(
          inner,
          baseDir,
          rels,
          mediaMap,
          canvas,
          nextTransform,
          themeColors,
          themeFonts,
          colorCounts,
          fontStats,
          out,
        );
      }
    }
  }
}

function parseBackground(
  xml: string | null,
  baseDir: string,
  rels: Map<string, RelEntry>,
  mediaMap: Map<string, string>,
  themeColors: Record<string, string>,
): PptxSlideSummary['background'] {
  if (!xml) return { color: null, gradient: null, image: null };
  const bgXml = /<p:bg\b[^>]*>([\s\S]*?)<\/p:bg>/i.exec(xml)?.[1] ?? '';
  if (!bgXml) return { color: null, gradient: null, image: null };
  const gradient = parseGradient(bgXml, themeColors);
  const color = gradient ? null : resolveColorWithAlpha(bgXml, themeColors).color;
  const bgBlipId = /<a:blip\b[^>]*r:embed="([^"]+)"/i.exec(bgXml)?.[1] ?? null;
  const image = resolveMediaAsset(baseDir, bgBlipId, rels, mediaMap);
  return { color, gradient, image };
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
  const fontStats = new Map<
    string,
    { count: number; sizesPt: Set<number>; sizesPx: Set<number> }
  >();
  const slides: PptxSlideSummary[] = [];

  for (const entry of slideEntries.slice(0, MAX_SLIDES_IN_SUMMARY)) {
    const slideXml = readText(entry.path);
    if (!slideXml) continue;
    const relsPath = `ppt/slides/_rels/slide${entry.num}.xml.rels`;
    const rels = parseRels(readText(relsPath));

    let background = parseBackground(slideXml, 'ppt/slides', rels, mediaMap, themeColors);

    // Inherit background from slideLayout -> slideMaster when slide omits <p:bg>
    if (!background.color && !background.gradient && !background.image) {
      const layoutRel = Array.from(rels.values()).find((r) => r.type.endsWith('/slideLayout'));
      if (layoutRel) {
        const layoutPath = path.posix.normalize(path.posix.join('ppt/slides', layoutRel.target));
        const layoutDir = path.posix.dirname(layoutPath);
        const layoutRelsPath = path.posix.join(
          layoutDir,
          '_rels',
          `${path.posix.basename(layoutPath)}.rels`,
        );
        const layoutRels = parseRels(readText(layoutRelsPath));
        background = parseBackground(
          readText(layoutPath),
          layoutDir,
          layoutRels,
          mediaMap,
          themeColors,
        );
        if (!background.color && !background.gradient && !background.image) {
          const masterRel = Array.from(layoutRels.values()).find((r) =>
            r.type.endsWith('/slideMaster'),
          );
          if (masterRel) {
            const masterPath = path.posix.normalize(path.posix.join(layoutDir, masterRel.target));
            const masterDir = path.posix.dirname(masterPath);
            const masterRelsPath = path.posix.join(
              masterDir,
              '_rels',
              `${path.posix.basename(masterPath)}.rels`,
            );
            const masterRels = parseRels(readText(masterRelsPath));
            background = parseBackground(
              readText(masterPath),
              masterDir,
              masterRels,
              mediaMap,
              themeColors,
            );
          }
        }
      }
    }

    if (background.color) {
      colorCounts.set(background.color, (colorCounts.get(background.color) ?? 0) + 3);
    }

    const spTreeMatch = /<p:spTree\b[^>]*>([\s\S]*?)<\/p:spTree>/i.exec(slideXml);
    const elements: Array<PptxShapeSummary | PptxImageSummary> = [];
    if (spTreeMatch) {
      walkSpTree(
        spTreeMatch[1],
        'ppt/slides',
        rels,
        mediaMap,
        canvas,
        IDENTITY_TRANSFORM,
        themeColors,
        themeFonts,
        colorCounts,
        fontStats,
        elements,
      );
    }

    slides.push({
      index: entry.num,
      background,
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
      sizesPt: Array.from(info.sizesPt).sort((a, b) => b - a),
      sizesPx: Array.from(info.sizesPx).sort((a, b) => b - a),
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
  renderReferences?: boolean;
}): Promise<{
  extraction: PptxExtraction;
  summaryRelPath: string;
  assetsRelDir: string;
  referenceImages: string[];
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

  let referenceImages: string[] = [];
  if (opts.renderReferences !== false) {
    const { renderPptxSlideReferences } = await import('./pptx-render.ts');
    const refsDir = path.join(summaryDir, `${extraction.slug}-refs`);
    const absRefs = await renderPptxSlideReferences(opts.bytes, refsDir);
    referenceImages = absRefs.map((p) => path.relative(opts.userCwd, p));
  }

  return {
    extraction,
    summaryRelPath: path.relative(opts.userCwd, summaryPath),
    assetsRelDir: path.relative(opts.userCwd, assetsDir),
    referenceImages,
  };
}

export function buildImportPptxThemePrompt(opts: {
  extraction: PptxExtraction;
  summaryRelPath: string;
  assetsRelDir: string;
  referenceImages?: string[];
  generatedSlideRelPath?: string;
}): string {
  const {
    extraction,
    summaryRelPath,
    assetsRelDir,
    referenceImages = [],
    generatedSlideRelPath,
  } = opts;
  const hasAnimations = extraction.slides.some(
    (s) => s.transition !== null || s.animations.length > 0,
  );
  const lines = [
    `Use the create-theme skill to convert the imported Canva/PowerPoint template "${extraction.sourceFilename}" into a high-fidelity reusable open-slide theme bundle: themes/${extraction.slug}.md and themes/${extraction.slug}.demo.tsx.`,
    `Full extracted OOXML blueprint (z-ordered elements, resolved group transforms, gradients, opacity, border-radius, shadows, and 1920x${extraction.canvas.stageHeightPx} normalized px sizes): ${summaryRelPath}.`,
    referenceImages.length > 0
      ? `Rendered visual reference PNGs (${referenceImages.length} slides) are available at: ${referenceImages.slice(0, 12).join(', ')} — INSPECT THESE IMAGES VISUALLY before writing any TSX so the generated theme matches the original layout, proportions, colors, and decorative elements faithfully.`
      : `No LibreOffice slide renders were available on this machine; follow the exact xPx/yPx/wPx/hPx, sizePx, borderRadiusPx, gradient, and z-order in ${summaryRelPath} strictly instead of improvising generic cards.`,
    generatedSlideRelPath
      ? `A 1:1 deterministic slide deck was also generated at ${generatedSlideRelPath} — you can reference its exact coordinates, asset imports, and styling.`
      : '',
    extraction.assets.length > 0
      ? `Extracted media assets (${extraction.assets.length} files) are saved in ${assetsRelDir}/ — inspect key background/decorative images and import them in themes/${extraction.slug}.demo.tsx (and document their usage in themes/${extraction.slug}.md).`
      : 'No raster/SVG media assets were embedded in this PPTX; recreate decorative shapes with clean CSS/SVG.',
    `Requirements:`,
    `- Do NOT ask scoping questions first — build the reusable theme directly from the extracted blueprint.`,
    `- Use the normalized stage pixel sizes (sizePx, xPx, yPx, wPx, hPx on a 1920x${extraction.canvas.stageHeightPx} canvas) rather than raw PPTX pt values (Canva exports often use 2x canvas scaling).`,
    `- Faithfully reproduce the exact color palette (themeColors + dominantColors + gradients), typography hierarchy (load matching Google Fonts via slide-authoring webfonts pattern, or closest Google Font fallback if proprietary), border-radius, shadows, decorative assets, and recurring layout archetypes (Cover, Section Divider, Content, Comparison/Metric, Closing) from the ${extraction.slideCount} slide(s).`,
    hasAnimations
      ? `- Preserve the template's transitions and animations found in the blueprint by translating them into reusable CSS @keyframes, SlideTransition, and <Steps>/<Step> motion patterns in both the .md Motion section and .demo.tsx.`
      : `- Canva omitted OOXML animation timings in this export; craft cohesive, smooth entrance & reveal CSS @keyframes + SlideTransition + <Steps> matching the template's visual vibe and document them in the Motion section.`,
    `- Make themes/${extraction.slug}.demo.tsx showcase the key layout archetypes cleanly so it previews live in the Themes gallery.`,
  ].filter(Boolean);
  return lines.join('\n');
}
