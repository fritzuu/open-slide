import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  Step,
  Steps,
  useIsActivePage,
  useSlidePageNumber,
} from '@open-slide/core';
import { type CSSProperties, type ReactNode, useId } from 'react';
import wcCivil from './assets/wordcloud-civil.png';
import wcOverall from './assets/wordcloud-overall.png';
import wcToxic from './assets/wordcloud-toxic.png';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap';
const FONT_LINK_ID = 'osd-webfont-steamguard-dota2';
const STYLE_ID = 'osd-styles-steamguard-dota2';
const KEYFRAMES = `
@keyframes fw-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes fw-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes fw-rise { from { transform: scaleY(0) } to { transform: scaleY(1) } }
@keyframes fw-grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }
`;

if (typeof document !== 'undefined') {
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== FONT_HREF) link.href = FONT_HREF;

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== KEYFRAMES) style.textContent = KEYFRAMES;
}

export const design: DesignSystem = {
  palette: { bg: '#FFFEFC', text: '#191919', accent: '#E8553B' },
  fonts: {
    display: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
  },
  typeScale: { hero: 132, body: 30 },
  radius: 24,
};

const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

const BODY = '#5F5E5B';
const MUTED = '#9B9A97';
const RULE = 'rgba(25,25,25,0.12)';
const TRACK = 'rgba(25,25,25,0.09)';
const NEUTRAL = '#E7E5E0';
const PAPER = '#FFFFFF';

const YELLOW = '#F8DA7E';
const BLUE = '#8DBDEB';
const GREEN = '#A6D4B2';
const HIGHLIGHT = '#FCE38A';
const HIGHLIGHT_PINK = '#FADDE4';

const TINT_YELLOW = '#FBF3DB';
const TINT_BLUE = '#E7F3F8';
const TINT_PINK = '#FAF1F5';
const TINT_GREEN = '#EDF3EC';

const OK = '#448361';
const WARN = '#B07A12';
const NOTE = '#3E7FCF';

const X0 = 120;
const W = 1680;
const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';

// Clean theme constants in use across all 14 slides

export const transition: SlideTransition = {
  duration: 240,
  exit: {
    duration: 240,
    easing: EASE_IN,
    keyframes: [{ opacity: 1 }, { opacity: 1 }],
  },
  enter: {
    duration: 240,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

const abs = (left: number, top: number, width?: number, height?: number): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
});

const root: CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
  fontVariantNumeric: 'tabular-nums',
  WebkitFontSmoothing: 'antialiased',
};

const Title = ({ children }: { children: ReactNode }) => (
  <h1
    style={{
      margin: 0,
      fontFamily: 'var(--osd-font-display)',
      fontSize: 'var(--osd-size-hero)',
      fontWeight: 780,
      lineHeight: 0.98,
      letterSpacing: '-0.04em',
      wordSpacing: '0.06em',
      color: 'var(--osd-text)',
    }}
  >
    {children}
  </h1>
);

const Heading = ({ children, size = 84 }: { children: ReactNode; size?: number }) => (
  <h2
    style={{
      margin: 0,
      fontFamily: 'var(--osd-font-display)',
      fontSize: size,
      fontWeight: 780,
      lineHeight: 1.04,
      letterSpacing: size >= 96 ? '-0.04em' : '-0.03em',
      wordSpacing: '0.05em',
      color: 'var(--osd-text)',
    }}
  >
    {children}
  </h2>
);

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      fontFamily: 'var(--osd-font-body)',
      fontSize: 24,
      fontWeight: 650,
      letterSpacing: '-0.01em',
      color: 'var(--osd-accent)',
    }}
  >
    {children}
  </div>
);

const Highlight = ({ children, color = HIGHLIGHT }: { children: ReactNode; color?: string }) => (
  <span
    style={{
      background: color,
      borderRadius: '6px 12px 8px 14px',
      padding: '0 8px',
      margin: '0 -2px',
      color: 'var(--osd-text)',
      WebkitBoxDecorationBreak: 'clone',
      boxDecorationBreak: 'clone',
    }}
  >
    {children}
  </span>
);

const TintCard = ({
  tint = TINT_BLUE,
  style,
  children,
}: {
  tint?: string;
  style?: CSSProperties;
  children: ReactNode;
}) => (
  <div
    style={{
      position: 'relative',
      boxSizing: 'border-box',
      borderRadius: 'var(--osd-radius)',
      background: tint,
      padding: '28px 34px',
      ...style,
    }}
  >
    {children}
  </div>
);

const Mark = ({ size = 24 }: { size?: number }) => (
  <svg
    aria-hidden="true"
    width={size * 0.85}
    height={size}
    viewBox="0 0 22 26"
    style={{ display: 'block' }}
  >
    <path
      d="M11 1.5L20 5.5V13C20 18.8 15.8 22.8 11 24.5C6.2 22.8 2 18.8 2 13V5.5L11 1.5Z"
      fill="#191919"
    />
    <circle cx="11" cy="11.5" r="3.4" fill="#FFFEFC" />
  </svg>
);

