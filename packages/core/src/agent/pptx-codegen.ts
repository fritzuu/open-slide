import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  PptxExtraction,
  PptxImageSummary,
  PptxParagraph,
  PptxShapeSummary,
  PptxSlideSummary,
  PptxTextRun,
} from './pptx-extract.ts';

const SYSTEM_FONTS = new Set([
  'arial',
  'calibri',
  'cambria',
  'comic sans ms',
  'consolas',
  'courier new',
  'georgia',
  'helvetica',
  'helvetica neue',
  'impact',
  'lucida console',
  'segoe ui',
  'tahoma',
  'times new roman',
  'trebuchet ms',
  'verdana',
]);

function normalizeFontFamily(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/\s+(Thin|ExtraLight|Light|Regular|Medium|SemiBold|Bold|ExtraBold|Black|Italic)$/i, '')
    .trim();
  return cleaned || raw.trim();
}

function isBoldVariantName(raw: string | null): boolean {
  if (!raw) return false;
  return /\b(SemiBold|Bold|ExtraBold|Black)\b/i.test(raw);
}

function hexToCss(hex: string, opacity: number): string {
  if (opacity >= 0.999) return hex;
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.round(opacity * 1000) / 1000})`;
}

function mapTextAlign(algn: string | null): 'left' | 'center' | 'right' | 'justify' | undefined {
  if (algn === 'ctr') return 'center';
  if (algn === 'r') return 'right';
  if (algn === 'just') return 'justify';
  if (algn === 'l') return 'left';
  return undefined;
}

function buildTransform(rot: number, flipH: boolean, flipV: boolean): string | undefined {
  const parts: string[] = [];
  if (Math.abs(rot) > 0.05) parts.push(`rotate(${rot}deg)`);
  if (flipH) parts.push('scaleX(-1)');
  if (flipV) parts.push('scaleY(-1)');
  return parts.length > 0 ? parts.join(' ') : undefined;
}

function collectGoogleFontHref(extraction: PptxExtraction): string | null {
  const families = new Set<string>();
  for (const f of extraction.fontsUsed) {
    const base = normalizeFontFamily(f.family);
    if (base && !SYSTEM_FONTS.has(base.toLowerCase())) families.add(base);
  }
  for (const f of [extraction.themeFonts.heading, extraction.themeFonts.body]) {
    const base = normalizeFontFamily(f);
    if (base && !SYSTEM_FONTS.has(base.toLowerCase())) families.add(base);
  }
  if (families.size === 0) return null;
  const query = Array.from(families)
    .slice(0, 6)
    .map((f) => `family=${encodeURIComponent(f)}:ital,wght@0,400;0,600;0,700;0,800;1,400;1,700`)
    .join('&');
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

function collectUsedAssets(slides: PptxSlideSummary[]): string[] {
  const used = new Set<string>();
  for (const slide of slides) {
    if (slide.background.image) used.add(slide.background.image);
    for (const el of slide.elements) {
      if (el.kind === 'image') used.add(el.asset);
    }
  }
  return Array.from(used).sort();
}

function renderRunJsx(run: PptxTextRun, defaultFont: string, defaultColor: string): string {
  const style: Record<string, string | number> = {};
  const family = normalizeFontFamily(run.font);
  if (family && family !== defaultFont) style.fontFamily = `"${family}", sans-serif`;
  if (run.sizePx !== null) style.fontSize = run.sizePx;
  if (run.color) style.color = hexToCss(run.color, run.opacity);
  else if (defaultColor) style.color = defaultColor;
  if (run.bold || isBoldVariantName(run.font)) style.fontWeight = 700;
  if (run.italic) style.fontStyle = 'italic';
  if (run.underline) style.textDecoration = 'underline';
  if (run.letterSpacingPx !== null && Math.abs(run.letterSpacingPx) > 0.05) {
    style.letterSpacing = `${run.letterSpacingPx}px`;
  }
  const textLiteral = JSON.stringify(run.text);
  if (Object.keys(style).length === 0) return `{${textLiteral}}`;
  return `<span style={${JSON.stringify(style)}}>{${textLiteral}}</span>`;
}

function renderParagraphJsx(
  p: PptxParagraph,
  idx: number,
  defaultFont: string,
  defaultColor: string,
): string {
  const style: Record<string, string | number> = {
    margin: 0,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  };
  const align = mapTextAlign(p.align);
  if (align) style.textAlign = align;
  if (p.lineHeight !== null) style.lineHeight = p.lineHeight;
  else style.lineHeight = 1.25;
  if (p.spaceAfterPx !== null && p.spaceAfterPx > 0) style.marginBottom = p.spaceAfterPx;
  const children = p.runs.map((r) => renderRunJsx(r, defaultFont, defaultColor)).join('');
  return `      <p key={${idx}} style={${JSON.stringify(style)}}>${children}</p>`;
}

function renderShapeJsx(
  shape: PptxShapeSummary,
  idx: number,
  defaultFont: string,
  defaultColor: string,
): string | null {
  if (!shape.bounds) return null;
  const { xPx, yPx, wPx, hPx } = shape.bounds;
  const style: Record<string, string | number> = {
    position: 'absolute',
    left: xPx,
    top: yPx,
    width: wPx,
    height: hPx,
    boxSizing: 'border-box',
  };

  if (shape.gradient) {
    style.background = shape.gradient.css;
  } else if (shape.fill) {
    style.background = hexToCss(shape.fill, shape.fillOpacity);
  }
  if (shape.stroke) {
    style.border = `${shape.strokeWidthPx ?? 1}px solid ${shape.stroke}`;
  }
  if (shape.geometry === 'ellipse') {
    style.borderRadius = '50%';
  } else if (shape.borderRadiusPx !== null && shape.borderRadiusPx > 0) {
    style.borderRadius = shape.borderRadiusPx;
  }
  if (shape.shadow) style.boxShadow = shape.shadow;

  const transform = buildTransform(shape.rotationDeg, shape.flipH, shape.flipV);
  if (transform) style.transform = transform;

  const hasText = shape.paragraphs.length > 0;
  if (hasText) {
    style.display = 'flex';
    style.flexDirection = 'column';
    style.justifyContent =
      shape.verticalAlign === 'bottom'
        ? 'flex-end'
        : shape.verticalAlign === 'middle'
          ? 'center'
          : 'flex-start';
    style.padding = '4px 8px';
    style.fontFamily = `"${defaultFont}", system-ui, sans-serif`;
  }

  if (!hasText) {
    return `    <div key="el-${idx}" style={${JSON.stringify(style)}} />`;
  }

  const pLines = shape.paragraphs
    .map((p, pIdx) => renderParagraphJsx(p, pIdx, defaultFont, defaultColor))
    .join('\n');
  return `    <div key="el-${idx}" style={${JSON.stringify(style)}}>\n${pLines}\n    </div>`;
}

function renderImageJsx(
  img: PptxImageSummary,
  idx: number,
  assetVarMap: Map<string, string>,
): string | null {
  if (!img.bounds) return null;
  const varName = assetVarMap.get(img.asset);
  if (!varName) return null;
  const { xPx, yPx, wPx, hPx } = img.bounds;
  const style: Record<string, string | number> = {
    position: 'absolute',
    left: xPx,
    top: yPx,
    width: wPx,
    height: hPx,
    objectFit: 'fill',
    display: 'block',
    pointerEvents: 'none',
  };
  if (img.geometry === 'ellipse') {
    style.borderRadius = '50%';
  } else if (img.borderRadiusPx !== null && img.borderRadiusPx > 0) {
    style.borderRadius = img.borderRadiusPx;
  }
  if (img.opacity < 0.999) style.opacity = Math.round(img.opacity * 1000) / 1000;
  const transform = buildTransform(img.rotationDeg, img.flipH, img.flipV);
  if (transform) style.transform = transform;

  return `    <img key="el-${idx}" src={${varName}} alt="" style={${JSON.stringify(style)}} />`;
}

export function generatePptxDeckTsx(opts: {
  extraction: PptxExtraction;
  assetsImportPrefix: string;
}): string {
  const { extraction, assetsImportPrefix } = opts;
  const usedAssets = collectUsedAssets(extraction.slides);
  const assetVarMap = new Map<string, string>();
  usedAssets.forEach((file, i) => {
    assetVarMap.set(file, `asset${i}`);
  });

  const displayFont =
    normalizeFontFamily(extraction.fontsUsed[0]?.family ?? extraction.themeFonts.heading) ??
    'Inter';
  const bodyFont =
    normalizeFontFamily(extraction.fontsUsed[1]?.family ?? extraction.themeFonts.body) ??
    displayFont;
  const bgColor = extraction.slides[0]?.background.color ?? extraction.themeColors.lt1 ?? '#FFFFFF';
  const textColor =
    extraction.dominantColors.find((c) => c.hex !== bgColor)?.hex ??
    extraction.themeColors.dk1 ??
    '#111111';
  const accentColor =
    extraction.dominantColors.find((c) => c.hex !== bgColor && c.hex !== textColor)?.hex ??
    extraction.themeColors.accent1 ??
    '#6366F1';

  const fontHref = collectGoogleFontHref(extraction);
  const title = extraction.sourceFilename.replace(/\.pptx$/i, '').trim() || extraction.slug;

  const lines: string[] = [
    `import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';`,
  ];

  for (const [file, varName] of assetVarMap.entries()) {
    const rel = `${assetsImportPrefix.replace(/\/$/, '')}/${file}`;
    lines.push(`import ${varName} from ${JSON.stringify(rel)};`);
  }

  lines.push('');
  lines.push(`export const design: DesignSystem = {`);
  lines.push(
    `  palette: { bg: ${JSON.stringify(bgColor)}, text: ${JSON.stringify(textColor)}, accent: ${JSON.stringify(accentColor)} },`,
  );
  lines.push(`  fonts: {`);
  lines.push(`    display: ${JSON.stringify(`"${displayFont}", system-ui, sans-serif`)},`);
  lines.push(`    body: ${JSON.stringify(`"${bodyFont}", system-ui, sans-serif`)},`);
  lines.push(`  },`);
  lines.push(`  typeScale: { hero: 96, body: 32 },`);
  lines.push(`  radius: 12,`);
  lines.push(`};`);
  lines.push('');
  lines.push(`export const meta: SlideMeta = {`);
  lines.push(`  title: ${JSON.stringify(title)},`);
  lines.push(`  createdAt: ${JSON.stringify(new Date().toISOString())},`);
  lines.push(`};`);

  if (fontHref) {
    lines.push('');
    lines.push(`const FONT_LINK_ID = ${JSON.stringify(`osd-pptx-font-${extraction.slug}`)};`);
    lines.push(`const FONT_HREF = ${JSON.stringify(fontHref)};`);
    lines.push(`if (typeof document !== 'undefined') {`);
    lines.push(`  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;`);
    lines.push(`  if (!link) {`);
    lines.push(`    link = document.createElement('link');`);
    lines.push(`    link.id = FONT_LINK_ID;`);
    lines.push(`    link.rel = 'stylesheet';`);
    lines.push(`    document.head.appendChild(link);`);
    lines.push(`  }`);
    lines.push(`  if (link.href !== FONT_HREF) link.href = FONT_HREF;`);
    lines.push(`}`);
  }

  const slideNames: string[] = [];
  for (const slide of extraction.slides) {
    const fnName = `Slide${slide.index}`;
    slideNames.push(fnName);

    const stageStyle: Record<string, string | number> = {
      position: 'relative',
      width: extraction.canvas.stageWidthPx,
      height: extraction.canvas.stageHeightPx,
      overflow: 'hidden',
      background: slide.background.gradient?.css ?? slide.background.color ?? bgColor,
    };

    const bodyParts: string[] = [];
    if (slide.background.image) {
      const bgVar = assetVarMap.get(slide.background.image);
      if (bgVar) {
        bodyParts.push(
          `    <img src={${bgVar}} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />`,
        );
      }
    }

    slide.elements.forEach((el, idx) => {
      const rendered =
        el.kind === 'image'
          ? renderImageJsx(el, idx, assetVarMap)
          : renderShapeJsx(el, idx, bodyFont, textColor);
      if (rendered) bodyParts.push(rendered);
    });

    lines.push('');
    lines.push(`const ${fnName}: Page = () => (`);
    lines.push(`  <div style={${JSON.stringify(stageStyle)}}>`);
    if (bodyParts.length > 0) lines.push(bodyParts.join('\n'));
    lines.push(`  </div>`);
    lines.push(`);`);
  }

  lines.push('');
  lines.push(`export default [${slideNames.join(', ')}] satisfies Page[];`);
  lines.push('');
  return lines.join('\n');
}

export async function writeGeneratedPptxDeck(opts: {
  extraction: PptxExtraction;
  slidesRoot: string;
  globalAssetsRoot: string;
  userCwd: string;
}): Promise<{ slideId: string; slideRelPath: string }> {
  const slideId = opts.extraction.slug;
  const slideDir = path.join(opts.slidesRoot, slideId);
  const slideFile = path.join(slideDir, 'index.tsx');
  const assetsDir = path.join(opts.globalAssetsRoot, 'pptx-import', opts.extraction.slug);
  const relToAssets = path.relative(slideDir, assetsDir).split(path.sep).join('/');
  const tsx = generatePptxDeckTsx({
    extraction: opts.extraction,
    assetsImportPrefix: relToAssets,
  });

  await fs.mkdir(slideDir, { recursive: true });
  await fs.writeFile(slideFile, tsx, 'utf8');

  return {
    slideId,
    slideRelPath: path.relative(opts.userCwd, slideFile),
  };
}
