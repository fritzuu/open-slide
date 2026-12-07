import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
    expect(slide.background).toEqual({ color: '#111318', image: null });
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