const Footer = ({
  brand = 'SteamGuard',
  label = 'Dota 2 Toxicity & Beginner-Hostility Intelligence',
}: {
  brand?: string;
  label?: string;
}) => {
  const { current, total } = useSlidePageNumber();
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return (
    <div
      style={{
        position: 'absolute',
        left: X0,
        right: X0,
        top: 1004,
        height: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: 'var(--osd-font-body)',
        fontSize: 21,
        color: MUTED,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Mark size={24} />
        <span style={{ color: 'var(--osd-text)', fontWeight: 720, letterSpacing: '-0.02em' }}>
          {brand}
        </span>
        <span style={{ marginLeft: 8 }}>{label}</span>
      </span>
      <span>
        {pad2(current)} / {pad2(total)}
      </span>
    </div>
  );
};

const Ink = ({
  width,
  height,
  viewBox,
  style,
  wobble = 2.1,
  children,
}: {
  width: number;
  height: number;
  viewBox?: string;
  style?: CSSProperties;
  wobble?: number;
  children: ReactNode;
}) => {
  const id = `sg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={viewBox ?? `0 0 ${width} ${height}`}
      fill="none"
      stroke="#191919"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', overflow: 'visible', ...style }}
    >
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={4} />
          <feDisplacementMap in="SourceGraphic" scale={wobble} />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </svg>
  );
};

const Stroke = ({
  d,
  live,
  delay = 0.3,
  dur = 0.7,
  color = '#191919',
  width = 3.2,
}: {
  d: string;
  live: boolean;
  delay?: number;
  dur?: number;
  color?: string;
  width?: number;
}) => (
  <path
    d={d}
    pathLength={1}
    strokeDasharray={1}
    stroke={color}
    strokeWidth={width}
    fill="none"
    style={{
      animation: live ? `fw-draw ${dur}s ${EASE_OUT} ${delay}s both` : undefined,
    }}
  />
);

const loopPath = (w: number, h: number) => {
  const p = (x: number, y: number) => `${((x * w) / 100).toFixed(1)} ${((y * h) / 100).toFixed(1)}`;
  return `M${p(30, 8)}C${p(55, 2)} ${p(90, 8)} ${p(96, 40)}C${p(100, 70)} ${p(72, 94)} ${p(42, 93)}C${p(14, 92)} ${p(2, 74)} ${p(4, 50)}C${p(6, 26)} ${p(26, 10)} ${p(56, 5)}`;
};

const CircleDoodle = ({
  x,
  y,
  w,
  h,
  live,
  color = '#E8553B',
  delay = 0.4,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  live: boolean;
  color?: string;
  delay?: number;
}) => (
  <Ink width={w} height={h} wobble={1.6} style={{ position: 'absolute', left: x, top: y }}>
    <Stroke d={loopPath(w, h)} color={color} width={3.6} live={live} delay={delay} dur={0.8} />
  </Ink>
);

const Sparkle = ({
  x,
  y,
  s = 1,
  fill = YELLOW,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -20Q3 -3 20 0Q3 3 0 20Q-3 3 -20 0Q-3 -3 0 -20Z"
    fill={fill}
    strokeWidth={3 / s}
  />
);

const CoverMetric = ({
  label,
  value,
  sub,
  tint,
  left,
}: {
  label: string;
  value: string;
  sub: string;
  tint: string;
  left: number;
}) => (
  <TintCard tint={tint} style={{ ...abs(left, 756, 396, 196), padding: '24px 28px' }}>
    <div style={{ fontSize: 21, fontWeight: 600, color: BODY }}>{label}</div>
    <div
      style={{
        fontSize: 40,
        fontWeight: 780,
        letterSpacing: '-0.035em',
        lineHeight: 1.12,
        marginTop: 14,
        color: 'var(--osd-text)',
        whiteSpace: 'nowrap',
      }}
    >
      {value}
    </div>
    <div style={{ fontSize: 20, color: BODY, marginTop: 12 }}>{sub}</div>
  </TintCard>
);

const Cover: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={{ ...abs(X0, 88), display: 'flex', alignItems: 'center', gap: 14 }}>
        <Mark size={30} />
        <span style={{ fontSize: 28, fontWeight: 760, letterSpacing: '-0.03em' }}>SteamGuard</span>
        <span style={{ fontSize: 22, color: MUTED, marginLeft: 10 }}>
          Proyek Akhir Data Mining · Steam AppID 570 (Dota 2)
        </span>
      </div>

      <div style={abs(X0, 174, 1020)}>
        <Eyebrow>Presentasi Akhir · Pipeline NLP &amp; Sentiment Intelligence</Eyebrow>
        <div style={{ marginTop: 22 }}>
          <Title>
            SteamGuard
            <br />
            Dota 2 Toxicity
            <br />
            Intelligence.
          </Title>
        </div>
        <p
          style={{
            margin: '32px 0 0',
            fontSize: 'var(--osd-size-body)',
            lineHeight: 1.45,
            color: BODY,
            maxWidth: 960,
          }}
        >
          Analisis <Highlight>toksisitas komunitas &amp; hambatan pemula</Highlight> dari ulasan
          Steam nyata melalui akuisisi cursor-based, preprocessing berbasis negasi, komparasi 3
          model NLP + Soft-Voting Ensemble, hingga implementasi web FastAPI &amp; Next.js 16.
        </p>
      </div>

      <Ink width={580} height={540} style={abs(1210, 146)} wobble={2.3}>
        <circle cx="300" cy="270" r="218" fill={TINT_YELLOW} stroke="none" />
        <circle cx="445" cy="140" r="76" fill={TINT_PINK} stroke="none" />
        <circle cx="155" cy="395" r="64" fill={TINT_BLUE} stroke="none" />
        <path
          d="M295 88L422 140V255C422 346 364 412 295 446C226 412 168 346 168 255V140L295 88Z"
          fill={PAPER}
        />
        <path
          d="M295 118L394 158V250C394 322 348 378 295 408C242 378 196 322 196 250V158L295 118Z"
          fill={TINT_GREEN}
        />
        <rect x="236" y="182" width="118" height="72" rx="14" fill={PAPER} />
        <line x1="254" y1="206" x2="334" y2="206" />
        <line x1="254" y1="228" x2="306" y2="228" />
        <path d="M238 320L272 288L304 304L352 254" stroke="#E8553B" strokeWidth={4} />
        <circle cx="272" cy="288" r="7" fill={YELLOW} />
        <circle cx="304" cy="304" r="7" fill={BLUE} />
        <circle cx="352" cy="254" r="9" fill="#E8553B" />
        <Sparkle x={128} y={136} s={0.9} fill={YELLOW} />
        <Sparkle x={478} y={374} s={0.75} fill={GREEN} />
        <Stroke
          d="M172 480C250 468 360 474 446 466"
          color="#E8553B"
          width={3.8}
          live={live}
          delay={0.45}
        />
      </Ink>

      <CoverMetric
        label="Korpus Bersih (EN & ID)"
        value="2.143"
        sub="Dari 4.002 ulasan raw Steam API"
        tint={TINT_BLUE}
        left={120}
      />
      <CoverMetric
        label="Stratified Split (Seed 42)"
        value="1.456 / 258 / 429"
        sub="Train 68% · Val 12% · Test 20%"
        tint={TINT_YELLOW}
        left={548}
      />
      <CoverMetric
        label="Model & Ensemble"
        value="3 + 1 Engine"
        sub="NB · Bi-LSTM+Attn · DistilBERT · Vote"
        tint={TINT_PINK}
        left={976}
      />
      <CoverMetric
        label="Performa Terbaik (Test)"
        value="0,8786 F1"
        sub="DistilBERT · Akurasi 94,41% (FN=9)"
        tint={TINT_GREEN}
        left={1404}
      />

      <Footer />
    </div>
  );
};

const LiteratureCard = ({
  citation,
  venue,
  finding,
  contribution,
  tint,
}: {
  citation: string;
  venue: string;
  finding: string;
  contribution: string;
  tint: string;
}) => (
  <TintCard tint={tint} style={{ padding: '22px 28px', marginBottom: 20 }}>
    <div
      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}
    >
      <span
        style={{
          fontSize: 26,
          fontWeight: 760,
          letterSpacing: '-0.02em',
          color: 'var(--osd-text)',
        }}
      >
        {citation}
      </span>
      <span style={{ fontSize: 19, fontWeight: 600, color: BODY }}>{venue}</span>
    </div>
    <p style={{ margin: '10px 0 8px', fontSize: 23, lineHeight: 1.42, color: 'var(--osd-text)' }}>
      {finding}
    </p>
    <div style={{ fontSize: 19, fontWeight: 600, color: BODY }}>{contribution}</div>
  </TintCard>
);

const BackgroundLiterature: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>01 · Latar Belakang &amp; Landasan Literatur</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1060)}>
        <Heading size={78}>Blind spot rating tunggal Steam.</Heading>
      </div>
      <p style={{ ...abs(1210, 148, 590), margin: 0, fontSize: 24, lineHeight: 1.45, color: BODY }}>
        Skor biner <strong style={{ color: 'var(--osd-text)' }}>Recommended</strong> gagal
        memisahkan kualitas mekanik gameplay dari <Highlight>risiko toksisitas komunitas</Highlight>
        .
      </p>

      <TintCard tint={TINT_PINK} style={{ ...abs(X0, 286, 700, 306), padding: '30px 36px' }}>
        <div style={{ fontSize: 22, fontWeight: 650, color: BODY }}>
          Beginner Barrier Index (ulasan bertema pemula)
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14 }}>
          <span
            style={{
              fontSize: 112,
              fontWeight: 780,
              letterSpacing: '-0.05em',
              lineHeight: 0.95,
              color: 'var(--osd-text)',
            }}
          >
            94,7
          </span>
          <span style={{ fontSize: 34, fontWeight: 700, color: BODY }}>/ 100</span>
        </div>
        <p style={{ margin: '18px 0 0', fontSize: 23, lineHeight: 1.42, color: BODY }}>
          Dari 95 ulasan yang secara eksplisit membahas adaptasi pemula,{' '}
          <strong style={{ color: 'var(--osd-text)' }}>90 bersifat Hostile</strong> dan hanya{' '}
          <strong style={{ color: OK }}>5 Welcoming</strong> (dominan keluhan smurf, flaming, &amp;
          learning curve curam).
        </p>
      </TintCard>
      <CircleDoodle x={134} y={338} w={278} h={134} live={live} delay={0.35} />

      <TintCard tint={TINT_YELLOW} style={{ ...abs(X0, 614, 338, 330), padding: '26px 28px' }}>
        <div style={{ fontSize: 20, fontWeight: 650, color: BODY }}>Steam Recommended Rate</div>
        <div style={{ fontSize: 64, fontWeight: 780, letterSpacing: '-0.04em', marginTop: 8 }}>
          71,58%
        </div>
        <div style={{ fontSize: 20, color: BODY, marginTop: 4 }}>1.534 dari 2.143 ulasan</div>
        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: `1.5px solid ${RULE}`,
            fontSize: 21,
            lineHeight: 1.42,
            color: 'var(--osd-text)',
          }}
        >
          Namun <strong>6,78%</strong> (104 ulasan) di antaranya terdeteksi{' '}
          <strong>Toxic-Positive</strong>: tetap direkomendasikan sambil mengeluhkan komunitas.
        </div>
      </TintCard>

      <TintCard tint={TINT_BLUE} style={{ ...abs(482, 614, 338, 330), padding: '26px 28px' }}>
        <div style={{ fontSize: 20, fontWeight: 650, color: BODY }}>Overall Toxic Review Rate</div>
        <div style={{ fontSize: 64, fontWeight: 780, letterSpacing: '-0.04em', marginTop: 8 }}>
          12,65%
        </div>
        <div style={{ fontSize: 20, color: BODY, marginTop: 4 }}>271 Toxic · 1.872 Civil</div>
        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: `1.5px solid ${RULE}`,
            fontSize: 21,
            lineHeight: 1.42,
            color: 'var(--osd-text)',
          }}
        >
          <strong>Composite Toxicity Index: 10,9</strong>
          <br />
          <span style={{ color: BODY, fontSize: 19 }}>(0,7 × Toxic Rate + 0,3 × Tox-Pos)</span>
        </div>
      </TintCard>

      <div style={abs(860, 286, 940)}>
        <div style={{ fontSize: 22, fontWeight: 700, color: BODY, marginBottom: 16 }}>
          Landasan Empiris Peer-Reviewed (3 Pilar Permasalahan)
        </div>
        <Steps>
          <Step>
            <LiteratureCard
              citation="Lin et al. (2019)"
              venue="Empirical Software Engineering, 24(1), 170–207"
              finding="Studi empiris besar atas ulasan Steam membuktikan jam bermain (playtime) sebelum ulasan memengaruhi keluhan dan kritik pemain secara sistematis."
              contribution="Peran: Landasan akuisisi ulasan Steam & segmentasi tier playtime (<50h s/d 2000h+)."
              tint={TINT_BLUE}
            />
          </Step>
          <Step>
            <LiteratureCard
              citation="Weld et al. (2021)"
              venue="Findings of ACL-IJCNLP 2021 · arXiv:2106.06213"
              finding="Dataset CONDA pada domain Dota 2 menunjukkan toksisitas, sarkasme, dan slang gamer sangat bergantung konteks sehingga kamus kata tunggal tidak cukup."
              contribution="Peran: Motivasi perbandingan baseline TF-IDF vs Deep Sequence (Bi-LSTM) vs Transformer."
              tint={TINT_YELLOW}
            />
          </Step>
          <Step>
            <LiteratureCard
              citation="Wijkstra et al. (2024)"
              venue="PACMHCI / CHI PLAY · DOI: 10.1145/3677080"
              finding="Systematic Literature Review membuktikan paparan perilaku toksik menurunkan retensi pemain baru dan membutuhkan intervensi onboarding proaktif."
              contribution="Peran: Dasar metrik Beginner Barrier Index & rekomendasi mitigasi komunitas."
              tint={TINT_GREEN}
            />
          </Step>
        </Steps>
      </div>

      <Footer />
    </div>
  );
};

const PipelineStage = ({
  num,
  title,
  file,
  inputLabel,
  bullets,
  outputLabel,
  tint,
  left,
}: {
  num: string;
  title: string;
  file: string;
  inputLabel: string;
  bullets: string;
  outputLabel: string;
  tint: string;
  left: number;
}) => (
  <TintCard tint={tint} style={{ ...abs(left, 294, 312, 474), padding: '24px 24px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 22, fontWeight: 780, color: 'var(--osd-accent)' }}>{num}</span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 16,
          color: BODY,
          background: 'rgba(255,255,255,0.72)',
          padding: '4px 10px',
          borderRadius: 8,
        }}
      >
        {file}
      </span>
    </div>
    <div
      style={{
        fontSize: 28,
        fontWeight: 780,
        letterSpacing: '-0.025em',
        lineHeight: 1.15,
        marginTop: 14,
        color: 'var(--osd-text)',
      }}
    >
      {title}
    </div>
    <div style={{ fontSize: 18, fontWeight: 650, color: NOTE, marginTop: 12 }}>{inputLabel}</div>
    <p
      style={{
        margin: '14px 0 0',
        fontSize: 20,
        lineHeight: 1.48,
        color: BODY,
        whiteSpace: 'pre-line',
      }}
    >
      {bullets}
    </p>
    <div
      style={{
        position: 'absolute',
        left: 24,
        right: 24,
        bottom: 22,
        paddingTop: 14,
        borderTop: `1.5px solid ${RULE}`,
        fontFamily: MONO,
        fontSize: 17,
        fontWeight: 650,
        color: 'var(--osd-text)',
      }}
    >
      {outputLabel}
    </div>
  </TintCard>
);

const ArtifactFact = ({
  label,
  value,
  sub,
  left,
}: {
  label: string;
  value: string;
  sub: string;
  left: number;
}) => (
  <div style={abs(left, 818, 390)}>
    <div style={{ fontSize: 18, fontWeight: 650, color: MUTED }}>{label}</div>
    <div style={{ fontSize: 24, fontWeight: 750, color: 'var(--osd-text)', marginTop: 6 }}>
      {value}
    </div>
    <div style={{ fontSize: 19, color: BODY, marginTop: 4 }}>{sub}</div>
  </div>
);

const PipelineArchitecture: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>02 · Arsitektur End-to-End Pipeline</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1080)}>
        <Heading size={76}>Dari Steam API ke Web Intelligence.</Heading>
      </div>
      <p style={{ ...abs(1230, 148, 570), margin: 0, fontSize: 24, lineHeight: 1.45, color: BODY }}>
        Alur <Highlight>reproducible lima tahap</Highlight> — mulai dari ekstraksi JSON mentah
        hingga inferensi real-time 4-engine di browser.
      </p>

      <PipelineStage
        num="01"
        title="Akuisisi Data"
        file="steam_scraper.py"
        inputLabel="Input: Steam Store Ajax API"
        bullets={
          '• Endpoint /ajaxappreviews/570\n• Cursor pagination (100/batch)\n• Multi-bahasa & filter recent/all\n• Dedup recommendation_id'
        }
        outputLabel="→ dota2_reviews_raw.json (4.002)"
        tint={TINT_BLUE}
        left={120}
      />
      <PipelineStage
        num="02"
        title="Preprocessing"
        file="preprocess.py"
        inputLabel="Input: 4.002 Raw JSON"
        bullets={
          '• Strip BBCode, URL, ASCII art\n• Filter bahasa EN & ID (-967)\n• Word-boundary + negasi 2-token\n• Label 3 dimensi + tier playtime'
        }
        outputLabel="→ dota2_processed.parquet (2.143)"
        tint={TINT_YELLOW}
        left={462}
      />
      <PipelineStage
        num="03"
        title="Model Training"
        file="train_and_benchmark.py"
        inputLabel="Input: Split 1.456 / 258 / 429"
        bullets={
          '• Balanced weights [0.572, 3.957]\n• Naive Bayes (TF-IDF 1–2)\n• Bi-LSTM + Attention (10 ep)\n• DistilBERT fine-tuned (3 ep)'
        }
        outputLabel="→ .joblib · .pt · safetensors · JSON"
        tint={TINT_PINK}
        left={804}
      />
      <PipelineStage
        num="04"
        title="FastAPI Engine"
        file="src/api/main.py"
        inputLabel="Input: Lifespan Model Cache"
        bullets={
          '• Load 3 model ke RAM/MPS\n• Validasi kontrak Pydantic v2\n• Endpoint overview & proof table\n• Soft-Voting Ensemble /predict'
        }
        outputLabel="→ REST API :8000 (6 endpoints)"
        tint={TINT_GREEN}
        left={1146}
      />
      <PipelineStage
        num="05"
        title="Next.js 16 UI"
        file="frontend/app/page.tsx"
        inputLabel="Input: Rewrite /api/* → :8000"
        bullets={
          '• Ringkasan Telemetri & Bukti\n• Tabel 2.143 ulasan + CSV/Parquet\n• Model Evaluation Arena\n• Live Review Simulator 4-engine'
        }
        outputLabel="→ Editorial Dashboard (:3000)"
        tint={TINT_BLUE}
        left={1488}
      />

      <Ink width={1680} height={40} style={abs(120, 505)} wobble={1.6}>
        <Stroke
          d="M312 20L340 20M330 11L340 20L330 29"
          color="#E8553B"
          width={3.4}
          live={live}
          delay={0.25}
          dur={0.45}
        />
        <Stroke
          d="M654 20L682 20M672 11L682 20L672 29"
          color="#E8553B"
          width={3.4}
          live={live}
          delay={0.4}
          dur={0.45}
        />
        <Stroke
          d="M996 20L1024 20M1014 11L1024 20L1014 29"
          color="#E8553B"
          width={3.4}
          live={live}
          delay={0.55}
          dur={0.45}
        />
        <Stroke
          d="M1338 20L1366 20M1356 11L1366 20L1356 29"
          color="#E8553B"
          width={3.4}
          live={live}
          delay={0.7}
          dur={0.45}
        />
      </Ink>

      <div style={{ ...abs(X0, 796, W), borderTop: '2px solid #191919' }} />
      <ArtifactFact
        label="Determinisme Eksperimen"
        value="SEED = 42 · Stratified"
        sub="Random, NumPy, & PyTorch terkunci"
        left={120}
      />
      <ArtifactFact
        label="Format Penyimpanan Data"
        value="Parquet (515 KB) + CSV"
        sub="Kolom terstruktur + URL bukti Steam"
        left={550}
      />
      <ArtifactFact
        label="Akselerasi Inferensi"
        value="PyTorch MPS / CPU Cache"
        sub="Lifespan startup, zero cold-load"
        left={980}
      />
      <ArtifactFact
        label="Protokol Audit Manusia"
        value="gold_standard.py (n=250)"
        sub="Blind test + Cohen's Kappa (κ)"
        left={1410}
      />

      <Footer />
    </div>
  );
};

const LangBar = ({
  lang,
  count,
  pct,
  note,
  color,
  live,
  delay,
}: {
  lang: string;
  count: string;
  pct: number;
  note: string;
  color: string;
  live: boolean;
  delay: number;
}) => (
  <div style={{ marginBottom: 16 }}>
    <div
      style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, marginBottom: 6 }}
    >
      <span style={{ fontWeight: 700, color: 'var(--osd-text)' }}>{lang}</span>
      <span style={{ color: BODY }}>
        <strong style={{ color: 'var(--osd-text)' }}>{count}</strong> ({pct.toFixed(1)}%) · {note}
      </span>
    </div>
    <div style={{ height: 18, borderRadius: 9, background: TRACK, overflow: 'hidden' }}>
      <div
        style={{
          width: `${Math.max(4, pct)}%`,
          height: '100%',
          borderRadius: 9,
          background: color,
          transformOrigin: 'left center',
          animation: live ? `fw-grow 0.65s ${EASE_OUT} ${delay}s both` : undefined,
        }}
      />
    </div>
  </div>
);

const SpecRow = ({ k, v }: { k: string; v: string }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      gap: 16,
      padding: '8px 0',
      borderBottom: `1.5px solid ${RULE}`,
      fontSize: 20,
    }}
  >
    <span style={{ fontFamily: MONO, fontWeight: 650, color: 'var(--osd-text)', flexShrink: 0 }}>
      {k}
    </span>
    <span style={{ color: BODY, textAlign: 'right' }}>{v}</span>
  </div>
);

const DataAcquisition: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>03 · Detail Teknis Akuisisi Data (Web Scraping)</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1080)}>
        <Heading size={74}>Bedah mekanisme steam_scraper.py.</Heading>
      </div>
      <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
        Ekstraksi langsung dari <Highlight>Steam Ajax Review API</Highlight> dengan cursor
        pagination dan pembangkitan tautan bukti resmi.
      </p>

      <TintCard tint={TINT_BLUE} style={{ ...abs(X0, 274, 920, 304), padding: '24px 30px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 760, color: 'var(--osd-text)' }}>
            Endpoint &amp; Konfigurasi Request
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 17,
              fontWeight: 650,
              color: NOTE,
              background: PAPER,
              padding: '5px 12px',
              borderRadius: 10,
            }}
          >
            GET /ajaxappreviews/570
          </span>
        </div>
        <SpecRow k="cursor" v='Mulai "*" → perbarui dari field response["cursor"]' />
        <SpecRow k="languages × filter" v='["english", "indonesian", "all"] × ["recent", "all"]' />
        <SpecRow k="num_per_page" v="100 ulasan/batch · review_type=all · purchase_type=all" />
        <SpecRow
          k="rate limit & retry"
          v="time.sleep(0.3s) · timeout 15s · max 3 retries (1,5s backoff)"
        />
      </TintCard>

      <TintCard tint={TINT_YELLOW} style={{ ...abs(X0, 598, 920, 348), padding: '24px 30px' }}>
        <div style={{ fontSize: 24, fontWeight: 760, color: 'var(--osd-text)', marginBottom: 14 }}>
          Transformasi Skema &amp; Verifikasi Bukti (14 Kolom SteamReviewItem)
        </div>
        <SpecRow
          k="deduplikasi"
          v="Set seen_ids (recommendation_id) + filter len(text) ≥ 5 · resume JSON"
        />
        <SpecRow
          k="playtime (jam)"
          v="playtime_forever / 60 & playtime_at_review / 60 (Lin et al., 2019)"
        />
        <SpecRow
          k="sinyal sosial"
          v="voted_up, votes_up, votes_funny, weighted_vote_score, comment_count"
        />
        <div
          style={{
            marginTop: 14,
            background: PAPER,
            borderRadius: 14,
            padding: '14px 18px',
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 700, color: BODY }}>
            Konstruksi Permalink Bukti Steam (build_steam_review_url)
          </div>
          <div style={{ fontFamily: MONO, fontSize: 18, color: 'var(--osd-accent)', marginTop: 6 }}>
            https://steamcommunity.com/profiles/&#123;author_steamid&#125;/recommended/570/
          </div>
        </div>
      </TintCard>

      <TintCard tint={TINT_GREEN} style={{ ...abs(1072, 274, 728, 304), padding: '24px 28px' }}>
        <div style={{ fontSize: 24, fontWeight: 760, color: 'var(--osd-text)', marginBottom: 12 }}>
          Siklus Cursor-Based Pagination
        </div>
        <Ink width={672} height={214} wobble={1.8}>
          <rect x="6" y="18" width="146" height="66" rx="14" fill={PAPER} />
          <rect x="184" y="18" width="154" height="66" rx="14" fill={TINT_BLUE} />
          <rect x="370" y="18" width="140" height="66" rx="14" fill={TINT_YELLOW} />
          <rect x="542" y="18" width="124" height="66" rx="14" fill={TINT_PINK} />
          <Stroke
            d="M152 51L180 51M172 43L180 51L172 59"
            color="#191919"
            width={3}
            live={live}
            delay={0.2}
          />
          <Stroke
            d="M338 51L366 51M358 43L366 51L358 59"
            color="#191919"
            width={3}
            live={live}
            delay={0.35}
          />
          <Stroke
            d="M510 51L538 51M530 43L538 51L530 59"
            color="#191919"
            width={3}
            live={live}
            delay={0.5}
          />
          <Stroke
            d="M604 86V154C604 166 594 172 580 172H272C258 172 252 164 252 150V92M243 102L252 90L261 102"
            color="#E8553B"
            width={3.4}
            live={live}
            delay={0.65}
          />
        </Ink>
        <div style={{ ...abs(34, 86, 146), textAlign: 'center', fontSize: 17, fontWeight: 700 }}>
          Init cursor="*"
          <div style={{ fontSize: 15, fontWeight: 500, color: BODY }}>per (lang, filter)</div>
        </div>
        <div style={{ ...abs(212, 86, 154), textAlign: 'center', fontSize: 17, fontWeight: 700 }}>
          fetch_batch()
          <div style={{ fontSize: 15, fontWeight: 500, color: BODY }}>100 JSON items</div>
        </div>
        <div style={{ ...abs(398, 86, 140), textAlign: 'center', fontSize: 17, fontWeight: 700 }}>
          Dedup &amp; Parse
          <div style={{ fontSize: 15, fontWeight: 500, color: BODY }}>seen_ids &amp; url</div>
        </div>
        <div style={{ ...abs(570, 86, 124), textAlign: 'center', fontSize: 17, fontWeight: 700 }}>
          next_cursor
          <div style={{ fontSize: 15, fontWeight: 500, color: BODY }}>sleep(0.3s)</div>
        </div>
        <div
          style={{
            ...abs(320, 242, 340),
            fontSize: 17,
            fontWeight: 650,
            color: 'var(--osd-accent)',
          }}
        >
          Loop hingga target 4.000 / cursor habis
        </div>
      </TintCard>

      <TintCard tint={TINT_PINK} style={{ ...abs(1072, 598, 728, 348), padding: '24px 28px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 16,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 760, color: 'var(--osd-text)' }}>
            Distribusi Korpus Mentah
          </span>
          <span style={{ fontSize: 22, fontWeight: 760, color: 'var(--osd-accent)' }}>
            n = 4.002 unik
          </span>
        </div>
        <LangBar
          lang="English (EN)"
          count="2.508"
          pct={62.7}
          note="dipertahankan"
          color={OK}
          live={live}
          delay={0.2}
        />
        <LangBar
          lang="Russian (RU)"
          count="828"
          pct={20.7}
          note="dibuang di filter"
          color={NEUTRAL}
          live={live}
          delay={0.32}
        />
        <LangBar
          lang="Indonesian (ID)"
          count="527"
          pct={13.2}
          note="dipertahankan"
          color={NOTE}
          live={live}
          delay={0.44}
        />
        <LangBar
          lang="Lainnya (ZH, UK, ES, TR…)"
          count="139"
          pct={3.5}
          note="dibuang di filter"
          color={NEUTRAL}
          live={live}
          delay={0.56}
        />
      </TintCard>

      <Footer />
    </div>
  );
};

const PrepStageCard = ({
  step,
  title,
  code,
  desc,
  stat,
  tint,
}: {
  step: string;
  title: string;
  code: string;
  desc: string;
  stat: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{ height: 296, padding: '22px 24px', display: 'flex', flexDirection: 'column' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 19, fontWeight: 780, color: 'var(--osd-accent)' }}>{step}</span>
      <span style={{ fontFamily: MONO, fontSize: 15, color: BODY }}>{code}</span>
    </div>
    <div style={{ fontSize: 25, fontWeight: 760, letterSpacing: '-0.02em', marginTop: 10 }}>
      {title}
    </div>
    <p style={{ margin: '10px 0 0', fontSize: 19, lineHeight: 1.44, color: BODY, flex: 1 }}>
      {desc}
    </p>
    <div
      style={{
        paddingTop: 12,
        borderTop: `1.5px solid ${RULE}`,
        fontSize: 18,
        fontWeight: 700,
        color: 'var(--osd-text)',
      }}
    >
      {stat}
    </div>
  </TintCard>
);

const PreprocessingPipeline: Page = () => (
  <div style={root}>
    <div style={abs(X0, 96)}>
      <Eyebrow>04 · Detail Pipeline Preprocessing &amp; Pelabelan</Eyebrow>
    </div>
    <div style={abs(X0, 138, 1080)}>
      <Heading size={74}>Sanitasi teks, negasi, &amp; 3 dimensi label.</Heading>
    </div>
    <p style={{ ...abs(1230, 148, 570), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
      Membuang <Highlight>967 ulasan non-target (RU/ZH/dll.)</Highlight> dan 892 ulasan &lt;3 kata
      sehingga menyisakan <strong>2.143</strong> ulasan bersih EN &amp; ID.
    </p>

    <div
      style={{
        ...abs(X0, 268, W),
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 24,
      }}
    >
      <Steps>
        <Step>
          <PrepStageCard
            step="TAHAP 1"
            title="Regex Sanitasi"
            code="clean_review_text()"
            desc="Menghapus tag Steam BBCode ([b], [h1], [url]), tautan HTTP/WWW, karakter kontrol, serta ASCII art copypasta (─│█░▒▓) dan spasi berlebih."
            stat="Input: 4.002 raw reviews"
            tint={TINT_BLUE}
          />
        </Step>
        <Step>
          <PrepStageCard
            step="TAHAP 2"
            title="Filter Bahasa & Panjang"
            code="SUPPORTED_LANGUAGES"
            desc='Menyaring hanya ("english", "indonesian") agar tidak tercemar 828 ulasan Rusia, lalu menyaring teks dengan < 3 kata bermakna.'
            stat="2.143 bersih (1.809 EN · 334 ID)"
            tint={TINT_YELLOW}
          />
        </Step>
        <Step>
          <PrepStageCard
            step="TAHAP 3"
            title="Word-Boundary + Negasi"
            code="NEGATION_TOKENS"
            desc="Tokenisasi regex \b[a-z0-9_'-]+\b dengan jendela negasi 2 token sebelumnya (not, never, don't, tidak, gak, bukan) untuk cegah false hit."
            stat="20 token negasi · 4 leksikon EN/ID"
            tint={TINT_PINK}
          />
        </Step>
        <Step>
          <PrepStageCard
            step="TAHAP 4"
            title="Pemetaan 3 Dimensi"
            code="assign_lexicon_labels()"
            desc="Menghasilkan toxicity_label (0/1), beginner_label (-1/0/+1), sentiment_aspect (4 kelas), dan playtime_tier (4 tingkat jam bermain)."
            stat="Ekspor: Parquet + CSV terstruktur"
            tint={TINT_GREEN}
          />
        </Step>
      </Steps>
    </div>

    <TintCard tint={TINT_YELLOW} style={{ ...abs(X0, 588, 960, 360), padding: '24px 30px' }}>
      <div style={{ fontSize: 24, fontWeight: 760, marginBottom: 14 }}>
        Simulasi Before vs After &amp; Jejak Negasi
      </div>
      <div style={{ background: PAPER, borderRadius: 14, padding: '14px 18px', marginBottom: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--osd-accent)' }}>
          BEFORE (RAW STEAM TEXT)
        </div>
        <div style={{ fontFamily: MONO, fontSize: 18, color: BODY, marginTop: 4, lineHeight: 1.4 }}>
          [h1]Great strategy[/h1] https://t.co/dota ███ NOT toxic if you mute chat, but smurfs ruin
          ranked for newbies!
        </div>
      </div>
      <div style={{ background: PAPER, borderRadius: 14, padding: '14px 18px', marginBottom: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: OK }}>AFTER (CLEAN_TEXT)</div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 18,
            color: 'var(--osd-text)',
            marginTop: 4,
            lineHeight: 1.4,
          }}
        >
          Great strategy NOT toxic if you mute chat, but smurfs ruin ranked for newbies!
        </div>
      </div>
      <div style={{ fontSize: 19, lineHeight: 1.45, color: BODY }}>
        <strong style={{ color: 'var(--osd-text)' }}>Trace:</strong>{' '}
        <span style={{ fontFamily: MONO }}>"toxic"</span> dibatalkan oleh{' '}
        <span style={{ fontFamily: MONO }}>prev_window=["not"]</span> ·{' '}
        <span style={{ fontFamily: MONO }}>"smurfs"</span> +{' '}
        <span style={{ fontFamily: MONO }}>"newbies"</span> +{' '}
        <span style={{ fontFamily: MONO }}>voted_up=True</span> →{' '}
        <strong style={{ color: 'var(--osd-accent)' }}>
          toxicity=1 · beginner=-1 · toxic_positive
        </strong>
      </div>
    </TintCard>

    <TintCard tint={TINT_BLUE} style={{ ...abs(1108, 588, 692, 360), padding: '24px 30px' }}>
      <div style={{ fontSize: 24, fontWeight: 760, marginBottom: 14 }}>
        Distribusi Label Korpus Bersih (n = 2.143)
      </div>
      <SpecRow k="Toxicity (Biner)" v="Civil: 1.872 (87,35%) · Toxic: 271 (12,65%)" />
      <SpecRow k="Beginner Label" v="Hostile: 90 · Neutral: 2.048 · Welcoming: 5" />
      <SpecRow k="Positive" v="1.430 ulasan (66,73%) — Recommended & Civil" />
      <SpecRow k="Constructive Negative" v="442 ulasan (20,63%) — Kritik non-toksik" />
      <SpecRow k="Toxic Negative" v="167 ulasan (7,79%) — Tidak direkomendasikan & Toxic" />
      <SpecRow k="Toxic Positive" v="104 ulasan (4,85%) — Recommended namun Toxic" />
    </TintCard>

    <Footer />
  </div>
);

const FreqChip = ({ word, count, accent }: { word: string; count: number; accent?: boolean }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '7px 14px',
      borderRadius: 10,
      background: PAPER,
      fontSize: 19,
      fontWeight: 650,
      color: accent ? 'var(--osd-accent)' : 'var(--osd-text)',
    }}
  >
    <span>{word}</span>
    <span style={{ fontFamily: MONO, fontSize: 16, color: BODY }}>{count}</span>
  </span>
);

const WordCloudExploration: Page = () => (
  <div style={root}>
    <div style={abs(X0, 96)}>
      <Eyebrow>05 · Eksplorasi Kosakata &amp; Visualisasi Word Cloud</Eyebrow>
    </div>
    <div style={abs(X0, 138, 1080)}>
      <Heading size={74}>Peta kata korpus &amp; kontras Toxic vs Civil.</Heading>
    </div>
    <p style={{ ...abs(1230, 148, 570), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
      Visualisasi proporsional dari <Highlight>2.143 ulasan Parquet</Highlight> setelah stopword
      EN/ID &amp; kata generik <span style={{ fontFamily: MONO }}>dota/game</span> dibersihkan.
    </p>

    <TintCard tint={TINT_YELLOW} style={{ ...abs(X0, 268, 920, 682), padding: '24px 28px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 14,
        }}
      >
        <span style={{ fontSize: 25, fontWeight: 760, color: 'var(--osd-text)' }}>
          Overall Corpus Word Cloud (n = 2.143)
        </span>
        <span style={{ fontSize: 18, fontWeight: 600, color: BODY }}>
          EN (1.809) + ID (334) · max 75 terms
        </span>
      </div>
      <img
        src={wcOverall}
        alt="Overall Dota 2 corpus word cloud"
        style={{
          width: '100%',
          height: 432,
          objectFit: 'contain',
          borderRadius: 14,
          display: 'block',
        }}
      />
      <div style={{ marginTop: 18, paddingTop: 16, borderTop: `1.5px solid ${RULE}` }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: BODY, marginBottom: 12 }}>
          Frekuensi Kata Bermakna Teratas (Korpus Keseluruhan)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <FreqChip word="good" count={219} />
          <FreqChip word="match" count={204} />
          <FreqChip word="best" count={164} />
          <FreqChip word="life" count={150} />
          <FreqChip word="players" count={143} />
          <FreqChip word="fun" count={125} />
          <FreqChip word="team" count={110} />
          <FreqChip word="bots" count={98} />
          <FreqChip word="valve" count={88} />
          <FreqChip word="toxic" count={84} accent />
        </div>
      </div>
    </TintCard>

    <TintCard tint={TINT_PINK} style={{ ...abs(1068, 268, 732, 330), padding: '20px 26px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 8,
        }}
      >
        <span style={{ fontSize: 23, fontWeight: 760, color: 'var(--osd-accent)' }}>
          Toxic &amp; Beginner-Hostile (n = 271 · 12,65%)
        </span>
        <span style={{ fontSize: 17, fontWeight: 600, color: BODY }}>toxicity_label = 1</span>
      </div>
      <img
        src={wcToxic}
        alt="Toxic reviews word cloud"
        style={{
          width: '100%',
          height: 220,
          objectFit: 'contain',
          borderRadius: 12,
          display: 'block',
        }}
      />
      <div style={{ fontSize: 17, color: BODY, marginTop: 8 }}>
        <strong style={{ color: 'var(--osd-text)' }}>Topik keluhan:</strong> players (74), toxic
        (73), system (60), bots (57), hate (46), trash (40), report (35), smurfs (30)
      </div>
    </TintCard>

    <TintCard tint={TINT_GREEN} style={{ ...abs(1068, 620, 732, 330), padding: '20px 26px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 8,
        }}
      >
        <span style={{ fontSize: 23, fontWeight: 760, color: OK }}>
          Civil &amp; Positive Reviews (n = 1.872 · 87,35%)
        </span>
        <span style={{ fontSize: 17, fontWeight: 600, color: BODY }}>toxicity_label = 0</span>
      </div>
      <img
        src={wcCivil}
        alt="Civil reviews word cloud"
        style={{
          width: '100%',
          height: 220,
          objectFit: 'contain',
          borderRadius: 12,
          display: 'block',
        }}
      />
      <div style={{ fontSize: 17, color: BODY, marginTop: 8 }}>
        <strong style={{ color: 'var(--osd-text)' }}>Topik apresiasi:</strong> good (180), match
        (169), best (156), life (130), fun (115), new (69), love (64), recommend (55)
      </div>
    </TintCard>

    <Footer />
  </div>
);

const PlaytimeBar = ({
  tier,
  range,
  pct,
  counts,
  color,
  highlight,
  live,
  delay,
}: {
  tier: string;
  range: string;
  pct: number;
  counts: string;
  color: string;
  highlight?: boolean;
  live: boolean;
  delay: number;
}) => {
  const barHeight = Math.round((pct / 18) * 210);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 170 }}>
      <div
        style={{
          fontSize: 28,
          fontWeight: 780,
          letterSpacing: '-0.03em',
          color: highlight ? 'var(--osd-accent)' : 'var(--osd-text)',
          marginBottom: 8,
        }}
      >
        {pct.toFixed(2).replace('.', ',')}%
      </div>
      <div
        style={{
          width: 108,
          height: 210,
          display: 'flex',
          alignItems: 'flex-end',
          background: TRACK,
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: '100%',
            height: barHeight,
            background: color,
            borderRadius: '12px 12px 0 0',
            transformOrigin: 'bottom center',
            animation: live ? `fw-rise 0.7s ${EASE_OUT} ${delay}s both` : undefined,
          }}
        />
      </div>
      <div style={{ fontSize: 21, fontWeight: 750, color: 'var(--osd-text)', marginTop: 12 }}>
        {tier}
      </div>
      <div style={{ fontSize: 17, color: BODY }}>{range}</div>
      <div style={{ fontFamily: MONO, fontSize: 16, color: MUTED, marginTop: 4 }}>{counts}</div>
    </div>
  );
};

const EvidenceQuoteCard = ({
  badge,
  badgeColor,
  metaLine,
  quote,
  permalink,
  tint,
}: {
  badge: string;
  badgeColor: string;
  metaLine: string;
  quote: string;
  permalink: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{
      height: 196,
      padding: '18px 24px',
      marginBottom: 16,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 18, fontWeight: 760, color: badgeColor }}>{badge}</span>
      <span style={{ fontFamily: MONO, fontSize: 16, color: BODY }}>{metaLine}</span>
    </div>
    <p
      style={{
        margin: '6px 0',
        fontFamily: SERIF,
        fontStyle: 'italic',
        fontSize: 25,
        lineHeight: 1.26,
        color: 'var(--osd-text)',
      }}
    >
      “{quote}”
    </p>
    <div style={{ fontFamily: MONO, fontSize: 15, color: MUTED }}>{permalink}</div>
  </TintCard>
);

const CommunityFindings: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>06 · Temuan Analisis Komunitas &amp; Jam Bermain</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1080)}>
        <Heading size={74}>Toksisitas memuncak di pemain Veteran.</Heading>
      </div>
      <p style={{ ...abs(1230, 148, 570), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
        Selaras dengan <Highlight>Lin et al. (2019)</Highlight>, durasi playtime sebelum mengulas
        memengaruhi intensitas keluhan secara tajam.
      </p>

      <TintCard tint={TINT_BLUE} style={{ ...abs(X0, 274, 820, 444), padding: '26px 32px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 22,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 760, color: 'var(--osd-text)' }}>
            Rasio Toksisitas per Tier Jam Bermain (n = 2.143)
          </span>
          <span style={{ fontSize: 18, fontWeight: 650, color: 'var(--osd-accent)' }}>
            Veteran 2,2× Novice
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            padding: '0 8px',
          }}
        >
          <PlaytimeBar
            tier="Novice"
            range="< 50 jam"
            pct={7.31}
            counts="22 / 301"
            color={BLUE}
            live={live}
            delay={0.2}
          />
          <PlaytimeBar
            tier="Intermediate"
            range="50–500 jam"
            pct={11.44}
            counts="50 / 437"
            color={YELLOW}
            live={live}
            delay={0.32}
          />
          <PlaytimeBar
            tier="Advanced"
            range="500–2000 jam"
            pct={11.03}
            counts="62 / 562"
            color={GREEN}
            live={live}
            delay={0.44}
          />
          <PlaytimeBar
            tier="Veteran"
            range="2000+ jam"
            pct={16.25}
            counts="137 / 843"
            color="#E8553B"
            highlight
            live={live}
            delay={0.56}
          />
        </div>
      </TintCard>

      <TintCard tint={TINT_YELLOW} style={{ ...abs(X0, 740, 820, 208), padding: '24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <div style={{ flexShrink: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: BODY }}>
              Paradoks Toxic-Positive
            </div>
            <div
              style={{
                fontSize: 78,
                fontWeight: 780,
                letterSpacing: '-0.045em',
                lineHeight: 1,
                color: 'var(--osd-text)',
                marginTop: 6,
              }}
            >
              6,78%
            </div>
            <div style={{ fontFamily: MONO, fontSize: 17, color: BODY, marginTop: 6 }}>
              104 / 1.534 Recommended
            </div>
          </div>
          <div
            style={{
              borderLeft: `1.5px solid ${RULE}`,
              paddingLeft: 28,
              fontSize: 21,
              lineHeight: 1.48,
              color: BODY,
            }}
          >
            Pemain lama tetap menekan{' '}
            <strong style={{ color: 'var(--osd-text)' }}>Recommended</strong> karena kedalaman
            strategi, namun secara terbuka menuliskan peringatan toksisitas, burnout, dan permusuhan
            terhadap pemain baru — menciptakan sinyal palsu bagi calon pemain.
          </div>
        </div>
      </TintCard>

      <div style={abs(968, 274, 832)}>
        <div style={{ fontSize: 21, fontWeight: 700, color: BODY, marginBottom: 14 }}>
          Kutipan Verbatim Bukti Steam (Ber-Permalink Terverifikasi)
        </div>
        <EvidenceQuoteCard
          badge="Toxic-Positive · Veteran"
          badgeColor="#E8553B"
          metaLine="8.260,1 jam · Recommended"
          quote="Just play ML and LoL, you'll just make me more toxic when I play with you."
          permalink="steamcommunity.com/profiles/76561198226860844/recommended/570/"
          tint={TINT_PINK}
        />
        <EvidenceQuoteCard
          badge="Beginner-Hostile · Smurfing"
          badgeColor={WARN}
          metaLine="291,0 jam · Not Recommended"
          quote="Smurfing with new account. This game not fun anymore. People using new account to bully low ELO."
          permalink="steamcommunity.com/profiles/76561198968127693/recommended/570/"
          tint={TINT_YELLOW}
        />
        <EvidenceQuoteCard
          badge="Toxic-Positive · Love-Hate"
          badgeColor={NOTE}
          metaLine="1.399,7 jam · Recommended"
          quote="Love / hate relationship with this game over the years. If you really want to waste your time this is the game."
          permalink="steamcommunity.com/profiles/76561198025682291/recommended/570/"
          tint={TINT_BLUE}
        />
      </div>

      <Footer />
    </div>
  );
};

const FeatureCard = ({
  model,
  method,
  params,
  exampleLabel,
  exampleCode,
  strength,
  limit,
  tint,
}: {
  model: string;
  method: string;
  params: string;
  exampleLabel: string;
  exampleCode: string;
  strength: string;
  limit: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{ height: 478, padding: '24px 28px', display: 'flex', flexDirection: 'column' }}
  >
    <div style={{ fontSize: 18, fontWeight: 700, color: BODY }}>{model}</div>
    <div style={{ fontSize: 30, fontWeight: 780, letterSpacing: '-0.025em', marginTop: 6 }}>
      {method}
    </div>
    <div
      style={{
        marginTop: 14,
        background: PAPER,
        borderRadius: 12,
        padding: '12px 16px',
        fontFamily: MONO,
        fontSize: 17,
        lineHeight: 1.45,
        color: 'var(--osd-text)',
        whiteSpace: 'pre-wrap',
      }}
    >
      {params}
    </div>
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: MUTED }}>{exampleLabel}</div>
      <div style={{ fontFamily: MONO, fontSize: 17, color: NOTE, marginTop: 4, lineHeight: 1.4 }}>
        {exampleCode}
      </div>
    </div>
    <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: `1.5px solid ${RULE}` }}>
      <div style={{ fontSize: 19, lineHeight: 1.42, color: OK, fontWeight: 600 }}>+ {strength}</div>
      <div style={{ fontSize: 19, lineHeight: 1.42, color: BODY, marginTop: 6 }}>− {limit}</div>
    </div>
  </TintCard>
);

const FeatureRepresentation: Page = () => (
  <div style={root}>
    <div style={abs(X0, 96)}>
      <Eyebrow>07 · Representasi Fitur &amp; Tantangan Konteks</Eyebrow>
    </div>
    <div style={abs(X0, 138, 1080)}>
      <Heading size={74}>Dari teks mentah ke vektor numerik.</Heading>
    </div>
    <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
      Mengacu pada <Highlight>Weld et al. (2021)</Highlight> (CONDA Dota 2), slang dan sarkasme
      membuat kamus kata statis tidak memadai.
    </p>

    <TintCard tint={TINT_PINK} style={{ ...abs(X0, 268, W, 174), padding: '22px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36, height: '100%' }}>
        <div style={{ flex: '1 1 58%' }}>
          <div style={{ fontSize: 17, fontWeight: 750, color: 'var(--osd-accent)' }}>
            CONTOH SARKASME NYATA DI KORPUS (1.211,9 JAM · RECOMMENDED)
          </div>
          <p
            style={{
              margin: '8px 0 0',
              fontFamily: SERIF,
              fontStyle: 'italic',
              fontSize: 27,
              lineHeight: 1.3,
              color: 'var(--osd-text)',
            }}
          >
            “A very beginner friendly game. Better than other MOBAs. This game helps calm your mind
            and reduced the chance of you having a mental breakdown.”
          </p>
        </div>
        <div
          style={{
            flex: '1 1 42%',
            borderLeft: `1.5px solid ${RULE}`,
            paddingLeft: 30,
            fontSize: 20,
            lineHeight: 1.46,
            color: BODY,
          }}
        >
          <strong style={{ color: 'var(--osd-text)' }}>Mengapa Leksikon Gagal:</strong> Frasa{' '}
          <span style={{ fontFamily: MONO }}>beginner friendly</span> &amp;{' '}
          <span style={{ fontFamily: MONO }}>calm</span> memicu label Civil, padahal ironi konteks
          Dota 2 (Weld et al., 2021). Dibutuhkan representasi fitur bertingkat di bawah.
        </div>
      </div>
    </TintCard>

    <div
      style={{
        ...abs(X0, 468, W),
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 28,
      }}
    >
      <Steps>
        <Step>
          <FeatureCard
            model="MODEL 1 · MULTINOMIAL NAIVE BAYES"
            method="TF-IDF N-gram (1,2)"
            params={
              'TfidfVectorizer(\n  ngram_range=(1, 2),\n  max_features=6000,\n  sublinear_tf=True\n)'
            }
            exampleLabel="REPRESENTASI VEKTOR SPARSE (6.000 FITUR)"
            exampleCode='{"toxic": 0.41, "smurf": 0.38, "not toxic": 0.29}'
            strength="Sangat cepat (0,001 ms/sampel) & bobot sublinear meredam pengulangan kata."
            limit="Bag-of-Words: mengabaikan struktur kalimat panjang & kata di luar 6.000 fitur."
            tint={TINT_BLUE}
          />
        </Step>
        <Step>
          <FeatureCard
            model="MODEL 2 · BI-LSTM + ATTENTION"
            method="Vocab Index & Padding"
            params={'encode_bilstm_text(\n  vocab_size=7975,\n  pad=0, unk=1,\n  max_len=120\n)'}
            exampleLabel="URUTAN TOKEN INTEGER → EMBEDDING (d=64)"
            exampleCode="[412, 89, 1024, 15, 77, 0, 0, ..., 0]  (L=120)"
            strength="Mempertahankan urutan token kiri↔kanan & bobot perhatian pada kata penentu."
            limit="Kosakata dilatih dari nol (7.975 kata); rentan terhadap typo & slang OOV (<unk>)."
            tint={TINT_YELLOW}
          />
        </Step>
        <Step>
          <FeatureCard
            model="MODEL 3 · FINE-TUNED DISTILBERT"
            method="WordPiece Subword"
            params={
              'AutoTokenizer("distilbert-base-uncased",\n  truncation=True, padding=True,\n  max_length=128\n)'
            }
            exampleLabel="SUBWORD TOKENS + ATTENTION MASK"
            exampleCode='["[CLS]", "smurf", "##ing", "toxic", "##ity", "[SEP]"]'
            strength="Memecah slang/typo menjadi subword + representasi konteks pretrained penuh."
            limit="Membutuhkan memori 256,1 MB dan latensi 3,411 ms/sampel saat inferensi."
            tint={TINT_GREEN}
          />
        </Step>
      </Steps>
    </div>

    <Footer />
  </div>
);

const ArchCard = ({
  tag,
  name,
  cite,
  layers,
  hyperparams,
  takeaway,
  tint,
}: {
  tag: string;
  name: string;
  cite: string;
  layers: string;
  hyperparams: string;
  takeaway: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{ height: 550, padding: '22px 24px', display: 'flex', flexDirection: 'column' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 16, fontWeight: 760, color: 'var(--osd-accent)' }}>{tag}</span>
      <span style={{ fontSize: 15, fontWeight: 650, color: BODY }}>{cite}</span>
    </div>
    <div
      style={{
        fontSize: 27,
        fontWeight: 780,
        letterSpacing: '-0.025em',
        lineHeight: 1.15,
        marginTop: 8,
      }}
    >
      {name}
    </div>
    <div
      style={{
        marginTop: 14,
        background: PAPER,
        borderRadius: 12,
        padding: '12px 14px',
        fontFamily: MONO,
        fontSize: 15.5,
        lineHeight: 1.48,
        color: 'var(--osd-text)',
        whiteSpace: 'pre-wrap',
      }}
    >
      {layers}
    </div>
    <div
      style={{
        marginTop: 12,
        fontSize: 17.5,
        lineHeight: 1.46,
        color: BODY,
        whiteSpace: 'pre-line',
        flex: 1,
      }}
    >
      {hyperparams}
    </div>
    <div
      style={{
        marginTop: 10,
        paddingTop: 12,
        borderTop: `1.5px solid ${RULE}`,
        fontSize: 17.5,
        fontWeight: 650,
        lineHeight: 1.4,
        color: 'var(--osd-text)',
      }}
    >
      {takeaway}
    </div>
  </TintCard>
);

const ModelArchitectures: Page = () => (
  <div style={root}>
    <div style={abs(X0, 96)}>
      <Eyebrow>08 · Arsitektur Komparatif 3 Metode + Ensemble</Eyebrow>
    </div>
    <div style={abs(X0, 138, 1080)}>
      <Heading size={72}>Komparasi arsitektur &amp; pelatihan terbobot.</Heading>
    </div>
    <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
      Penanganan imbalance <Highlight>class_weight=[0.572, 3.957]</Highlight> &amp; pemilihan
      checkpoint via Validation Macro F1.
    </p>

    <TintCard tint={TINT_YELLOW} style={{ ...abs(X0, 266, W, 110), padding: '18px 30px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.15fr 1fr',
          gap: 28,
          alignItems: 'center',
          height: '100%',
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: MUTED }}>
            STRATIFIED SPLIT (SEED = 42)
          </div>
          <div style={{ fontSize: 22, fontWeight: 760, marginTop: 4 }}>
            Train 1.456 (68%) · Val 258 (12%) · Test 429 (20%)
          </div>
        </div>
        <div style={{ borderLeft: `1.5px solid ${RULE}`, paddingLeft: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--osd-accent)' }}>
            BALANCED CLASS WEIGHTS (87,4% vs 12,6%)
          </div>
          <div style={{ fontSize: 22, fontWeight: 760, marginTop: 4 }}>
            CrossEntropyLoss(weight=[0.572, 3.957]) — penalti 6,9×
          </div>
        </div>
        <div style={{ borderLeft: `1.5px solid ${RULE}`, paddingLeft: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: OK }}>EARLY MODEL SELECTION</div>
          <div style={{ fontSize: 22, fontWeight: 760, marginTop: 4 }}>
            Simpan bobot Val Macro F1 terbaik · uji 1× di Test
          </div>
        </div>
      </div>
    </TintCard>

    <div
      style={{
        ...abs(X0, 398, W),
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 22,
      }}
    >
      <ArchCard
        tag="BASELINE"
        name="Multinomial Naive Bayes"
        cite="Probabilistik"
        layers={'TF-IDF(1,2) [6.000]\n  ↓\nMultinomialNB(α = 0.3)\n  ↓\nP(y|x) ∝ P(y)∏P(wᵢ|y)'}
        hyperparams={
          '• Train pool: 1.714 (80%)\n• Waktu latih: 0,06 detik\n• Artefak: .joblib (0,184 MB)\n• Independen antar-fitur'
        }
        takeaway="Benchmark super cepat dengan presisi tinggi, namun lemah menangkap kelas Toxic."
        tint={TINT_BLUE}
      />
      <ArchCard
        tag="DEEP SEQUENCE"
        name="Bi-LSTM + Attention"
        cite="Zhou et al. (2016)"
        layers={
          'Embed(7975 → 64)\n  ↓ Bi-LSTM (32×2 = 64)\n  ↓ Additive Attn(64 → 1)\n  ↓ Dropout(0.3) → FC(2)'
        }
        hyperparams={
          '• Optimizer: AdamW (lr=3e-3)\n• Batch=32 · 10 epoch · MPS\n• Waktu latih: 11,78 detik\n• Artefak: .pt (2,049 MB)'
        }
        takeaway="Attention memfokuskan bobot pada kata penentu di urutan dua arah (Zhou et al., 2016)."
        tint={TINT_YELLOW}
      />
      <ArchCard
        tag="TRANSFORMER"
        name="Fine-Tuned DistilBERT"
        cite="Sanh et al. (2019)"
        layers={
          'WordPiece (max_len=128)\n  ↓ 6-Layer DistilBERT\n  ↓ Multi-Head Self-Attn\n  ↓ Sequence Classifier (2)'
        }
        hyperparams={
          '• Optimizer: AdamW (lr=2e-5)\n• Batch=16 · 3 epoch · MPS\n• Waktu latih: 65,64 detik\n• 40% kecil, 60% cepat, 97% BERT'
        }
        takeaway="Pemahaman konteks semantik terbaik untuk sarkasme & slang (Sanh et al., 2019)."
        tint={TINT_GREEN}
      />
      <ArchCard
        tag="CONSENSUS"
        name="Soft-Voting Ensemble"
        cite="Produksi & Audit"
        layers={
          'P_NB(toxic)   [0..1]\nP_LSTM(toxic) [0..1]\nP_BERT(toxic) [0..1]\n  ↓ Mean ≥ 0.50 → Pred'
        }
        hyperparams={
          '• Aktif di POST /api/v1/predict\n• Live Review Simulator UI\n• Dievaluasi di gold_standard.py\n• Auto-fallback jika bobot absen'
        }
        takeaway="Menyeimbangkan bias probabilitas antar 3 arsitektur untuk inferensi web yang tangguh."
        tint={TINT_PINK}
      />
    </div>

    <Footer />
  </div>
);

const MetricCluster = ({
  metric,
  nb,
  bilstm,
  bert,
  live,
  delay,
}: {
  metric: string;
  nb: number;
  bilstm: number;
  bert: number;
  live: boolean;
  delay: number;
}) => {
  const maxH = 210;
  const hNb = Math.round(nb * maxH);
  const hLstm = Math.round(bilstm * maxH);
  const hBert = Math.round(bert * maxH);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 240 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: maxH + 34 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: BODY, marginBottom: 6 }}>
            {(nb * 100).toFixed(1)}%
          </span>
          <div
            style={{
              width: 56,
              height: hNb,
              borderRadius: '10px 10px 0 0',
              background: BLUE,
              transformOrigin: 'bottom center',
              animation: live ? `fw-rise 0.65s ${EASE_OUT} ${delay}s both` : undefined,
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: BODY, marginBottom: 6 }}>
            {(bilstm * 100).toFixed(1)}%
          </span>
          <div
            style={{
              width: 56,
              height: hLstm,
              borderRadius: '10px 10px 0 0',
              background: YELLOW,
              transformOrigin: 'bottom center',
              animation: live ? `fw-rise 0.65s ${EASE_OUT} ${delay + 0.08}s both` : undefined,
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span
            style={{ fontSize: 16, fontWeight: 780, color: 'var(--osd-accent)', marginBottom: 6 }}
          >
            {(bert * 100).toFixed(1)}%
          </span>
          <div
            style={{
              width: 56,
              height: hBert,
              borderRadius: '10px 10px 0 0',
              background: '#E8553B',
              transformOrigin: 'bottom center',
              animation: live ? `fw-rise 0.65s ${EASE_OUT} ${delay + 0.16}s both` : undefined,
            }}
          />
        </div>
      </div>
      <div
        style={{
          width: '100%',
          borderTop: `1.5px solid ${RULE}`,
          paddingTop: 10,
          textAlign: 'center',
          fontSize: 19,
          fontWeight: 720,
          color: 'var(--osd-text)',
        }}
      >
        {metric}
      </div>
    </div>
  );
};

const BenchRow = ({
  name,
  type,
  acc,
  prec,
  rec,
  f1,
  train,
  lat,
  size,
  highlight,
}: {
  name: string;
  type: string;
  acc: string;
  prec: string;
  rec: string;
  f1: string;
  train: string;
  lat: string;
  size: string;
  highlight?: boolean;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '2.1fr 1fr 1fr 1fr 1.05fr 0.9fr 1fr 0.95fr',
      alignItems: 'center',
      padding: '15px 18px',
      borderBottom: `1.5px solid ${RULE}`,
      background: highlight ? TINT_GREEN : 'transparent',
      borderRadius: highlight ? 14 : 0,
      fontSize: 22,
    }}
  >
    <div>
      <div style={{ fontWeight: 760, color: 'var(--osd-text)' }}>{name}</div>
      <div style={{ fontSize: 16, color: BODY }}>{type}</div>
    </div>
    <div style={{ fontWeight: highlight ? 780 : 600 }}>{acc}</div>
    <div style={{ fontWeight: 600 }}>{prec}</div>
    <div style={{ fontWeight: highlight ? 780 : 600, color: highlight ? OK : 'var(--osd-text)' }}>
      {rec}
    </div>
    <div
      style={{
        fontWeight: 780,
        fontSize: highlight ? 28 : 22,
        color: highlight ? 'var(--osd-accent)' : 'var(--osd-text)',
      }}
    >
      {f1}
    </div>
    <div style={{ color: BODY, fontSize: 20 }}>{train}</div>
    <div style={{ color: BODY, fontSize: 20 }}>{lat}</div>
    <div style={{ color: BODY, fontSize: 20 }}>{size}</div>
  </div>
);

const QuantitativeEvaluation: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>09 · Hasil Evaluasi Kuantitatif (Held-out Test Set n = 429)</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1080)}>
        <Heading size={74}>DistilBERT unggul +0,2105 Macro F1.</Heading>
      </div>
      <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
        Evaluasi sinkron dari <span style={{ fontFamily: MONO }}>benchmark_results.json</span> pada
        429 ulasan uji (375 Civil · 54 Toxic).
      </p>

      <div style={abs(X0, 266, W)}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2.1fr 1fr 1fr 1fr 1.05fr 0.9fr 1fr 0.95fr',
            padding: '10px 18px',
            borderBottom: '2px solid #191919',
            fontSize: 18,
            fontWeight: 740,
            color: BODY,
          }}
        >
          <div>Model &amp; Tipe</div>
          <div>Accuracy</div>
          <div>Macro Prec</div>
          <div>Macro Rec</div>
          <div>Macro F1</div>
          <div>Train</div>
          <div>Latensi</div>
          <div>Ukuran</div>
        </div>
        <BenchRow
          name="Multinomial Naive Bayes"
          type="Statistical Baseline (TF-IDF)"
          acc="90,44%"
          prec="0,9507"
          rec="0,6204"
          f1="0,6681"
          train="0,06 s"
          lat="0,001 ms"
          size="0,184 MB"
        />
        <BenchRow
          name="Bi-LSTM + Attention"
          type="Deep Recurrent Sequence (Zhou et al., 2016)"
          acc="90,68%"
          prec="0,7895"
          rec="0,7802"
          f1="0,7847"
          train="11,78 s"
          lat="0,509 ms"
          size="2,049 MB"
        />
        <BenchRow
          name="Fine-Tuned DistilBERT"
          type="Pretrained Transformer (Sanh et al., 2019)"
          acc="94,41%"
          prec="0,8628"
          rec="0,8967"
          f1="0,8786"
          train="65,64 s"
          lat="3,411 ms"
          size="256,1 MB"
          highlight
        />
      </div>
      <CircleDoodle x={1064} y={454} w={174} h={66} live={live} delay={0.45} />

      <TintCard tint={TINT_BLUE} style={{ ...abs(X0, 560, 1136, 390), padding: '24px 32px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <span style={{ fontSize: 23, fontWeight: 760, color: 'var(--osd-text)' }}>
            Komparasi Visual 4 Metrik Evaluasi (Test n = 429)
          </span>
          <div style={{ display: 'flex', gap: 18, fontSize: 17, fontWeight: 650, color: BODY }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: BLUE }} />
              Naive Bayes
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: YELLOW }} />
              Bi-LSTM+Attn
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: '#E8553B' }} />
              DistilBERT
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 10px 0' }}>
          <MetricCluster
            metric="Accuracy"
            nb={0.9044}
            bilstm={0.9068}
            bert={0.9441}
            live={live}
            delay={0.18}
          />
          <MetricCluster
            metric="Macro Precision"
            nb={0.9507}
            bilstm={0.7895}
            bert={0.8628}
            live={live}
            delay={0.28}
          />
          <MetricCluster
            metric="Macro Recall"
            nb={0.6204}
            bilstm={0.7802}
            bert={0.8967}
            live={live}
            delay={0.38}
          />
          <MetricCluster
            metric="Macro F1"
            nb={0.6681}
            bilstm={0.7847}
            bert={0.8786}
            live={live}
            delay={0.48}
          />
        </div>
      </TintCard>

      <TintCard tint={TINT_YELLOW} style={{ ...abs(1284, 560, 516, 390), padding: '24px 28px' }}>
        <div style={{ fontSize: 23, fontWeight: 760, color: 'var(--osd-text)', marginBottom: 14 }}>
          Mengapa Macro F1 Jadi Metrik Kunci?
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 20, lineHeight: 1.48, color: BODY }}>
          Pada data tak seimbang (87,4% Civil),{' '}
          <strong style={{ color: 'var(--osd-text)' }}>Accuracy</strong> bisa menipu: Naive Bayes
          meraih 90,44% namun gagal menangkap mayoritas ulasan toksik (Macro Recall 0,6204).
        </p>
        <div
          style={{
            paddingTop: 14,
            borderTop: `1.5px solid ${RULE}`,
            fontSize: 20,
            lineHeight: 1.5,
          }}
        >
          <div>
            • <strong style={{ color: WARN }}>Bi-LSTM + Attn:</strong> lompatan Macro F1{' '}
            <strong>+0,1166</strong> dibanding baseline.
          </div>
          <div style={{ marginTop: 8 }}>
            • <strong style={{ color: OK }}>DistilBERT (Sanh et al., 2019):</strong> Macro F1{' '}
            <Highlight>0,8786</Highlight> (+0,2105 vs NB) &amp; Macro Recall tertinggi{' '}
            <strong>0,8967</strong>.
          </div>
        </div>
      </TintCard>

      <Footer />
    </div>
  );
};

const ConfusionMatrixCard = ({
  title,
  subtitle,
  tn,
  fp,
  fn,
  tp,
  toxicRecall,
  verdict,
  fnHighlight,
  tint,
}: {
  title: string;
  subtitle: string;
  tn: number;
  fp: number;
  fn: number;
  tp: number;
  toxicRecall: string;
  verdict: string;
  fnHighlight: 'high' | 'mid' | 'low';
  tint: string;
}) => {
  const fnBg =
    fnHighlight === 'high' ? HIGHLIGHT_PINK : fnHighlight === 'mid' ? HIGHLIGHT : TINT_GREEN;
  const fnColor = fnHighlight === 'high' ? '#E8553B' : fnHighlight === 'mid' ? WARN : OK;
  return (
    <TintCard
      tint={tint}
      style={{ height: 356, padding: '22px 26px', display: 'flex', flexDirection: 'column' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: 24, fontWeight: 780, color: 'var(--osd-text)' }}>{title}</span>
        <span style={{ fontSize: 16, fontWeight: 650, color: BODY }}>{subtitle}</span>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '104px 1fr 1fr',
          gap: 10,
          marginTop: 14,
          alignItems: 'center',
        }}
      >
        <div />
        <div style={{ textAlign: 'center', fontSize: 16, fontWeight: 700, color: BODY }}>
          Pred Civil
        </div>
        <div style={{ textAlign: 'center', fontSize: 16, fontWeight: 700, color: BODY }}>
          Pred Toxic
        </div>

        <div style={{ fontSize: 16, fontWeight: 700, color: BODY }}>Aktual Civil</div>
        <div
          style={{ background: PAPER, borderRadius: 12, padding: '12px 10px', textAlign: 'center' }}
        >
          <div style={{ fontSize: 14, color: MUTED, fontWeight: 650 }}>TN</div>
          <div style={{ fontSize: 36, fontWeight: 780, color: 'var(--osd-text)' }}>{tn}</div>
        </div>
        <div
          style={{ background: PAPER, borderRadius: 12, padding: '12px 10px', textAlign: 'center' }}
        >
          <div style={{ fontSize: 14, color: MUTED, fontWeight: 650 }}>FP</div>
          <div style={{ fontSize: 36, fontWeight: 780, color: BODY }}>{fp}</div>
        </div>

        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--osd-accent)' }}>
          Aktual Toxic
        </div>
        <div
          style={{ background: fnBg, borderRadius: 12, padding: '12px 10px', textAlign: 'center' }}
        >
          <div style={{ fontSize: 14, color: fnColor, fontWeight: 750 }}>FN (Luput)</div>
          <div style={{ fontSize: 36, fontWeight: 780, color: fnColor }}>{fn}</div>
        </div>
        <div
          style={{
            background: '#DDF0E2',
            borderRadius: 12,
            padding: '12px 10px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 14, color: OK, fontWeight: 750 }}>TP (Tertangkap)</div>
          <div style={{ fontSize: 36, fontWeight: 780, color: OK }}>{tp}</div>
        </div>
      </div>
      <div
        style={{
          marginTop: 'auto',
          paddingTop: 12,
          borderTop: `1.5px solid ${RULE}`,
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 17,
          fontWeight: 700,
        }}
      >
        <span style={{ color: 'var(--osd-text)' }}>{toxicRecall}</span>
        <span style={{ color: fnColor }}>{verdict}</span>
      </div>
    </TintCard>
  );
};

const TradeoffRow = ({ tier, specs, fit }: { tier: string; specs: string; fit: string }) => (
  <div style={{ padding: '12px 0', borderBottom: `1.5px solid ${RULE}` }}>
    <div
      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}
    >
      <span style={{ fontSize: 21, fontWeight: 760, color: 'var(--osd-text)' }}>{tier}</span>
      <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 650, color: NOTE }}>{specs}</span>
    </div>
    <div style={{ fontSize: 18.5, color: BODY, marginTop: 4 }}>{fit}</div>
  </div>
);

const ConfusionMatrixTradeoff: Page = () => (
  <div style={root}>
    <div style={abs(X0, 96)}>
      <Eyebrow>10 · Bedah Confusion Matrix &amp; Trade-off Produksi</Eyebrow>
    </div>
    <div style={abs(X0, 138, 1080)}>
      <Heading size={74}>False Negative turun 78%: dari 41 ke 9.</Heading>
    </div>
    <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
      Dari 54 kasus Toxic aktual di test set, DistilBERT menangkap{' '}
      <Highlight>45 kasus (83,3%)</Highlight> — 3,5× lebih tinggi dari Naive Bayes.
    </p>

    <div
      style={{
        ...abs(X0, 268, W),
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 28,
      }}
    >
      <ConfusionMatrixCard
        title="Multinomial Naive Bayes"
        subtitle="Test n = 429"
        tn={375}
        fp={0}
        fn={41}
        tp={13}
        toxicRecall="Toxic Recall: 24,1% (13/54)"
        verdict="75,9% Toxic luput"
        fnHighlight="high"
        tint={TINT_BLUE}
      />
      <ConfusionMatrixCard
        title="Bi-LSTM + Attention"
        subtitle="Test n = 429"
        tn={356}
        fp={19}
        fn={21}
        tp={33}
        toxicRecall="Toxic Recall: 61,1% (33/54)"
        verdict="FN turun −48,8%"
        fnHighlight="mid"
        tint={TINT_YELLOW}
      />
      <ConfusionMatrixCard
        title="Fine-Tuned DistilBERT"
        subtitle="Test n = 429"
        tn={360}
        fp={15}
        fn={9}
        tp={45}
        toxicRecall="Toxic Recall: 83,3% (45/54)"
        verdict="FN turun −78,0%"
        fnHighlight="low"
        tint={TINT_GREEN}
      />
    </div>

    <TintCard tint={TINT_PINK} style={{ ...abs(X0, 648, 826, 302), padding: '22px 28px' }}>
      <div style={{ fontSize: 23, fontWeight: 760, color: 'var(--osd-text)', marginBottom: 12 }}>
        Dampak Penurunan False Negative pada Moderasi
      </div>
      <Steps>
        <Step>
          <div style={{ fontSize: 19.5, lineHeight: 1.45, color: BODY, marginBottom: 12 }}>
            <strong style={{ color: 'var(--osd-accent)' }}>1. Naive Bayes (FN = 41):</strong>{' '}
            Terlalu konservatif; melewatkan 41 dari 54 ulasan toksik sehingga risiko bagi pemain
            pemula tidak terdeteksi.
          </div>
        </Step>
        <Step>
          <div style={{ fontSize: 19.5, lineHeight: 1.45, color: BODY, marginBottom: 12 }}>
            <strong style={{ color: WARN }}>2. Bi-LSTM + Attention (FN = 21):</strong> Class weights
            &amp; attention memangkas hampir separuh FN dengan ukuran model sangat ringan (2,05 MB).
          </div>
        </Step>
        <Step>
          <div style={{ fontSize: 19.5, lineHeight: 1.45, color: BODY }}>
            <strong style={{ color: OK }}>3. DistilBERT (FN = 9, FP = 15):</strong> Memangkas FN 78%
            dibanding NB sekaligus lebih sedikit False Positive daripada Bi-LSTM (15 vs 19).
          </div>
        </Step>
      </Steps>
    </TintCard>

    <TintCard tint={TINT_BLUE} style={{ ...abs(974, 648, 826, 302), padding: '22px 28px' }}>
      <div style={{ fontSize: 23, fontWeight: 760, color: 'var(--osd-text)', marginBottom: 6 }}>
        Trade-off Produksi: Latensi vs Memori vs Akurasi
      </div>
      <TradeoffRow
        tier="Naive Bayes · Ultra-Ringan"
        specs="0,184 MB · 0,001 ms/req"
        fit="Ideal sebagai pre-filter throughput jutaan pesan/menit atau fallback zero-GPU."
      />
      <TradeoffRow
        tier="Bi-LSTM + Attention · Seimbang"
        specs="2,049 MB · 0,509 ms/req"
        fit="99,2% lebih hemat memori dari DistilBERT; cocok untuk deployment edge / container kecil."
      />
      <TradeoffRow
        tier="DistilBERT · Akurasi Utama"
        specs="256,1 MB · 3,411 ms/req"
        fit="Tetap real-time (< 4 ms) lewat in-memory lifespan cache; dipilih sebagai engine utama."
      />
    </TintCard>

    <Footer />
  </div>
);

const WebModuleCard = ({
  num,
  title,
  route,
  desc,
  highlightText,
  tint,
}: {
  num: string;
  title: string;
  route: string;
  desc: string;
  highlightText: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{ height: 378, padding: '22px 24px', display: 'flex', flexDirection: 'column' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 18, fontWeight: 780, color: 'var(--osd-accent)' }}>{num}</span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 14.5,
          color: NOTE,
          background: PAPER,
          padding: '4px 9px',
          borderRadius: 8,
        }}
      >
        {route}
      </span>
    </div>
    <div style={{ fontSize: 25, fontWeight: 780, letterSpacing: '-0.02em', marginTop: 12 }}>
      {title}
    </div>
    <p style={{ margin: '12px 0 0', fontSize: 19, lineHeight: 1.48, color: BODY, flex: 1 }}>
      {desc}
    </p>
    <div
      style={{
        paddingTop: 12,
        borderTop: `1.5px solid ${RULE}`,
        fontSize: 17.5,
        fontWeight: 700,
        color: 'var(--osd-text)',
      }}
    >
      {highlightText}
    </div>
  </TintCard>
);

const WebArchitecture: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>11 · Arsitektur Implementasi Website (FastAPI + Next.js 16)</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1080)}>
        <Heading size={74}>Dari artefak model ke dashboard produksi.</Heading>
      </div>
      <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
        Proxy <span style={{ fontFamily: MONO }}>/api/*</span> Next.js 16 terhubung ke{' '}
        <Highlight>FastAPI in-memory cache</Highlight> untuk inferensi sub-5 ms.
      </p>

      <TintCard tint={TINT_BLUE} style={{ ...abs(120, 266, 512, 276), padding: '22px 26px' }}>
        <div style={{ fontSize: 16, fontWeight: 760, color: NOTE }}>CLIENT LAYER · PORT 3000</div>
        <div style={{ fontSize: 27, fontWeight: 780, marginTop: 4 }}>Next.js 16 + Tailwind v4</div>
        <div
          style={{
            marginTop: 12,
            background: PAPER,
            borderRadius: 10,
            padding: '10px 14px',
            fontFamily: MONO,
            fontSize: 16,
            color: 'var(--osd-text)',
          }}
        >
          rewrite: /api/:path* → :8000/api/:path*
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 18.5, lineHeight: 1.46, color: BODY }}>
          App Router + Turbopack + tipe TypeScript ketat (
          <span style={{ fontFamily: MONO }}>dashboard.ts</span>) dengan fallback state &amp;
          verifikasi bukti Steam langsung.
        </p>
      </TintCard>

      <TintCard tint={TINT_YELLOW} style={{ ...abs(694, 266, 532, 276), padding: '22px 26px' }}>
        <div style={{ fontSize: 16, fontWeight: 760, color: WARN }}>
          API &amp; INFERENCE · PORT 8000
        </div>
        <div style={{ fontSize: 27, fontWeight: 780, marginTop: 4 }}>FastAPI 1.2 + Pydantic v2</div>
        <div
          style={{
            marginTop: 12,
            background: PAPER,
            borderRadius: 10,
            padding: '10px 14px',
            fontFamily: MONO,
            fontSize: 16,
            color: 'var(--osd-text)',
          }}
        >
          @asynccontextmanager lifespan → load_artifacts()
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 18.5, lineHeight: 1.46, color: BODY }}>
          Memuat NB, Bi-LSTM, &amp; DistilBERT ke RAM/MPS sekali saat startup. Menyajikan 6 endpoint
          REST + fallback otomatis bila bobot besar tidak tersedia.
        </p>
      </TintCard>

      <TintCard tint={TINT_GREEN} style={{ ...abs(1288, 266, 512, 276), padding: '22px 26px' }}>
        <div style={{ fontSize: 16, fontWeight: 760, color: OK }}>ARTIFACTS &amp; DATA LAYER</div>
        <div style={{ fontSize: 27, fontWeight: 780, marginTop: 4 }}>Parquet + Saved Weights</div>
        <div
          style={{
            marginTop: 12,
            background: PAPER,
            borderRadius: 10,
            padding: '10px 14px',
            fontFamily: MONO,
            fontSize: 15.5,
            color: 'var(--osd-text)',
          }}
        >
          dota2_processed.parquet · benchmark_results.json
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 18.5, lineHeight: 1.46, color: BODY }}>
          Artefak model: <span style={{ fontFamily: MONO }}>naive_bayes_model.joblib</span>,{' '}
          <span style={{ fontFamily: MONO }}>bilstm_attention_model.pt</span>,{' '}
          <span style={{ fontFamily: MONO }}>distilbert_saved/</span> + ekspor CSV/Parquet.
        </p>
      </TintCard>

      <Ink width={1680} height={60} style={abs(120, 380)} wobble={1.6}>
        <Stroke
          d="M518 22L568 22M558 13L568 22L558 31"
          color="#E8553B"
          width={3.4}
          live={live}
          delay={0.25}
        />
        <Stroke
          d="M568 42L518 42M528 33L518 42L528 51"
          color="#191919"
          width={3}
          live={live}
          delay={0.35}
        />
        <Stroke
          d="M1112 22L1162 22M1152 13L1162 22L1152 31"
          color="#E8553B"
          width={3.4}
          live={live}
          delay={0.45}
        />
        <Stroke
          d="M1162 42L1112 42M1122 33L1112 42L1122 51"
          color="#191919"
          width={3}
          live={live}
          delay={0.55}
        />
      </Ink>

      <div
        style={{
          ...abs(X0, 568, W),
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 24,
        }}
      >
        <WebModuleCard
          num="MODUL 01"
          title="Ringkasan Telemetri"
          route="/dota2/overview"
          desc="Menampilkan Community Toxicity Index (10,9), Beginner Barrier (94,7/100), grafik 4 tier jam bermain, dan kutipan kontras ber-permalink Steam."
          highlightText="Verdict & saran praktis bagi pemula"
          tint={TINT_BLUE}
        />
        <WebModuleCard
          num="MODUL 02"
          title="Eksplorator 2.143 Bukti"
          route="/dota2/reviews"
          desc="Tabel paginasi interaktif atas seluruh 2.143 ulasan bersih dengan filter toxicity (toxic/civil), beginner status, pencarian kata, & tautan profil Steam."
          highlightText="Tombol Unduh CSV & Parquet langsung"
          tint={TINT_YELLOW}
        />
        <WebModuleCard
          num="MODUL 03"
          title="Model Benchmark Arena"
          route="/models/benchmark"
          desc="Menyajikan tabel metrik Accuracy, Macro Precision/Recall/F1, latensi ms/sampel, dan ukuran artefak untuk ketiga algoritma secara transparan."
          highlightText="Sinkron 100% dengan benchmark_results.json"
          tint={TINT_GREEN}
        />
        <WebModuleCard
          num="MODUL 04"
          title="Live Review Simulator"
          route="POST /api/v1/predict"
          desc="Penguji & pengguna dapat mengetik ulasan kustom dan membandingkan prediksi real-time dari Naive Bayes, Bi-LSTM, DistilBERT, atau Soft-Voting Ensemble."
          highlightText="Output: probabilitas, keyword, & latensi ms"
          tint={TINT_PINK}
        />
      </div>

      <Footer />
    </div>
  );
};

const ConclusionCard = ({
  num,
  title,
  body,
  tint,
}: {
  num: string;
  title: string;
  body: string;
  tint: string;
}) => (
  <TintCard tint={tint} style={{ height: 194, padding: '22px 28px', marginBottom: 18 }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
      <span style={{ fontSize: 22, fontWeight: 780, color: 'var(--osd-accent)' }}>{num}</span>
      <span
        style={{
          fontSize: 25,
          fontWeight: 780,
          letterSpacing: '-0.02em',
          color: 'var(--osd-text)',
        }}
      >
        {title}
      </span>
    </div>
    <p style={{ margin: '10px 0 0', fontSize: 20, lineHeight: 1.48, color: BODY }}>{body}</p>
  </TintCard>
);

const ConclusionGoldStandard: Page = () => (
  <div style={root}>
    <div style={abs(X0, 96)}>
      <Eyebrow>12 · Kesimpulan, Keterbatasan, &amp; Validasi Gold-Standard</Eyebrow>
    </div>
    <div style={abs(X0, 138, 1080)}>
      <Heading size={74}>Kesimpulan &amp; protokol validasi manusia.</Heading>
    </div>
    <p style={{ ...abs(1220, 148, 580), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
      Menjawab rumusan masalah sekaligus merancang{' '}
      <Highlight>audit blind-test 250 sampel</Highlight> berbasis Cohen&apos;s Kappa.
    </p>

    <div style={abs(X0, 274, 832)}>
      <div style={{ fontSize: 21, fontWeight: 700, color: BODY, marginBottom: 14 }}>
        Tiga Kesimpulan Utama &amp; Rekomendasi Mitigasi
      </div>
      <Steps>
        <Step>
          <ConclusionCard
            num="01"
            title="Blind Spot Rating Tunggal Terbukti Empiris"
            body="Meski 71,58% ulasan bersifat Recommended, Beginner Barrier Index mencapai 94,7/100 dengan 6,78% Toxic-Positive Bias dan toksisitas Veteran (16,25%) 2,2× lebih tinggi dari Novice (7,31%)."
            tint={TINT_BLUE}
          />
        </Step>
        <Step>
          <ConclusionCard
            num="02"
            title="DistilBERT Berbobot Paling Tangguh di Produksi"
            body="Dengan class_weight=[0.572, 3.957] & Val Checkpointing, DistilBERT meraih Akurasi 94,41% dan Macro F1 0,8786 — memangkas False Negative 78% (41 → 9) pada latensi 3,41 ms/sampel."
            tint={TINT_GREEN}
          />
        </Step>
        <Step>
          <ConclusionCard
            num="03"
            title="Mitigasi Onboarding Pemula (Wijkstra et al., 2024)"
            body="Sesuai temuan intervensi retensi pemain baru, pemula disarankan menghindari solo public queue di awal: mulai dari Bot Co-op / rekan tim dan aktifkan Mute Chat pada 50 jam pertama."
            tint={TINT_YELLOW}
          />
        </Step>
      </Steps>
    </div>

    <TintCard tint={TINT_PINK} style={{ ...abs(980, 274, 820, 250), padding: '24px 30px' }}>
      <div style={{ fontSize: 24, fontWeight: 780, color: 'var(--osd-accent)', marginBottom: 10 }}>
        Keterbatasan Metodologi (Evaluasi Kritis)
      </div>
      <p style={{ margin: '0 0 10px', fontSize: 20, lineHeight: 1.48, color: BODY }}>
        • <strong style={{ color: 'var(--osd-text)' }}>Lexicon Bootstrapping:</strong> Label latih
        dibangkitkan via leksikon + negasi; sarkasme halus tetap berpotensi memunculkan label noise
        (seperti ulasan ironi &ldquo;beginner friendly&rdquo;).
      </p>
      <p style={{ margin: 0, fontSize: 20, lineHeight: 1.48, color: BODY }}>
        • <strong style={{ color: 'var(--osd-text)' }}>Cakupan Bahasa &amp; Imbalance:</strong>{' '}
        Fokus pada korpus EN &amp; ID (n = 2.143) dengan proporsi kelas minoritas 12,65%.
      </p>
    </TintCard>

    <TintCard tint={TINT_BLUE} style={{ ...abs(980, 546, 820, 404), padding: '24px 30px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 14,
        }}
      >
        <span style={{ fontSize: 24, fontWeight: 780, color: 'var(--osd-text)' }}>
          Protokol Validasi Gold-Standard
        </span>
        <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 650, color: NOTE }}>
          src/models/gold_standard.py
        </span>
      </div>
      <SpecRow
        k="1. --export"
        v="Sampling stratified blind n = 250 dari 20% test split (tanpa label leksikon)"
      />
      <SpecRow
        k="2. Dual Annotator"
        v="Pelabelan manual independen human_annotator_1 & human_annotator_2"
      />
      <SpecRow
        k="3. Cohen's Kappa (κ)"
        v="Ukur konsistensi antar-anotator & resolusi human_final_toxicity"
      />
      <SpecRow
        k="4. --evaluate"
        v="Uji ulang NB, Bi-LSTM, DistilBERT, & Soft-Voting Ensemble vs ground truth"
      />
      <div
        style={{
          marginTop: 16,
          background: PAPER,
          borderRadius: 12,
          padding: '12px 16px',
          fontFamily: MONO,
          fontSize: 16.5,
          color: OK,
        }}
      >
        Artefak siap pakai: data/processed/gold_annotation_template_250.csv →
        gold_evaluation_results.json
      </div>
    </TintCard>

    <Footer />
  </div>
);

const ReferenceRow = ({
  num,
  keyCite,
  apa,
  slides,
  contribution,
  tint,
}: {
  num: string;
  keyCite: string;
  apa: string;
  slides: string;
  contribution: string;
  tint: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '64px 210px 1fr 220px',
      gap: 20,
      alignItems: 'center',
      padding: '15px 22px',
      borderBottom: `1.5px solid ${RULE}`,
      background: tint,
      borderRadius: 14,
      marginBottom: 10,
    }}
  >
    <div style={{ fontFamily: MONO, fontSize: 20, fontWeight: 780, color: 'var(--osd-accent)' }}>
      {num}
    </div>
    <div style={{ fontSize: 21, fontWeight: 760, color: 'var(--osd-text)' }}>{keyCite}</div>
    <div>
      <div style={{ fontSize: 19.5, lineHeight: 1.4, color: 'var(--osd-text)' }}>{apa}</div>
      <div style={{ fontSize: 17, color: BODY, marginTop: 4 }}>{contribution}</div>
    </div>
    <div style={{ textAlign: 'right' }}>
      <span
        style={{
          display: 'inline-block',
          background: PAPER,
          borderRadius: 10,
          padding: '6px 12px',
          fontFamily: MONO,
          fontSize: 15.5,
          fontWeight: 650,
          color: NOTE,
        }}
      >
        {slides}
      </span>
    </div>
  </div>
);

const References: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(X0, 96)}>
        <Eyebrow>13 · Daftar Pustaka (Peer-Reviewed References)</Eyebrow>
      </div>
      <div style={abs(X0, 138, 1080)}>
        <Heading size={74}>Referensi ilmiah &amp; landasan teori.</Heading>
      </div>
      <p style={{ ...abs(1230, 148, 570), margin: 0, fontSize: 23, lineHeight: 1.45, color: BODY }}>
        Lima publikasi <Highlight>peer-reviewed terverifikasi</Highlight> yang dikutip langsung
        sepanjang presentasi dan dokumentasi repositori.
      </p>

      <div style={abs(X0, 266, W)}>
        <ReferenceRow
          num="[01]"
          keyCite="Lin et al. (2019)"
          apa="Lin, D., Bezemer, C.-P., Zou, Y., & Hassan, A. E. (2019). An empirical study of game reviews on the Steam platform. Empirical Software Engineering, 24(1), 170–207."
          contribution="Landasan akuisisi ulasan Steam & pengaruh playtime terhadap karakter keluhan pemain."
          slides="Slide 2 · 4 · 7"
          tint={TINT_BLUE}
        />
        <ReferenceRow
          num="[02]"
          keyCite="Weld et al. (2021)"
          apa="Weld, H., et al. (2021). CONDA: a CONtextual Dual-Annotated dataset for in-game toxicity understanding and detection. Findings of ACL-IJCNLP 2021 (arXiv:2106.06213)."
          contribution="Bukti ilmiah domain Dota 2 bahwa slang dan sarkasme membutuhkan pemahaman konteks kalimat."
          slides="Slide 2 · 8"
          tint={TINT_YELLOW}
        />
        <ReferenceRow
          num="[03]"
          keyCite="Wijkstra et al. (2024)"
          apa="Wijkstra, M., et al. (2024). How To Tame a Toxic Player? A Systematic Literature Review on Intervention Systems for Toxic Behaviors in Online Video Games. PACMHCI / CHI PLAY (DOI: 10.1145/3677080)."
          contribution="Landasan dampak perilaku toksik pada retensi pemain baru & strategi mitigasi onboarding."
          slides="Slide 2 · 13"
          tint={TINT_GREEN}
        />
        <ReferenceRow
          num="[04]"
          keyCite="Zhou et al. (2016)"
          apa="Zhou, P., et al. (2016). Attention-Based Bidirectional Long Short-Term Memory Networks for Relation Classification. Proceedings of ACL 2016."
          contribution="Referensi arsitektur Bi-LSTM + Attention untuk pembobotan kata penentu di urutan kalimat."
          slides="Slide 9 · 10"
          tint={TINT_PINK}
        />
        <ReferenceRow
          num="[05]"
          keyCite="Sanh et al. (2019)"
          apa="Sanh, V., Debut, L., Chaumond, J., & Wolf, T. (2019). DistilBERT, a distilled version of BERT: smaller, faster, cheaper and lighter. NeurIPS EMC² Workshop (arXiv:1910.01108)."
          contribution="Referensi arsitektur DistilBERT (40% lebih kecil, 60% lebih cepat, 97% retensi kapasitas BERT)."
          slides="Slide 9 · 10"
          tint={TINT_BLUE}
        />
      </div>

      <div
        style={{
          ...abs(X0, 894, W, 74),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '2px solid #191919',
          paddingTop: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 28, fontWeight: 780, letterSpacing: '-0.025em' }}>
            Terima Kasih — Sesi Tanya Jawab &amp; Demo Live Simulator
          </span>
          <Ink width={44} height={44} wobble={1.6}>
            <Sparkle x={22} y={22} s={0.85} fill={YELLOW} />
          </Ink>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontFamily: MONO, fontSize: 18, color: BODY }}>
            FastAPI :8000 · Next.js 16 :3000 · n = 2.143 EN &amp; ID
          </span>
          <Ink width={96} height={18} wobble={1.5}>
            <Stroke
              d="M4 10C30 4 64 14 92 8"
              color="#E8553B"
              width={3.6}
              live={live}
              delay={0.35}
            />
          </Ink>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export const meta: SlideMeta = {
  title: 'SteamGuard Dota 2 — Presentasi Akhir Data Mining',
  createdAt: '2026-12-07T02:02:06.391Z',
  theme: 'fieldwork',
};

export const notes: (string | undefined)[] = [
  `Selamat pagi/siang Bapak dan Ibu penguji. Kami mempresentasikan SteamGuard Dota 2, sebuah sistem data mining dan sentiment intelligence end-to-end untuk memetakan tingkat toksisitas komunitas serta hambatan bagi pemain pemula pada game Dota 2 di platform Steam (AppID 570).
Seluruh metrik yang kami sajikan sudah sinkron dengan pipeline terbaru: 4.002 ulasan mentah yang disaring menjadi 2.143 ulasan bersih berbahasa Inggris dan Indonesia, dibagi secara terstratifikasi menjadi 1.456 data latih, 258 validasi, dan 429 data uji held-out, dengan pembobotan kelas seimbang.
Model terbaik kami, DistilBERT fine-tuned, mencapai akurasi 94,41% dan Macro F1 0,8786 pada test set.`,
  `Masalah utama yang kami temukan adalah blind spot pada sistem rating biner Steam. Sebanyak 71,58% dari 2.143 ulasan bersih memberi status Recommended. Namun saat dibedah isinya, Beginner Barrier Index mencapai 94,7 dari 100 — 90 ulasan bertema pemula bersifat hostile dan hanya 5 yang welcoming.
Selain itu muncul fenomena Toxic-Positive Bias sebesar 6,78% atau 104 ulasan: pemain tetap menekan Recommended karena menyukai gameplay, tetapi memperingatkan komunitasnya kejam.
Penelitian kami berpijak pada tiga studi peer-reviewed: Lin et al. (2019) tentang pengaruh playtime pada ulasan Steam, Weld et al. (2021) lewat dataset CONDA di domain Dota 2 bahwa slang dan sarkasme butuh pemahaman konteks, serta Wijkstra et al. (2024) di CHI PLAY mengenai dampak toksisitas terhadap retensi pemain baru.`,
  `Slide ini merangkum arsitektur end-to-end SteamGuard dalam lima tahap yang sepenuhnya reproducible.
Tahap pertama, steam_scraper.py menambang 4.002 ulasan unik dari endpoint resmi Steam Store API. Tahap kedua, preprocess.py membersihkan artefak teks, memfilter bahasa Inggris dan Indonesia menjadi 2.143 ulasan bersih, lalu menyimpannya ke Apache Parquet dan CSV.
Tahap ketiga melatih dan membandingkan Naive Bayes, Bi-LSTM dengan Attention, dan DistilBERT dengan pembagian stratified 1.456/258/429 dan class weights seimbang. Tahap keempat dan kelima menyajikan artefak model lewat FastAPI dengan lifespan in-memory cache dan antarmuka Next.js 16.`,
  `Untuk memperbaiki kedangkalan dokumentasi akuisisi data sebelumnya, slide ini membedah steam_scraper.py secara teknis.
Kami memanggil endpoint resmi /ajaxappreviews/570 dengan parameter json=1, num_per_page=100, serta kombinasi bahasa english, indonesian, all dan filter recent maupun all.
Paginasi menggunakan token cursor mulai dari tanda bintang lalu diperbarui dari field cursor di respons JSON agar tidak terjadi pergeseran halaman. Setiap ulasan dideduplikasi memakai recommendation_id, waktu bermain dikonversi dari menit ke jam sesuai temuan Lin et al. (2019), dan permalink steamcommunity.com dibentuk otomatis untuk audit bukti. Hasil akhir scraping adalah 4.002 ulasan unik.`,
  `Pada tahap preprocessing di preprocess.py, kami melakukan empat langkah berurutan yang ditampilkan bertahap.
Pertama, clean_review_text membersihkan tag BBCode Steam, tautan URL, karakter newline, dan ASCII art copypasta. Kedua, kami menyaring bahasa secara ketat ke Inggris dan Indonesia saja sehingga 967 ulasan non-target — termasuk 828 ulasan Rusia — dibuang, diikuti pembuangan 892 ulasan yang kurang dari tiga kata. Hasil akhirnya 2.143 ulasan bersih: 1.809 Inggris dan 334 Indonesia.
Ketiga, pencocokan leksikon memakai batas kata (word-boundary) dan jendela negasi dua token sebelumnya, sehingga frasa seperti "not toxic" tidak salah terhitung sebagai toksik. Keempat, ulasan dipetakan ke tiga dimensi: toxicity_label, beginner_label, dan empat kelas sentiment_aspect.`,
  `Slide keenam menjawab kekurangan presentasi sebelumnya yang belum menampilkan visualisasi Word Cloud berbasis frekuensi asli.
Di sebelah kiri adalah Overall Corpus Word Cloud dari 2.143 ulasan bersih setelah pembuangan stopword Inggris-Indonesia dan istilah generik seperti dota atau game. Terlihat koeksistensi unik antara istilah positif seperti good, best, fun dengan istilah sosial seperti players, team, bots, dan toxic.
Di sebelah kanan kita bandingkan langsung dua sub-korpus: pada ulasan Toxic (n = 271), kata yang mencuat adalah toxic, system, bots, hate, trash, report, matchmaking, dan smurfs. Sebaliknya pada ulasan Civil (n = 1.872), kosakata didominasi good, match, best, fun, recommend, dan friends.`,
  `Temuan empiris pada 2.143 ulasan mengonfirmasi studi Lin et al. (2019): jam bermain berbanding lurus dengan intensitas keluhan toksisitas.
Pada kelompok Novice di bawah 50 jam, tingkat toksisitas sebesar 7,31% (22 dari 301 ulasan). Angka ini naik ke 11,44% pada Intermediate, 11,03% pada Advanced, dan memuncak di 16,25% pada kelompok Veteran di atas 2.000 jam — lebih dari dua kali lipat dibanding Novice.
Selain itu, 6,78% atau 104 dari 1.534 ulasan Recommended justru mengandung toksisitas. Di sisi kanan ditampilkan tiga kutipan verbatim beserta permalink resmi Steam Community sebagai bukti audit.`,
  `Slide kedelapan menjelaskan mengapa deteksi toksisitas tidak cukup dengan pencocokan kamus kata tunggal. Mengacu pada Weld et al. (2021) pada dataset CONDA Dota 2, gamer kerap memakai sarkasme dan slang. Contoh nyata di korpus kami: pemain dengan 1.211 jam menulis bahwa Dota 2 sangat ramah pemula dan mencegah mental breakdown — secara leksikal terbaca positif, padahal sarkastik.
Oleh karena itu kami membandingkan tiga representasi fitur secara bertahap: TF-IDF N-gram (1,2) dengan 6.000 fitur sublinear untuk Naive Bayes, pengindeksan kosakata 7.975 kata dengan sequence padding panjang 120 untuk Bi-LSTM, serta tokenisasi subword WordPiece dengan [CLS] dan attention_mask panjang 128 untuk DistilBERT.`,
  `Slide sembilan membedah konfigurasi arsitektur keempat engine secara berdampingan. Karena dataset mengalami ketimpangan kelas — 87,35% Civil versus 12,65% Toxic — kami menerapkan balanced class weights [0.572, 3.957] pada CrossEntropyLoss sehingga kesalahan prediksi kelas Toxic diberi penalti hampir tujuh kali lebih besar, serta memilih checkpoint terbaik berdasarkan Validation Macro F1 pada 258 data validasi.
Kami membandingkan Multinomial Naive Bayes (alpha 0,3) sebagai baseline, Bi-LSTM dengan mekanisme Attention sesuai Zhou et al. (2016) untuk memberi bobot pada kata kunci penentu, Fine-Tuned DistilBERT sesuai Sanh et al. (2019) yang 40% lebih ringkas dan 60% lebih cepat dari BERT-base dengan retensi 97% kemampuan konteks, serta Soft-Voting Ensemble yang merata-ratakan probabilitas ketiganya di FastAPI.`,
  `Pada held-out test set sebanyak 429 ulasan (375 Civil dan 54 Toxic), hasil evaluasi kuantitatif menunjukkan perbedaan yang jelas pada metrik Macro F1.
Multinomial Naive Bayes terlihat memiliki akurasi 90,44% dan Macro Precision 0,9507, namun Macro Recall-nya hanya 0,6204 sehingga Macro F1 tertahan di 0,6681. Artinya banyak ulasan toksik lolos tanpa terdeteksi.
Bi-LSTM dengan Attention meningkatkan Macro F1 sebesar plus 0,1166 menjadi 0,7847 dengan latensi 0,509 milidetik. Fine-Tuned DistilBERT sesuai Sanh et al. (2019) meraih performa tertinggi: akurasi 94,41%, Macro Recall 0,8967, dan Macro F1 0,8786 — naik plus 0,2105 dari baseline.`,
  `Membedah Confusion Matrix pada 429 data uji menjelaskan mengapa DistilBERT jauh lebih unggul secara praktis.
Pada kelas aktual Toxic yang berjumlah 54 ulasan, Naive Bayes menghasilkan 41 False Negative — artinya 75,9% ulasan toksik lolos tanpa peringatan. Bi-LSTM dengan Attention berhasil menekan False Negative hampir separuh menjadi 21 kasus. DistilBERT menurunkannya lebih jauh lagi menjadi hanya 9 kasus, atau penurunan 78% dibanding Naive Bayes, dengan False Positive yang juga lebih rendah dari Bi-LSTM (15 berbanding 19).
Dari sisi trade-off produksi: Naive Bayes (0,184 MB, 0,001 ms) cocok untuk pre-filter ultra-ringan, Bi-LSTM (2,05 MB, 0,509 ms) menjadi titik tengah hemat memori, sementara DistilBERT (256,1 MB, 3,411 ms) tetap real-time di bawah empat milidetik saat dimuat ke RAM via lifespan cache.`,
  `Slide dua belas menjawab pertanyaan bagaimana seluruh pipeline data mining ini diwujudkan menjadi aplikasi web produksi.
Di sisi frontend, kami membangun dashboard editorial dengan Next.js 16, Turbopack, dan Tailwind CSS v4. Seluruh permintaan ke path /api/* diteruskan melalui rewrite di next.config.ts ke server FastAPI di port 8000.
Di sisi backend, FastAPI menggunakan @asynccontextmanager lifespan untuk memuat ketiga model — Naive Bayes, Bi-LSTM, dan DistilBERT — ke dalam in-memory cache sekali saat startup sehingga tidak ada cold-load saat pengguna mengetes ulasan.
Aplikasi web menyajikan empat modul utama: Ringkasan Telemetri, Eksplorator Bukti 2.143 Ulasan lengkap dengan unduh CSV dan Parquet, Arena Benchmark Model, serta fitur baru Live Review Simulator 4-engine termasuk Soft-Voting Ensemble.`,
  `Sebagai kesimpulan, penelitian ini menjawab tiga hal utama. Pertama, kami membuktikan secara empiris adanya blind spot pada rating tunggal Steam: 71,58% Recommended berdampingan dengan Beginner Barrier Index 94,7 dan toksisitas Veteran 16,25%. Kedua, Fine-Tuned DistilBERT dengan class weights [0.572, 3.957] terbukti paling tangguh dengan Macro F1 0,8786 dan penurunan False Negative 78%. Ketiga, selaras dengan Wijkstra et al. (2024), kami merumuskan mitigasi praktis bagi pemain baru seperti Bot Co-op dan Mute Chat 50 jam pertama.
Secara jujur kami juga mencatat keterbatasan lexicon bootstrapping terhadap sarkasme ekstrem. Sebagai langkah mitigasi akademik, kami telah menyediakan skrip gold_standard.py dan template 250 sampel blind test untuk anotasi manual dua penilai dengan uji reliabilitas Cohen's Kappa sebelum mengevaluasi ulang seluruh model dan ensemble.`,
  `Slide terakhir memuat daftar pustaka formal untuk kelima publikasi peer-reviewed yang menjadi landasan proyek SteamGuard Dota 2: Lin et al. (2019) untuk studi empiris ulasan Steam dan playtime, Weld et al. (2021) lewat dataset CONDA pada domain Dota 2, Wijkstra et al. (2024) di CHI PLAY mengenai intervensi toksisitas dan retensi pemula, Zhou et al. (2016) untuk arsitektur Bi-LSTM dengan Attention, serta Sanh et al. (2019) untuk DistilBERT.
Terima kasih atas perhatian Bapak dan Ibu penguji. Kami siap melanjutkan ke sesi tanya jawab dan demo langsung aplikasi web beserta Live Review Simulator.`,
];

export default [
  Cover,
  BackgroundLiterature,
  PipelineArchitecture,
  DataAcquisition,
  PreprocessingPipeline,
  WordCloudExploration,
  CommunityFindings,
  FeatureRepresentation,
  ModelArchitectures,
  QuantitativeEvaluation,
  ConfusionMatrixTradeoff,
  WebArchitecture,
  ConclusionGoldStandard,
  References,
] satisfies Page[];
