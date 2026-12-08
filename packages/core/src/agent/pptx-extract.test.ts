import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { generatePptxDeckTsx, writeGeneratedPptxDeck } from './pptx-codegen.ts';
import { buildImportPptxThemePrompt, extractPptxData, savePptxImport } from './pptx-extract.ts';

function makeSamplePptx(): Uint8Array {
  const presentationXml = `<?xml version="1.0" encoding="UTF-8"?>
<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldSz cx="12192000" cy="6858000"/>
</p:presentation>`;

  const themeXml = `<?xml version="1.0" encoding="UTF-8"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <a:themeElements>
    <a:clrScheme name="Canva">
      <a:dk1><a:srgbClr val="111318"/></a:dk1>
      <a:lt1><a:srgbClr val="FAF8F5"/></a:lt1>
      <a:accent1><a:srgbClr val="E05A3F"/></a:accent1>
    </a:clrScheme>
    <a:fontScheme name="CanvaFonts">
      <a:majorFont><a:latin typeface="Playfair Display"/></a:majorFont>
      <a:minorFont><a:latin typeface="Inter"/></a:minorFont>
    </a:fontScheme>
  </a:themeElements>
</a:theme>`;

  const slide1Xml = `<?xml version="1.0" encoding="UTF-8"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
       xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="111318"/></a:solidFill></p:bgPr></p:bg>
    <p:spTree>
      <p:sp>
        <p:spPr>
          <a:xfrm><a:off x="1219200" y="685800"/><a:ext cx="6096000" cy="1371600"/></a:xfrm>
          <a:prstGeom prst="roundRect"/>
          <a:solidFill><a:srgbClr val="E05A3F"/></a:solidFill>
        </p:spPr>
        <p:txBody>
          <a:p>
            <a:pPr algn="l"/>
            <a:r>
              <a:rPr sz="4800" b="1"><a:solidFill><a:srgbClr val="FAF8F5"/></a:solidFill><a:latin typeface="Playfair Display"/></a:rPr>
              <a:t>Pitch Deck Title</a:t>
            </a:r>
          </a:p>
        </p:txBody>
      </p:sp>
      <p:pic>
        <p:blipFill><a:blip r:embed="rId2"/></p:blipFill>
        <p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="6858000"/></a:xfrm></p:spPr>
      </p:pic>
    </p:spTree>
  </p:cSld>
  <p:transition spd="med" p14:dur="500"><p:fade/></p:transition>
  <p:timing>
    <p:tnLst><p:par><p:cTn id="1" presetClass="entr" presetID="10" dur="450"/></p:par></p:tnLst>
  </p:timing>
</p:sld>`;

  const slide1Rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Target="../media/hero-bg.png"/>
</Relationships>`;

  return zipSync({
    'ppt/presentation.xml': strToU8(presentationXml),
    'ppt/theme/theme1.xml': strToU8(themeXml),
    'ppt/slides/slide1.xml': strToU8(slide1Xml),
    'ppt/slides/_rels/slide1.xml.rels': strToU8(slide1Rels),
    'ppt/media/hero-bg.png': new Uint8Array([137, 80, 78, 71]),
  });
}

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await mkdtemp(path.join(tmpdir(), 'open-slide-pptx-'));
});

afterEach(async () => {
  await rm(tmpDir, { recursive: true, force: true });
});

describe('extractPptxData', () => {
  it('extracts palette, fonts, layout bounds, media, transitions, and animations', () => {
    const { extraction, mediaFiles } = extractPptxData(makeSamplePptx(), 'Canva Editorial.pptx');

    expect(extraction.slug).toBe('canva-editorial');
    expect(extraction.canvas).toMatchObject({ widthPx: 1920, heightPx: 1080 });
    expect(extraction.themeColors).toMatchObject({
      dk1: '#111318',
      lt1: '#FAF8F5',
      accent1: '#E05A3F',
    });
    expect(extraction.themeFonts).toEqual({ heading: 'Playfair Display', body: 'Inter' });
    expect(extraction.assets).toEqual(['hero-bg.png']);
    expect(mediaFiles.has('hero-bg.png')).toBe(true);
    expect(extraction.slides).toHaveLength(1);

    const [slide] = extraction.slides;
    expect(slide.background).toEqual({ color: '#111318', gradient: null, image: null });
    expect(slide.transition).toEqual({ type: 'fade', speed: 'med', durationMs: 500 });
    expect(slide.animations).toEqual([{ presetClass: 'entr', presetId: '10', durationMs: 450 }]);
    expect(slide.elements[0]).toMatchObject({
      kind: 'shape',
      geometry: 'roundRect',
      fill: '#E05A3F',
      text: 'Pitch Deck Title',
      bounds: { xPct: 10, yPct: 10, wPct: 50, hPct: 20 },
    });
    expect(slide.elements[1]).toMatchObject({
      kind: 'image',
      asset: 'hero-bg.png',
      bounds: { xPct: 0, yPct: 0, wPct: 100, hPct: 100 },
    });
  });
});

describe('savePptxImport & buildImportPptxThemePrompt', () => {
  it('writes JSON blueprint and media assets and builds a create-theme prompt', async () => {
    const saved = await savePptxImport({
      bytes: makeSamplePptx(),
      sourceFilename: 'My Canva Deck.pptx',
      userCwd: tmpDir,
      globalAssetsRoot: path.join(tmpDir, 'assets'),
      renderReferences: false,
    });

    expect(existsSync(path.join(tmpDir, saved.summaryRelPath))).toBe(true);
    expect(existsSync(path.join(tmpDir, saved.assetsRelDir, 'hero-bg.png'))).toBe(true);

    const parsedSummary = JSON.parse(
      await readFile(path.join(tmpDir, saved.summaryRelPath), 'utf8'),
    ) as { slug: string };
    expect(parsedSummary.slug).toBe('my-canva-deck');

    const prompt = buildImportPptxThemePrompt(saved);
    expect(prompt).toContain('themes/my-canva-deck.md');
    expect(prompt).toContain('themes/my-canva-deck.demo.tsx');
    expect(prompt).toContain("Preserve the template's transitions and animations");
  });
});

describe('high-fidelity OOXML extraction & 1:1 TSX codegen', () => {
  it('preserves Z-order, resolves <p:grpSp> transforms, gradients, opacity, and normalizes Canva 2x font sizes', () => {
    const presentationXml = `<?xml version="1.0" encoding="UTF-8"?>
<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldSz cx="18288000" cy="10287000"/>
</p:presentation>`;

    const slide1Xml = `<?xml version="1.0" encoding="UTF-8"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
       xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <p:cSld>
    <p:spTree>
      <p:pic>
        <p:blipFill><a:blip r:embed="rId2"/></p:blipFill>
        <p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="18288000" cy="10287000"/></a:xfrm></p:spPr>
      </p:pic>
      <p:grpSp>
        <p:grpSpPr>
          <a:xfrm>
            <a:off x="1828800" y="1028700"/><a:ext cx="9144000" cy="5143500"/>
            <a:chOff x="0" y="0"/><a:chExt cx="1000" cy="1000"/>
          </a:xfrm>
        </p:grpSpPr>
        <p:sp>
          <p:spPr>
            <a:xfrm rot="5400000"><a:off x="500" y="200"/><a:ext cx="500" cy="400"/></a:xfrm>
            <a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 25000"/></a:avLst></a:prstGeom>
            <a:gradFill>
              <a:gsLst>
                <a:gs pos="0"><a:srgbClr val="7363A8"/></a:gs>
                <a:gs pos="100000"><a:srgbClr val="85D0B6"><a:alpha val="50000"/></a:srgbClr></a:gs>
              </a:gsLst>
              <a:lin ang="5400000"/>
            </a:gradFill>
          </p:spPr>
          <p:txBody>
            <a:p>
              <a:pPr algn="ctr"/>
              <a:r>
                <a:rPr sz="2400" b="1"><a:srgbClr val="FFFFFF"/><a:latin typeface="DM Sans Bold"/></a:rPr>
                <a:t>Grouped Card</a:t>
              </a:r>
            </a:p>
          </p:txBody>
        </p:sp>
      </p:grpSp>
    </p:spTree>
  </p:cSld>
</p:sld>`;

    const slide1Rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Target="../media/bg.png"/>
</Relationships>`;

    const bytes = zipSync({
      'ppt/presentation.xml': strToU8(presentationXml),
      'ppt/slides/slide1.xml': strToU8(slide1Xml),
      'ppt/slides/_rels/slide1.xml.rels': strToU8(slide1Rels),
      'ppt/media/bg.png': new Uint8Array([137, 80, 78, 71]),
    });

    const { extraction } = extractPptxData(bytes, 'Canva 2x Deck.pptx');
    const [slide] = extraction.slides;
    // Z-order: background image comes BEFORE grouped shape
    expect(slide.elements).toHaveLength(2);
    expect(slide.elements[0].kind).toBe('image');
    expect(slide.elements[1].kind).toBe('shape');

    const shape = slide.elements[1];
    if (shape.kind !== 'shape') throw new Error('expected shape');
    // Group starts at 10% x, width 50%; child at 500/1000 -> xPct = 10 + 25 = 35%, wPct = 25%
    expect(shape.bounds).toMatchObject({ xPct: 35, yPct: 20, wPct: 25, hPct: 20 });
    expect(shape.rotationDeg).toBe(90);
    expect(shape.gradient?.css).toContain(
      'linear-gradient(180deg, #7363A8 0%, rgba(133, 208, 182, 0.5) 100%)',
    );
    // Canva 2x (1440pt wide) -> 24pt scales to 32px on 1920px stage
    expect(shape.runs[0].sizePx).toBe(32);

    const tsx = generatePptxDeckTsx({
      extraction,
      assetsImportPrefix: '../../assets/pptx-import/canva-2x-deck',
    });
    expect(tsx).toContain(`import asset0 from "../../assets/pptx-import/canva-2x-deck/bg.png";`);
    expect(tsx).toContain('export const design: DesignSystem =');
    expect(tsx).toContain('export const meta: SlideMeta =');
    expect(tsx).toContain('Grouped Card');
    expect(tsx).toContain('export default [Slide1] satisfies Page[];');
  });

  it('writes a 1:1 slide deck file to slides/<slug>/index.tsx', async () => {
    const { extraction } = extractPptxData(makeSamplePptx(), 'Thesis Deck.pptx');
    const out = await writeGeneratedPptxDeck({
      extraction,
      slidesRoot: path.join(tmpDir, 'slides'),
      globalAssetsRoot: path.join(tmpDir, 'assets'),
      userCwd: tmpDir,
    });
    expect(out.slideId).toBe('thesis-deck');
    expect(out.slideRelPath).toBe(path.join('slides', 'thesis-deck', 'index.tsx'));
    const written = await readFile(path.join(tmpDir, out.slideRelPath), 'utf8');
    expect(written).toContain('Pitch Deck Title');
  });
});
