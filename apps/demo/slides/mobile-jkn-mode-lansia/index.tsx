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

const SLIDE_ID = 'mobile-jkn-mode-lansia';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap';
const FONT_LINK_ID = `osd-webfont-${SLIDE_ID}`;
if (typeof document !== 'undefined') {
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== FONT_HREF) link.href = FONT_HREF;
}

const STYLE_ID = `osd-styles-${SLIDE_ID}`;
const KEYFRAMES_CSS = `
@keyframes fw-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes fw-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes fw-rise { from { transform: scaleY(0) } to { transform: scaleY(1) } }
@keyframes fw-grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }
`;
if (typeof document !== 'undefined') {
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== KEYFRAMES_CSS) style.textContent = KEYFRAMES_CSS;
}

export const design: DesignSystem = {
  palette: { bg: '#FFFEFC', text: '#191919', accent: '#E8553B' },
  fonts: {
    display: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
  },
  typeScale: { hero: 150, body: 34 },
  radius: 24,
};

export const transition: SlideTransition = {
  duration: 240,
  exit: {
    duration: 240,
    easing: 'cubic-bezier(0.4, 0, 1, 1)',
    keyframes: [{ opacity: 1 }, { opacity: 1 }],
  },
  enter: {
    duration: 240,
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    keyframes: [
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

const C = {
  body: '#5F5E5B',
  muted: '#9B9A97',
  rule: 'rgba(25,25,25,0.12)',
  track: 'rgba(25,25,25,0.09)',
  neutral: '#E7E5E0',
  paper: '#FFFFFF',
  yellow: '#F8DA7E',
  blue: '#8DBDEB',
  pink: '#F6C3CF',
  green: '#A6D4B2',
  highlight: '#FCE38A',
  tintYellow: '#FBF3DB',
  tintBlue: '#E7F3F8',
  tintPink: '#FAF1F5',
  tintGreen: '#EDF3EC',
  ok: '#448361',
  warn: '#B07A12',
  note: '#3E7FCF',
  jknBlue: '#0A56B3',
  jknSurface: '#F2F6FC',
  jknWarm: '#FAF6EE',
  jknInk: '#0F172A',
} as const;

const QUOTE_FONT = '"Newsreader", "Iowan Old Style", Georgia, serif';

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
  boxSizing: 'border-box',
};

const Heading = ({ children, size = 86 }: { children: ReactNode; size?: number }) => (
  <h2
    style={{
      margin: 0,
      fontFamily: 'var(--osd-font-display)',
      fontSize: size,
      fontWeight: 780,
      lineHeight: 1.02,
      letterSpacing: size >= 100 ? '-0.04em' : '-0.03em',
      wordSpacing: '0.06em',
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
      fontSize: 26,
      fontWeight: 650,
      letterSpacing: '-0.01em',
      color: 'var(--osd-accent)',
    }}
  >
    {children}
  </div>
);

const Highlight = ({ children, color = C.highlight }: { children: ReactNode; color?: string }) => (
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
  tint = C.tintBlue,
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
      padding: '32px 38px',
      ...style,
    }}
  >
    {children}
  </div>
);

const Mark = ({ size = 24 }: { size?: number }) => (
  <svg
    aria-hidden="true"
    width={size * 0.8}
    height={size}
    viewBox="0 0 20 25"
    style={{ display: 'block' }}
  >
    <path
      d="M10 24C8.5 20 1.5 15 1.5 9.5a8.5 8.5 0 0 1 17 0C18.5 15 11.5 20 10 24Z"
      fill="#191919"
    />
    <circle cx="10" cy="9.5" r="3.4" fill="#FFFEFC" />
  </svg>
);

const Footer = ({
  brand = 'Mobile JKN · Mode Lansia',
  label = 'Progress Update IMK & SINTA 2',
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
        left: 120,
        right: 120,
        top: 1000,
        height: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: 'var(--osd-font-body)',
        fontSize: 21,
        color: C.muted,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Mark size={24} />
        <span style={{ color: 'var(--osd-text)', fontWeight: 720, letterSpacing: '-0.02em' }}>
          {brand}
        </span>
        <span style={{ marginLeft: 10 }}>{label}</span>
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
  wobble = 2.0,
  children,
}: {
  width: number;
  height: number;
  viewBox?: string;
  style?: CSSProperties;
  wobble?: number;
  children: ReactNode;
}) => {
  const id = `fw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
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
      animation: live ? `fw-draw ${dur}s cubic-bezier(0, 0, 0.2, 1) ${delay}s both` : undefined,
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
  fill = C.yellow,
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

const CoverStatBadge = ({
  value,
  title,
  detail,
  tint,
}: {
  value: string;
  title: string;
  detail: string;
  tint: string;
}) => (
  <TintCard tint={tint} style={{ padding: '22px 26px', flex: 1 }}>
    <div
      style={{
        fontSize: 48,
        fontWeight: 800,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        color: 'var(--osd-text)',
      }}
    >
      {value}
    </div>
    <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--osd-text)', marginTop: 10 }}>
      {title}
    </div>
    <div style={{ fontSize: 18, lineHeight: 1.35, color: C.body, marginTop: 6 }}>{detail}</div>
  </TintCard>
);

const JknMiniCard = ({
  title,
  sub,
  bg,
  dotColor,
}: {
  title: string;
  sub: string;
  bg: string;
  dotColor: string;
}) => (
  <div
    style={{
      background: bg,
      borderRadius: 18,
      padding: '18px 16px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: 122,
      boxSizing: 'border-box',
    }}
  >
    <div
      style={{
        width: 34,
        height: 34,
        borderRadius: 10,
        background: dotColor,
      }}
    />
    <div>
      <div style={{ fontSize: 19, fontWeight: 760, color: C.jknInk, lineHeight: 1.15 }}>
        {title}
      </div>
      <div style={{ fontSize: 14, color: C.body, marginTop: 4 }}>{sub}</div>
    </div>
  </div>
);

const CoverPhoneMockup = ({ live }: { live: boolean }) => (
  <div style={{ position: 'relative', width: 460, height: 760 }}>
    <Ink
      width={460}
      height={760}
      wobble={2.0}
      style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
    >
      <circle cx={240} cy={380} r={220} fill={C.tintBlue} stroke="none" />
      <Sparkle x={42} y={136} s={0.95} fill={C.yellow} />
      <Sparkle x={428} y={642} s={0.8} fill={C.green} />
      <Stroke
        d="M36 690C95 724 190 738 286 728"
        color="#E8553B"
        width={3.4}
        live={live}
        delay={0.5}
      />
    </Ink>

    <div
      style={{
        position: 'absolute',
        left: 56,
        top: 28,
        width: 356,
        height: 676,
        borderRadius: 42,
        background: C.jknSurface,
        border: '4px solid #191919',
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          background: C.jknBlue,
          color: '#FFFFFF',
          padding: '28px 24px 30px',
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 14,
            opacity: 0.9,
          }}
        >
          <span>09:41</span>
          <span
            style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '4px 10px',
              borderRadius: 99,
              fontWeight: 650,
            }}
          >
            Mode Lansia v3.0
          </span>
        </div>
        <div style={{ fontSize: 26, fontWeight: 780, marginTop: 14, letterSpacing: '-0.02em' }}>
          Selamat Pagi, Pak Budi
        </div>
        <div style={{ fontSize: 15, opacity: 0.9, marginTop: 4 }}>
          BPJS Aktif · Kontrol Berikutnya: Besok 08:30
        </div>
      </div>

      <div
        style={{
          padding: '22px 20px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
        }}
      >
        <JknMiniCard title="Kartu Digital" sub="KIS Mode Loket" bg="#DCEBFA" dotColor="#0A56B3" />
        <JknMiniCard title="Antrean Dokter" sub="2 Langkah Mudah" bg="#DFF2E4" dotColor="#2E7D4F" />
        <JknMiniCard
          title="Pengingat Obat"
          sub="Pagi · Siang · Malam"
          bg="#FCF0D2"
          dotColor="#C68416"
        />
        <JknMiniCard title="Telepon Keluarga" sub="Darurat & SOS" bg="#FBE2E8" dotColor="#D1435B" />
      </div>

      <div style={{ padding: '0 20px', marginTop: 4 }}>
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '14px 16px',
            border: '2px solid rgba(15,23,42,0.12)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 17, fontWeight: 740, color: C.jknInk }}>Suara Panduan</div>
            <div style={{ fontSize: 13, color: C.body }}>Bahasa Indonesia (id-ID)</div>
          </div>
          <div
            style={{
              width: 50,
              height: 28,
              borderRadius: 99,
              background: C.ok,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              padding: 4,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ width: 20, height: 20, borderRadius: 99, background: '#FFFFFF' }} />
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          padding: '14px 20px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: '1.5px solid rgba(15,23,42,0.1)',
          background: '#FFFFFF',
          fontSize: 14,
          fontWeight: 680,
          color: C.jknBlue,
        }}
      >
        <span>Beranda</span>
        <span style={{ color: C.muted }}>Menu Lainnya</span>
        <span style={{ color: C.muted }}>Mode Lansia</span>
      </div>
    </div>
  </div>
);

const Cover: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Progress Update · IMK & Persiapan Paper SINTA 2</Eyebrow>
      </div>

      <div style={abs(120, 162, 1140)}>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--osd-font-display)',
            fontSize: 102,
            fontWeight: 780,
            lineHeight: 1.02,
            letterSpacing: '-0.04em',
            wordSpacing: '0.06em',
            color: 'var(--osd-text)',
          }}
        >
          Redesign Mobile JKN
          <br />
          <Highlight>“Mode Lansia”</Highlight>
        </h1>
      </div>

      <p
        style={{
          ...abs(120, 412, 1060),
          margin: 0,
          fontSize: 32,
          lineHeight: 1.45,
          color: C.body,
        }}
      >
        Berbasis bukti empiris & aksesibilitas gerontechnology — dari prototipe konsep ke aplikasi
        fungsional dual-platform (Web + Android Native) dan validasi pengguna awal.
      </p>

      <div
        style={{
          ...abs(120, 612, 1120),
          display: 'flex',
          gap: 24,
        }}
      >
        <CoverStatBadge
          value="47"
          title="Paper Referensi"
          detail="32 studi Mobile JKN (2022–2026) + 15 ergonomi lansia, 24 PDF open-access"
          tint={C.tintBlue}
        />
        <CoverStatBadge
          value="2"
          title="Platform Fungsional"
          detail="Web komparasi side-by-side (React 19) + Android Native Flutter APK v1.0.0"
          tint={C.tintGreen}
        />
        <CoverStatBadge
          value="10"
          title="Narasumber"
          detail="Evaluasi kualitatif pengguna (42–65 th) + 7 masukan iterasi nyata"
          tint={C.tintYellow}
        />
      </div>

      <div style={abs(1330, 148)}>
        <CoverPhoneMockup live={live} />
      </div>

      <Footer />
    </div>
  );
};

const ProblemCard = ({
  num,
  title,
  desc,
  cite,
  tint,
}: {
  num: string;
  title: string;
  desc: string;
  cite: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{
      flex: 1,
      height: 294,
      padding: '30px 36px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 38,
            height: 38,
            borderRadius: 99,
            background: '#191919',
            color: '#FFFEFC',
            fontSize: 20,
            fontWeight: 760,
          }}
        >
          {num}
        </span>
        <div
          style={{
            fontSize: 31,
            fontWeight: 760,
            letterSpacing: '-0.025em',
            color: 'var(--osd-text)',
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>
      </div>
      <p
        style={{
          margin: '18px 0 0',
          fontSize: 25,
          lineHeight: 1.45,
          color: C.body,
        }}
      >
        {desc}
      </p>
    </div>
    <div
      style={{
        fontSize: 20,
        fontWeight: 600,
        color: C.muted,
        borderTop: `1.5px solid ${C.rule}`,
        paddingTop: 12,
      }}
    >
      {cite}
    </div>
  </TintCard>
);

const ProblemLandscape: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Landasan Riset · Literatur 2022–2026</Eyebrow>
      </div>
      <div style={abs(120, 152, 1280)}>
        <Heading size={74}>Masalah empiris Mobile JKN bagi lansia.</Heading>
      </div>

      <div style={{ ...abs(1476, 104, 324), textAlign: 'right' }}>
        <div style={{ fontSize: 20, fontWeight: 650, color: C.muted }}>
          Baseline Usability (SUS)
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            color: 'var(--osd-text)',
            marginTop: 4,
          }}
        >
          54–69
        </div>
      </div>
      <CircleDoodle x={1560} y={132} w={254} h={90} live={live} delay={0.35} />

      <div style={abs(120, 286, 1680)}>
        <Steps>
          <div style={{ display: 'flex', gap: 28 }}>
            <ProblemCard
              num="01"
              title="Feature Bloat & Beban Kognitif"
              desc="12–15+ ikon berdesakan di beranda membuat lansia bingung memilih menu inti saat butuh layanan cepat."
              cite="Hawini et al., 2022 · Handasari et al., 2024 · Liu et al., 2021"
              tint={C.tintBlue}
            />
            <ProblemCard
              num="02"
              title="Hambatan Visual & Motorik"
              desc="Font kecil, kontras rendah, dan target sentuh sempit memicu salah tekan akibat presbiopi, katarak, dan tremor."
              cite="Rosliani & Hakim, 2026 · Chen et al., 2013 · Yeh, 2025"
              tint={C.tintYellow}
            />
          </div>
          <Step>
            <div style={{ display: 'flex', gap: 28, marginTop: 28 }}>
              <ProblemCard
                num="03"
                title="Kegagalan Onboarding & Autentikasi"
                desc="Captcha, SMS OTP cepat kedaluwarsa, dan sandi rumit memaksa lansia bergantung penuh pada orang lain."
                cite="Fauzianto, 2025/2026 · Damanik et al., 2024 · Wolff et al., 2022"
                tint={C.tintPink}
              />
              <ProblemCard
                num="04"
                title="Alur Antrean & Jargon Medis"
                desc="Navigasi 4–6 layar, istilah FKTP/FKRTL, serta kalender 7 kolom sempit menurunkan skor SUS ke 54–69."
                cite="Parera & Darwis, 2023 · Jayanti & Putra, 2025 · Simanjuntak & Harun, 2026"
                tint={C.tintGreen}
              />
            </div>
          </Step>
        </Steps>
      </div>

      <Footer />
    </div>
  );
};

const DeltaRow = ({ aspect, before, after }: { aspect: string; before: string; after: string }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '210px 330px 1fr',
      gap: 24,
      alignItems: 'center',
      padding: '17px 0',
      borderBottom: `1.5px solid ${C.rule}`,
    }}
  >
    <div style={{ fontSize: 22, fontWeight: 740, color: 'var(--osd-text)' }}>{aspect}</div>
    <div style={{ fontSize: 21, color: C.muted, lineHeight: 1.35 }}>{before}</div>
    <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--osd-text)', lineHeight: 1.35 }}>
      {after}
    </div>
  </div>
);

const ArchNode = ({ title, sub, bg }: { title: string; sub: string; bg: string }) => (
  <div
    style={{
      background: bg,
      border: '2.5px solid #191919',
      borderRadius: 18,
      padding: '18px 22px',
    }}
  >
    <div style={{ fontSize: 22, fontWeight: 760, color: 'var(--osd-text)' }}>{title}</div>
    <div style={{ fontSize: 18, color: C.body, marginTop: 4 }}>{sub}</div>
  </div>
);

const ProgressDelta: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Progress Delta · Sebelum vs Sekarang</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={74}>Apa yang sudah diubah &amp; dibangun.</Heading>
      </div>

      <div style={abs(120, 274, 1180)}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '210px 330px 1fr',
            gap: 24,
            paddingBottom: 14,
            borderBottom: '2.5px solid #191919',
            fontSize: 20,
            fontWeight: 760,
            color: 'var(--osd-text)',
          }}
        >
          <span>Aspek</span>
          <span style={{ color: C.muted }}>Progress Sebelumnya</span>
          <span style={{ color: 'var(--osd-accent)' }}>Update Terbaru (Sekarang)</span>
        </div>
        <DeltaRow
          aspect="Platform"
          before="Prototipe Web awal"
          after="Monorepo Dual-Platform: Web Komparasi (React 19) + Android Native (Flutter APK)"
        />
        <DeltaRow
          aspect="Sistem Visual"
          before="Palet Warm Parchment statis"
          after="v3.0 Blue Wave + Pastel Surface (#0A56B3 / #F2F6FC) + 4 Preset Mode Lansia"
        />
        <DeltaRow
          aspect="Alur Layanan"
          before="Simulasi statis"
          after="End-to-End: Onboarding 4 langkah, Rujukan Berjenjang, Live Faskes Portal (SSE)"
        />
        <DeltaRow
          aspect="Aksesibilitas"
          before="Teks besar dasar"
          after="Single-Toggle Voice (id-ID TTS), Haptik Terkalibrasi, Alarm Obat, Undo 6 Detik"
        />
        <DeltaRow
          aspect="Performa"
          before="Aset belum dikompresi"
          after="WebP + Kompresi MP3 + Lazy Splitting (Web) & Strip Resource (Android)"
        />
        <DeltaRow
          aspect="Validasi"
          before="Belum ada uji pengguna"
          after="Wawancara 10 Narasumber (42–65 th) + Dokumentasi 7 Masukan Iterasi"
        />
      </div>

      <TintCard
        tint={C.tintBlue}
        style={{
          ...abs(1344, 274, 456, 632),
          padding: '30px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontSize: 24, fontWeight: 760, color: 'var(--osd-text)' }}>
            Arsitektur Monorepo
          </div>
          <div style={{ fontSize: 19, color: C.body, marginTop: 4 }}>
            Sinkronisasi antrean real-time
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <ArchNode
            title="Web Komparasi (web/)"
            sub="React 19 · Side-by-Side v4.18 vs v3.0"
            bg="#FFFFFF"
          />
          <ArchNode
            title="Android Native (mobile/)"
            sub="Flutter APK v1.0.0 · Alarm & Haptik"
            bg="#FFFFFF"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Ink width={120} height={54} wobble={1.6}>
            <Stroke
              d="M60 4V48M46 34L60 48L74 34"
              color="#E8553B"
              width={3.4}
              live={live}
              delay={0.35}
            />
          </Ink>
          <span style={{ fontSize: 20, fontWeight: 740, color: 'var(--osd-accent)' }}>
            Live SSE Sync
          </span>
        </div>

        <ArchNode
          title="Faskes Portal Server"
          sub="Antrean Poli · Status Rujukan · Panggilan"
          bg={C.tintYellow}
        />
      </TintCard>

      <Footer />
    </div>
  );
};

const TinyOldIcon = ({ label }: { label: string }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
    }}
  >
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        background: '#E2E8F0',
        border: '1px solid #CBD5E1',
      }}
    />
    <span style={{ fontSize: 11, color: '#64748B', textAlign: 'center', lineHeight: 1.1 }}>
      {label}
    </span>
  </div>
);

const HomeAntiBloat: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Perubahan #1 · Fisiologi Mata Lansia</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={72}>Beranda anti-feature bloat &amp; ramah mata.</Heading>
      </div>

      <div style={{ ...abs(120, 276, 780), display: 'flex', flexDirection: 'column', gap: 24 }}>
        <TintCard tint={C.tintBlue} style={{ padding: '28px 34px' }}>
          <div style={{ fontSize: 26, fontWeight: 760, color: 'var(--osd-text)' }}>
            Apa yang Diubah
          </div>
          <ul
            style={{
              margin: '16px 0 0',
              paddingLeft: 26,
              fontSize: 23,
              lineHeight: 1.5,
              color: C.body,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <li>
              Memangkas 12–15+ ikon beranda menjadi tepat{' '}
              <strong style={{ color: 'var(--osd-text)' }}>4 Kartu Inti</strong>; menu sekunder
              dipindahkan ke <em>Menu Lainnya</em> yang bisa dicari.
            </li>
            <li>
              Latar terang non-silau (<strong style={{ color: 'var(--osd-text)' }}>#F2F6FC</strong>{' '}
              &amp; Warm <strong style={{ color: 'var(--osd-text)' }}>#FAF6EE</strong>), kontras
              tinta <strong style={{ color: 'var(--osd-text)' }}>≥ 7:1 (WCAG 2.2 AAA)</strong>, dan{' '}
              <em>Atkinson Hyperlegible Next</em>.
            </li>
          </ul>
        </TintCard>

        <TintCard tint={C.tintYellow} style={{ padding: '28px 34px' }}>
          <div style={{ fontSize: 26, fontWeight: 760, color: 'var(--osd-text)' }}>
            Landasan Paper &amp; Dampak
          </div>
          <ul
            style={{
              margin: '16px 0 0',
              paddingLeft: 26,
              fontSize: 23,
              lineHeight: 1.5,
              color: C.body,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <li>
              <em>Feature bloat prevention</em> menurunkan beban kognitif &amp; mempercepat{' '}
              <em>visual scanning</em> (Gomez-Hernandez et al., 2023; Liu et al., 2021; Handasari et
              al., 2024).
            </li>
            <li>
              Menghindari <em>dark mode</em> pekat mencegah efek{' '}
              <Highlight>halation (pendar cahaya)</Highlight> pada penderita katarak &amp; presbiopi
              (Heliyon, 2020).
            </li>
          </ul>
        </TintCard>
      </div>

      <div
        style={{
          ...abs(940, 276, 860, 628),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ width: 356, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.muted, marginBottom: 12 }}>
            Mobile JKN v4.18.0 (Lama)
          </div>
          <div
            style={{
              width: 344,
              height: 576,
              borderRadius: 34,
              background: '#F8FAFC',
              border: '3px solid #9B9A97',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ background: '#1D4ED8', color: '#FFFFFF', padding: '16px 18px' }}>
              <div style={{ fontSize: 13, opacity: 0.85 }}>Mobile JKN v4.18.0</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
                15+ Menu Beranda Padat
              </div>
            </div>
            <div
              style={{
                padding: '16px 14px',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 12,
              }}
            >
              <TinyOldIcon label="Info JKN" />
              <TinyOldIcon label="Lokasi" />
              <TinyOldIcon label="Peserta" />
              <TinyOldIcon label="Antrean" />
              <TinyOldIcon label="Iuran" />
              <TinyOldIcon label="Kamar RS" />
              <TinyOldIcon label="Skrining" />
              <TinyOldIcon label="Pengaduan" />
              <TinyOldIcon label="Telemed" />
              <TinyOldIcon label="REHAB" />
              <TinyOldIcon label="Ubah Data" />
              <TinyOldIcon label="Autodebit" />
              <TinyOldIcon label="Riwayat" />
              <TinyOldIcon label="Bugar" />
              <TinyOldIcon label="Daftar" />
              <TinyOldIcon label="Lainnya" />
            </div>
            <div
              style={{
                margin: '6px 14px 0',
                padding: '10px 12px',
                borderRadius: 10,
                background: '#E2E8F0',
                fontSize: 12,
                color: '#475569',
              }}
            >
              Banner Promo &amp; Berita BPJS (teks kecil 11px)
            </div>
            <div
              style={{
                marginTop: 'auto',
                padding: '12px 14px',
                background: '#FEE2E2',
                color: '#991B1B',
                fontSize: 15,
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              Padat · Kontras rendah · Rawan salah tekan
            </div>
          </div>
        </div>

        <div style={{ width: 92, display: 'flex', justifyContent: 'center' }}>
          <Ink width={84} height={54} wobble={1.6}>
            <Stroke
              d="M6 27H76M56 12L76 27L56 42"
              color="#E8553B"
              width={4}
              live={live}
              delay={0.35}
            />
          </Ink>
        </div>

        <div style={{ width: 382, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 760, color: C.jknBlue, marginBottom: 12 }}>
            Mode Lansia v3.0 (Baru)
          </div>
          <div
            style={{
              width: 372,
              height: 576,
              borderRadius: 34,
              background: C.jknSurface,
              border: '3.5px solid #191919',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                background: C.jknBlue,
                color: '#FFFFFF',
                padding: '18px 20px 22px',
                borderBottomLeftRadius: 22,
                borderBottomRightRadius: 22,
              }}
            >
              <div style={{ fontSize: 14, opacity: 0.9 }}>Mode Lansia · WCAG AAA ≥ 7:1</div>
              <div style={{ fontSize: 22, fontWeight: 780, marginTop: 6 }}>4 Kartu Inti Besar</div>
            </div>
            <div
              style={{
                padding: '18px 16px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 14,
              }}
            >
              <JknMiniCard
                title="Kartu Digital"
                sub="KIS Portrait"
                bg="#DCEBFA"
                dotColor="#0A56B3"
              />
              <JknMiniCard title="Antrean Dokter" sub="2 Langkah" bg="#DFF2E4" dotColor="#2E7D4F" />
              <JknMiniCard
                title="Pengingat Obat"
                sub="Alarm + Undo"
                bg="#FCF0D2"
                dotColor="#C68416"
              />
              <JknMiniCard
                title="Telepon Keluarga"
                sub="Darurat SOS"
                bg="#FBE2E8"
                dotColor="#D1435B"
              />
            </div>
            <div
              style={{
                margin: '0 16px',
                padding: '12px 16px',
                borderRadius: 14,
                background: '#FFFFFF',
                border: '1.5px solid rgba(15,23,42,0.14)',
                fontSize: 16,
                fontWeight: 680,
                color: C.jknInk,
              }}
            >
              Menu Lainnya (bisa dicari) →
            </div>
            <div
              style={{
                marginTop: 'auto',
                padding: '12px 14px',
                background: '#DCFCE7',
                color: '#166534',
                fontSize: 15,
                fontWeight: 740,
                textAlign: 'center',
              }}
            >
              Lega · Anti-silau · Target sentuh luas
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

const PresetCard = ({
  num,
  title,
  spec,
  desc,
  tint,
  preview,
}: {
  num: string;
  title: string;
  spec: string;
  desc: string;
  tint: string;
  preview: ReactNode;
}) => (
  <TintCard
    tint={tint}
    style={{
      width: 399,
      height: 528,
      padding: '26px 28px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 760, color: C.muted }}>PRESET {num}</span>
        <span
          style={{
            fontSize: 16,
            fontWeight: 740,
            color: 'var(--osd-text)',
            background: '#FFFFFF',
            padding: '5px 12px',
            borderRadius: 99,
          }}
        >
          {spec}
        </span>
      </div>
      {preview}
      <div
        style={{
          fontSize: 29,
          fontWeight: 780,
          letterSpacing: '-0.025em',
          color: 'var(--osd-text)',
          marginTop: 22,
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
      <p style={{ margin: '10px 0 0', fontSize: 21, lineHeight: 1.45, color: C.body }}>{desc}</p>
    </div>
  </TintCard>
);

const AdaptivePresets: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Perubahan #2 · Personalisasi Sekali Ketuk</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={74}>4 preset adaptif “Mode Lansia &gt;”.</Heading>
      </div>

      <div style={{ ...abs(120, 276, 1680), display: 'flex', gap: 28 }}>
        <PresetCard
          num="01"
          title="Mata Buram"
          spec="19–22px+ & TTS"
          desc="Skala font jumbo di seluruh layar plus panduan suara otomatis (id-ID)."
          tint={C.tintBlue}
          preview={
            <div
              style={{
                height: 204,
                borderRadius: 18,
                background: '#FFFFFF',
                border: '2.5px solid #191919',
                padding: '18px 18px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 800, color: C.jknInk, lineHeight: 1.1 }}>
                Antrean Poli
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: C.body }}>No. A-014 · Siap</div>
              <div
                style={{
                  background: '#DCEBFA',
                  color: C.jknBlue,
                  padding: '8px 12px',
                  borderRadius: 10,
                  fontSize: 16,
                  fontWeight: 740,
                }}
              >
                Suara Panduan: Aktif
              </div>
            </div>
          }
        />

        <PresetCard
          num="02"
          title="Silau / Katarak"
          spec="#FAF6EE · No Anim"
          desc="Latar krem anti-silau meredam pendar cahaya; animasi dimatikan penuh."
          tint={C.tintYellow}
          preview={
            <div
              style={{
                height: 204,
                borderRadius: 18,
                background: C.jknWarm,
                border: '2.5px solid #191919',
                padding: '18px 18px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 760, color: '#78350F' }}>
                Warm Anti-Glare Surface
              </div>
              <div
                style={{
                  background: '#F3EAD8',
                  borderRadius: 12,
                  padding: '14px 14px',
                  fontSize: 19,
                  fontWeight: 700,
                  color: C.jknInk,
                }}
              >
                Kontras lembut, nol silau
              </div>
              <div style={{ fontSize: 16, fontWeight: 680, color: C.body }}>
                Reduced Motion: Aktif
              </div>
            </div>
          }
        />

        <PresetCard
          num="03"
          title="Susah Bedakan Warna"
          spec="Border & Label"
          desc="Border tegas kontras tinggi serta ikon dan label eksplisit—tidak bergantung warna."
          tint={C.tintPink}
          preview={
            <div
              style={{
                height: 204,
                borderRadius: 18,
                background: '#FFFFFF',
                border: '2.5px solid #191919',
                padding: '16px 16px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  border: '3px solid #0F172A',
                  borderRadius: 12,
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 18,
                  fontWeight: 780,
                }}
              >
                <span>[✓] Obat Pagi</span>
                <span>SUDAH</span>
              </div>
              <div
                style={{
                  border: '3px dashed #0F172A',
                  borderRadius: 12,
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 18,
                  fontWeight: 780,
                }}
              >
                <span>[ ] Obat Malam</span>
                <span>BELUM</span>
              </div>
            </div>
          }
        />

        <PresetCard
          num="04"
          title="Tangan Gemetar"
          spec="Target 66dp+"
          desc="Target sentuh diperbesar hingga 66dp+ (di atas 56px) dengan jarak tombol lebar."
          tint={C.tintGreen}
          preview={
            <div
              style={{
                position: 'relative',
                height: 204,
                borderRadius: 18,
                background: '#FFFFFF',
                border: '2.5px solid #191919',
                padding: '16px 16px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  height: 70,
                  borderRadius: 14,
                  background: C.jknBlue,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 780,
                }}
              >
                DAFTAR ANTREAN
              </div>
              <div
                style={{
                  height: 70,
                  borderRadius: 14,
                  background: '#EDF3EC',
                  border: '2.5px solid #191919',
                  color: C.jknInk,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 780,
                }}
              >
                LIHAT KARTU KIS
              </div>
            </div>
          }
        />
      </div>

      <CircleDoodle x={1652} y={290} w={146} h={48} live={live} delay={0.4} />

      <div
        style={{
          ...abs(120, 842, 1680),
          paddingTop: 22,
          borderTop: `1.5px solid ${C.rule}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 40,
        }}
      >
        <div style={{ fontSize: 22, color: C.body, lineHeight: 1.4 }}>
          <strong style={{ color: 'var(--osd-text)' }}>Landasan Empiris:</strong> Ukuran tombol
          &amp; jarak antar target secara signifikan menurunkan <em>error rate</em> pada lansia
          dengan tremor (Jin et al., 2007; Chen et al., 2013; Yeh, 2025).
        </div>
        <div style={{ fontSize: 21, fontWeight: 650, color: C.muted, whiteSpace: 'nowrap' }}>
          Rosliani &amp; Hakim, 2026
        </div>
      </div>

      <Footer />
    </div>
  );
};

const FlowStepCard = ({
  step,
  title,
  desc,
  cite,
  tint,
  screen,
}: {
  step: string;
  title: string;
  desc: string;
  cite: string;
  tint: string;
  screen: ReactNode;
}) => (
  <TintCard
    tint={tint}
    style={{
      width: 510,
      height: 562,
      padding: '26px 30px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div>
      <div style={{ fontSize: 18, fontWeight: 760, color: 'var(--osd-accent)' }}>{step}</div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 780,
          letterSpacing: '-0.025em',
          color: 'var(--osd-text)',
          marginTop: 6,
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 18 }}>{screen}</div>
      <p style={{ margin: '18px 0 0', fontSize: 21, lineHeight: 1.45, color: C.body }}>{desc}</p>
    </div>
    <div
      style={{
        fontSize: 18,
        fontWeight: 600,
        color: C.muted,
        borderTop: `1.5px solid ${C.rule}`,
        paddingTop: 12,
      }}
    >
      {cite}
    </div>
  </TintCard>
);

const CoreFlows: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Perubahan #3 · Alur Layanan End-to-End</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={70}>Memangkas hambatan masuk, antrean &amp; rujukan.</Heading>
      </div>

      <div
        style={{
          ...abs(120, 276, 1680),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <FlowStepCard
          step="ALUR 01"
          title="Onboarding 4 Langkah & Caregiver"
          desc="Pilihan dibantu Anak/Keluarga, Petugas Klinik, atau Mandiri + PIN 6 angka besar (bebas Captcha & SMS OTP rumit)."
          cite="Fauzianto, 2025/2026 · Wolff et al., 2022 · Quinn et al., 2019"
          tint={C.tintBlue}
          screen={
            <div
              style={{
                background: '#FFFFFF',
                border: '2.5px solid #191919',
                borderRadius: 18,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 760, color: C.jknInk }}>
                Siapa yang membantu mendaftar?
              </div>
              <div
                style={{
                  background: '#DCEBFA',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 16,
                  fontWeight: 740,
                  color: C.jknBlue,
                }}
              >
                ✓ Dibantu Anak / Keluarga (Via Anak)
              </div>
              <div
                style={{
                  background: '#F1F5F9',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 16,
                  fontWeight: 650,
                  color: C.body,
                }}
              >
                Petugas Klinik · atau Mandiri (PIN 6 Angka)
              </div>
            </div>
          }
        />

        <Ink width={58} height={40} wobble={1.6}>
          <Stroke
            d="M4 20H50M36 8L50 20L36 32"
            color="#E8553B"
            width={3.6}
            live={live}
            delay={0.3}
          />
        </Ink>

        <FlowStepCard
          step="ALUR 02"
          title="Antrean 2 Langkah + WideDatePicker"
          desc="Ganti jargon FKTP/FKRTL ke bahasa lugas, chip keluhan sekali ketuk, dan pilih tanggal 1 kolom lebar per minggu."
          cite="Yusri & Sulaeman, 2026 · Tandigau et al., 2026"
          tint={C.tintGreen}
          screen={
            <div
              style={{
                background: '#FFFFFF',
                border: '2.5px solid #191919',
                borderRadius: 18,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 760, color: C.jknInk }}>
                Pilih Hari Berobat (1 Kolom Lebar)
              </div>
              <div
                style={{
                  background: C.jknBlue,
                  color: '#FFFFFF',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 16,
                  fontWeight: 740,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>Besok · Selasa, 8 Des</span>
                <span>Tersedia</span>
              </div>
              <div
                style={{
                  background: '#F1F5F9',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 16,
                  fontWeight: 650,
                  color: C.body,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>Rabu, 9 Des</span>
                <span>Tersedia</span>
              </div>
            </div>
          }
        />

        <Ink width={58} height={40} wobble={1.6}>
          <Stroke
            d="M4 20H50M36 8L50 20L36 32"
            color="#E8553B"
            width={3.6}
            live={live}
            delay={0.5}
          />
        </Ink>

        <FlowStepCard
          step="ALUR 03"
          title="Rujukan & Live Faskes Sync (SSE)"
          desc="Status antrean dan rujukan berjenjang tersinkronisasi real-time dari Portal Faskes langsung ke HP lansia."
          cite="Pratama & Suhartanto, 2025 · Tamami et al., 2025"
          tint={C.tintYellow}
          screen={
            <div
              style={{
                background: '#FFFFFF',
                border: '2.5px solid #191919',
                borderRadius: 18,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 760, color: C.jknInk }}>
                  Tiket Antrean Live
                </span>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 740,
                    color: '#166534',
                    background: '#DCFCE7',
                    padding: '4px 10px',
                    borderRadius: 99,
                  }}
                >
                  SSE Aktif
                </span>
              </div>
              <div style={{ fontSize: 34, fontWeight: 800, color: C.jknBlue, lineHeight: 1 }}>
                No. A-014
              </div>
              <div style={{ fontSize: 15, color: C.body }}>
                Poli Penyakit Dalam · Rujukan RS Aktif
              </div>
            </div>
          }
        />
      </div>

      <div
        style={{
          ...abs(120, 872, 1680),
          fontSize: 23,
          color: C.body,
          lineHeight: 1.4,
        }}
      >
        <strong style={{ color: 'var(--osd-text)' }}>Dampak Utama:</strong> Memfasilitasi model{' '}
        <Highlight>Dyad Caregiver / Shared Access</Highlight> yang aman sekaligus memangkas alur
        antrean dari 4–6 layar menjadi 2 langkah lugas.
      </div>

      <Footer />
    </div>
  );
};

const SafetyFeatureCard = ({
  tag,
  title,
  desc,
  tint,
  visual,
}: {
  tag: string;
  title: string;
  desc: string;
  tint: string;
  visual: ReactNode;
}) => (
  <TintCard
    tint={tint}
    style={{
      width: 536,
      height: 536,
      padding: '28px 32px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div>
      <div style={{ fontSize: 18, fontWeight: 740, color: C.muted }}>{tag}</div>
      <div style={{ marginTop: 14 }}>{visual}</div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 780,
          letterSpacing: '-0.025em',
          color: 'var(--osd-text)',
          marginTop: 22,
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
      <p style={{ margin: '12px 0 0', fontSize: 22, lineHeight: 1.45, color: C.body }}>{desc}</p>
    </div>
  </TintCard>
);

const DailySafety: Page = () => (
  <div style={root}>
    <div style={abs(120, 108)}>
      <Eyebrow>Perubahan #4 · Error-Tolerant Design</Eyebrow>
    </div>
    <div style={abs(120, 152, 1680)}>
      <Heading size={74}>Fitur keseharian &amp; keamanan interaksi.</Heading>
    </div>

    <div style={{ ...abs(120, 276, 1680), display: 'flex', gap: 36 }}>
      <SafetyFeatureCard
        tag="KARTU DIGITAL"
        title="Kartu KIS Portrait + Mode Loket"
        desc="Terkunci vertikal (anti-rotasi paksa), barcode tajam untuk pemindai loket, dan bebas watermark yang menutupi teks."
        tint={C.tintBlue}
        visual={
          <div
            style={{
              height: 220,
              borderRadius: 18,
              background: '#FFFFFF',
              border: '2.5px solid #191919',
              padding: '18px 20px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 780, color: C.jknBlue }}>
                KARTU INDONESIA SEHAT
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 740,
                  background: '#DCEBFA',
                  color: C.jknBlue,
                  padding: '4px 10px',
                  borderRadius: 99,
                }}
              >
                Mode Loket
              </span>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: C.jknInk }}>BUDI SANTOSO</div>
              <div style={{ fontSize: 16, color: C.body, marginTop: 2 }}>
                No. Kartu: 0001 2849 1029 4
              </div>
            </div>
            <div
              style={{
                height: 44,
                borderRadius: 8,
                background:
                  'repeating-linear-gradient(90deg, #0F172A 0px, #0F172A 4px, #FFFFFF 4px, #FFFFFF 8px, #0F172A 8px, #0F172A 10px, #FFFFFF 10px, #FFFFFF 15px)',
              }}
            />
          </div>
        }
      />

      <SafetyFeatureCard
        tag="KEPATUHAN OBAT"
        title="Pengingat Obat + Alarm & Undo 6d"
        desc="Jadwal Pagi/Siang/Malam dengan alarm lokal Android dan tombol Batalkan (6 detik) bila jari tremor salah centang."
        tint={C.tintGreen}
        visual={
          <div
            style={{
              height: 220,
              borderRadius: 18,
              background: '#FFFFFF',
              border: '2.5px solid #191919',
              padding: '16px 18px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 780, color: C.jknInk }}>
                  Amlodipine 5mg · Pagi
                </div>
                <div style={{ fontSize: 15, color: C.body }}>07:00 WIB · Alarm Lokal Aktif</div>
              </div>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: C.ok,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                ✓
              </span>
            </div>

            <div
              style={{
                background: '#191919',
                color: '#FFFEFC',
                borderRadius: 14,
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 16, fontWeight: 600 }}>Ditandai sudah diminum</span>
              <span
                style={{
                  background: 'var(--osd-accent)',
                  color: '#FFFFFF',
                  padding: '6px 12px',
                  borderRadius: 8,
                  fontSize: 15,
                  fontWeight: 780,
                }}
              >
                BATALKAN (6d)
              </span>
            </div>
          </div>
        }
      />

      <SafetyFeatureCard
        tag="DARURAT & MULTI-SENSORI"
        title="SOS Pemaaf, Suara TTS & Haptik"
        desc="Kontak keluarga CRUD & SOS (165/119) selalu lewat dialog konfirmasi, ditambah TTS id-ID ramah presbikusis & getar halus."
        tint={C.tintPink}
        visual={
          <div
            style={{
              height: 220,
              borderRadius: 18,
              background: '#FFFFFF',
              border: '2.5px solid #191919',
              padding: '16px 18px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 780, color: C.jknInk }}>
              Yakin hubungi Darurat 119?
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div
                style={{
                  flex: 1,
                  padding: '12px 10px',
                  borderRadius: 12,
                  background: '#E8553B',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 760,
                  textAlign: 'center',
                }}
              >
                Ya, Telepon
              </div>
              <div
                style={{
                  flex: 1,
                  padding: '12px 10px',
                  borderRadius: 12,
                  background: '#F1F5F9',
                  color: C.jknInk,
                  fontSize: 16,
                  fontWeight: 740,
                  textAlign: 'center',
                }}
              >
                Batal
              </div>
            </div>
            <div style={{ fontSize: 15, fontWeight: 680, color: C.jknBlue }}>
              Single-Toggle Voice (id-ID) · Haptik Terkalibrasi
            </div>
          </div>
        }
      />
    </div>

    <div
      style={{
        ...abs(120, 844, 1680),
        paddingTop: 20,
        borderTop: `1.5px solid ${C.rule}`,
        display: 'flex',
        justifyContent: 'space-between',
        gap: 40,
        fontSize: 21,
        color: C.body,
        lineHeight: 1.4,
      }}
    >
      <div>
        <strong style={{ color: 'var(--osd-text)' }}>Kepatuhan Obat:</strong> Pengingat terstruktur
        terbukti menaikkan <em>medication adherence</em> (Selçuk et al., 2025; Wiecek et al., 2026).
      </div>
      <div>
        <strong style={{ color: 'var(--osd-text)' }}>Multi-Sensori:</strong> Audio + haptik menekan
        keraguan tekan tombol (ACER, 2025; Li et al., 2021; Hidayat et al., 2026).
      </div>
    </div>

    <Footer />
  </div>
);

const MetricBarRow = ({
  label,
  badge,
  sub,
  pct,
  color,
  live,
  delay,
}: {
  label: string;
  badge: string;
  sub: string;
  pct: number;
  color: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      padding: '26px 32px',
      borderRadius: 'var(--osd-radius)',
      background: '#FFFFFF',
      border: `1.5px solid ${C.rule}`,
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <div style={{ fontSize: 25, fontWeight: 760, color: 'var(--osd-text)' }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 740, color: 'var(--osd-accent)' }}>{badge}</div>
    </div>
    <div style={{ fontSize: 19, color: C.body, marginTop: 6 }}>{sub}</div>
    <div
      style={{
        height: 18,
        borderRadius: 99,
        background: C.track,
        marginTop: 18,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          borderRadius: 99,
          background: color,
          transformOrigin: 'left',
          animation: live ? `fw-grow 0.7s cubic-bezier(0, 0, 0.2, 1) ${delay}s both` : undefined,
        }}
      />
    </div>
  </div>
);

const PerformanceImpact: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Perubahan #5 · Dampak Rekayasa</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={74}>Aplikasi ringan untuk HP entry-level.</Heading>
      </div>

      <div style={{ ...abs(120, 280, 920), display: 'flex', flexDirection: 'column', gap: 24 }}>
        <TintCard tint={C.tintBlue} style={{ padding: '30px 36px' }}>
          <div style={{ fontSize: 18, fontWeight: 740, color: C.muted }}>PLATFORM WEB</div>
          <div style={{ fontSize: 30, fontWeight: 780, color: 'var(--osd-text)', marginTop: 6 }}>
            WebP, Kompresi MP3 &amp; Lazy Splitting
          </div>
          <p style={{ margin: '12px 0 0', fontSize: 23, lineHeight: 1.5, color: C.body }}>
            Konversi aset gambar ke <strong style={{ color: 'var(--osd-text)' }}>WebP</strong>,
            kompresi/pemangkasan file audio MP3, serta{' '}
            <strong style={{ color: 'var(--osd-text)' }}>lazy code splitting</strong>{' '}
            (Rolldown/Vite) agar muat halaman instan di koneksi terbatas.
          </p>
        </TintCard>

        <TintCard tint={C.tintGreen} style={{ padding: '30px 36px' }}>
          <div style={{ fontSize: 18, fontWeight: 740, color: C.muted }}>ANDROID NATIVE</div>
          <div style={{ fontSize: 30, fontWeight: 780, color: 'var(--osd-text)', marginTop: 6 }}>
            APK Ramping &amp; Strip Resource Tak Terpakai
          </div>
          <p style={{ margin: '12px 0 0', fontSize: 23, lineHeight: 1.5, color: C.body }}>
            Menghapus dependensi tak terpakai (<code>cupertino_icons</code>) serta{' '}
            <em>stripping</em> resource locale yang tidak dibutuhkan agar ukuran APK dan jejak RAM
            jauh lebih hemat.
          </p>
        </TintCard>

        <TintCard tint={C.tintYellow} style={{ padding: '24px 36px' }}>
          <div style={{ fontSize: 22, lineHeight: 1.48, color: C.body }}>
            <strong style={{ color: 'var(--osd-text)' }}>Mengapa Krusial?</strong> Mayoritas lansia
            menggunakan smartphone <Highlight>entry-level</Highlight> dengan RAM, penyimpanan, dan
            kuota terbatas (Qahar et al., 2024; JLISS, 2024).
          </div>
        </TintCard>
      </div>

      <div style={{ ...abs(1084, 280, 716), display: 'flex', flexDirection: 'column', gap: 24 }}>
        <MetricBarRow
          label="Efisiensi Aset Media"
          badge="WebP + MP3 Ringkas"
          sub="Gambar & audio panduan dipangkas tanpa menurunkan kejelasan suara"
          pct={88}
          color={C.blue}
          live={live}
          delay={0.2}
        />
        <MetricBarRow
          label="Kecepatan Muat (Fast Load)"
          badge="Lazy Splitting"
          sub="Hanya memuat layar aktif — ideal untuk HP spesifikasi menengah ke bawah"
          pct={92}
          color={C.green}
          live={live}
          delay={0.35}
        />
        <MetricBarRow
          label="Ketahanan Koneksi"
          badge="Offline-Ready Local"
          sub="Kartu KIS, kontak darurat, & jadwal obat tetap dapat diakses tanpa sinyal"
          pct={100}
          color={C.yellow}
          live={live}
          delay={0.5}
        />
      </div>

      <Footer />
    </div>
  );
};

const FindingCard = ({
  stat,
  title,
  desc,
  tint,
}: {
  stat: string;
  title: string;
  desc: string;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{
      padding: '24px 32px',
      display: 'flex',
      alignItems: 'center',
      gap: 28,
    }}
  >
    <div
      style={{
        minWidth: 146,
        fontSize: 58,
        fontWeight: 800,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        color: 'var(--osd-text)',
      }}
    >
      {stat}
    </div>
    <div>
      <div style={{ fontSize: 25, fontWeight: 760, color: 'var(--osd-text)' }}>{title}</div>
      <div style={{ fontSize: 20, lineHeight: 1.4, color: C.body, marginTop: 6 }}>{desc}</div>
    </div>
  </TintCard>
);

const QuoteBlock = ({
  quote,
  who,
  caption,
  bg,
}: {
  quote: string;
  who: string;
  caption: string;
  bg: string;
}) => (
  <TintCard
    tint={bg}
    style={{
      padding: '32px 38px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      flex: 1,
    }}
  >
    <div
      style={{
        fontFamily: QUOTE_FONT,
        fontStyle: 'italic',
        fontSize: 36,
        lineHeight: 1.28,
        color: 'var(--osd-text)',
      }}
    >
      “{quote}”
    </div>
    <div
      style={{
        marginTop: 22,
        paddingTop: 14,
        borderTop: `1.5px solid ${C.rule}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <span style={{ fontSize: 21, fontWeight: 760, color: 'var(--osd-text)' }}>{who}</span>
      <span style={{ fontSize: 19, color: C.muted }}>{caption}</span>
    </div>
  </TintCard>
);

const InterviewValidation: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Validasi Pengguna Awal · Wawancara 10 Narasumber</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={74}>Respons positif dari 10 narasumber.</Heading>
      </div>

      <div
        style={{
          ...abs(120, 250, 1680),
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          fontSize: 21,
          color: C.body,
        }}
      >
        <strong style={{ color: 'var(--osd-text)' }}>Profil Partisipan (42–65 th):</strong>
        <span
          style={{ background: C.tintBlue, padding: '6px 14px', borderRadius: 99, fontWeight: 650 }}
        >
          2 Lansia ≥ 60 th (61 &amp; 65 th)
        </span>
        <span
          style={{
            background: C.tintGreen,
            padding: '6px 14px',
            borderRadius: 99,
            fontWeight: 650,
          }}
        >
          6 Pra-Lansia (46–58 th)
        </span>
        <span
          style={{
            background: C.tintYellow,
            padding: '6px 14px',
            borderRadius: 99,
            fontWeight: 650,
          }}
        >
          2 Dewasa Madya (42–44 th)
        </span>
      </div>

      <div style={{ ...abs(120, 326, 824), display: 'flex', flexDirection: 'column', gap: 22 }}>
        <FindingCard
          stat="10/10"
          title="Tampilan & Keterbacaan Positif"
          desc="Tulisan besar, warna pembeda tiap bagian jelas, ikon membantu, dan tidak penuh sesak."
          tint={C.tintBlue}
        />
        <FindingCard
          stat="10/10"
          title="Kemudahan Menemukan Fitur"
          desc="Menu utama langsung terlihat di halaman awal, terutama fitur pendaftaran antrean."
          tint={C.tintGreen}
        />
        <FindingCard
          stat="8/10"
          title="Skor Kenyamanan & Nilai Tambah"
          desc="Pengingat minum obat & jadwal konsultasi diapresiasi khusus oleh responden mudah lupa (N8, 61 th)."
          tint={C.tintYellow}
        />
      </div>

      <div
        style={{
          ...abs(980, 326, 820, 566),
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <QuoteBlock
          quote="Tampilannya sudah bagus karena terlihat jelas dan tidak terlalu banyak elemen yang ditampilkan."
          who="N7 (YA, 65 tahun)"
          caption="Responden Tertua · Lansia"
          bg={C.tintPink}
        />
        <QuoteBlock
          quote="Ketika aplikasi dibuka, informasi mengenai antrean langsung ditampilkan sehingga memudahkan pengguna."
          who="N9 (HP, 42 tahun)"
          caption="Kemudahan Menemukan Fitur"
          bg="#F5F4F0"
        />
      </div>

      <CircleDoodle x={136} y={718} w={162} h={84} live={live} delay={0.4} />

      <Footer />
    </div>
  );
};

const FeedbackRow = ({ num, text, tag }: { num: string; text: ReactNode; tag: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 20,
      padding: '15px 0',
      borderBottom: `1.5px solid ${C.rule}`,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <span
        style={{
          minWidth: 34,
          height: 34,
          borderRadius: 99,
          background: C.tintBlue,
          color: C.jknBlue,
          fontSize: 17,
          fontWeight: 780,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {num}
      </span>
      <span style={{ fontSize: 22, color: 'var(--osd-text)', lineHeight: 1.35 }}>{text}</span>
    </div>
    <span
      style={{
        fontSize: 16,
        fontWeight: 680,
        color: C.muted,
        whiteSpace: 'nowrap',
      }}
    >
      {tag}
    </span>
  </div>
);

const CriticalFeedback: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Evaluasi Kritis · Iterasi v3.1</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={72}>Design trade-off &amp; 7 masukan narasumber.</Heading>
      </div>

      <TintCard
        tint={C.tintYellow}
        style={{
          ...abs(120, 276, 620, 622),
          padding: '34px 38px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontSize: 19, fontWeight: 760, color: C.warn }}>
            TEMUAN KRITIS UNTUK PEMBAHASAN PAPER
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 780,
              letterSpacing: '-0.03em',
              color: 'var(--osd-text)',
              marginTop: 10,
              lineHeight: 1.12,
            }}
          >
            Trade-Off Ukuran Target vs Kepadatan Info
          </div>
          <p style={{ margin: '20px 0 0', fontSize: 24, lineHeight: 1.5, color: C.body }}>
            <strong style={{ color: 'var(--osd-text)' }}>N1 (51 th) &amp; N3 (51 th)</strong>{' '}
            mencatat bahwa karena ukuran elemen diperbesar, tidak semua informasi bisa langsung
            tampil dalam satu layar.
          </p>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            border: '2.5px solid #191919',
            borderRadius: 18,
            padding: '22px 24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 19,
              fontWeight: 760,
              color: 'var(--osd-text)',
            }}
          >
            <span>Target Besar (66dp+)</span>
            <span style={{ color: 'var(--osd-accent)' }}>⇄</span>
            <span>Info Esensial 1 Layar</span>
          </div>
          <div style={{ fontSize: 19, lineHeight: 1.45, color: C.body, marginTop: 12 }}>
            <strong style={{ color: 'var(--osd-text)' }}>Implikasi Desain:</strong> Prioritaskan
            status paling mendesak <em>above the fold</em> dengan <em>progressive disclosure</em>{' '}
            yang konsisten.
          </div>
        </div>

        <Ink width={540} height={24} wobble={1.6}>
          <Stroke
            d="M4 14C140 6 310 20 532 10"
            color="#E8553B"
            width={3.4}
            live={live}
            delay={0.4}
          />
        </Ink>
      </TintCard>

      <div style={abs(784, 276, 1016)}>
        <div
          style={{
            paddingBottom: 14,
            borderBottom: '2.5px solid #191919',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <span style={{ fontSize: 25, fontWeight: 780, color: 'var(--osd-text)' }}>
            7 Masukan Konkret Narasumber (Backlog v3.1)
          </span>
          <span style={{ fontSize: 18, fontWeight: 650, color: C.muted }}>Sumber Wawancara</span>
        </div>

        <Steps>
          <div>
            <FeedbackRow
              num="1"
              text="Pilihan fasilitas kesehatan yang lebih fleksibel."
              tag="Faskes"
            />
            <FeedbackRow
              num="2"
              text={
                <>
                  Pengingat jadwal <strong>kontrol bulanan</strong> (FKRTL).
                </>
              }
              tag="Pengingat"
            />
            <FeedbackRow
              num="3"
              text={
                <>
                  Pengingat jadwal <strong>pengambilan obat</strong> bulanan/mingguan (FKTP).
                </>
              }
              tag="Pengingat"
            />
            <FeedbackRow
              num="4"
              text={
                <>
                  Pengingat <strong>pembayaran iuran mandiri</strong> + info penanggung agar tidak
                  nonaktif.
                </>
              }
              tag="Kepesertaan"
            />
          </div>
          <Step>
            <div>
              <FeedbackRow
                num="5"
                text={
                  <>
                    <strong>Riwayat antrean</strong> ala riwayat pemesanan Gojek langsung dari
                    beranda.
                  </>
                }
                tag="Beranda"
              />
              <FeedbackRow
                num="6"
                text={
                  <>
                    Informasi <strong>ketersediaan tempat tidur / kamar RS</strong> (disorot N4).
                  </>
                }
                tag="Layanan RS"
              />
              <FeedbackRow
                num="7"
                text={
                  <>
                    Informasi <strong>persyaratan rujukan</strong> untuk layanan tingkat lanjutan.
                  </>
                }
                tag="Rujukan"
              />
            </div>
          </Step>
        </Steps>
      </div>

      <Footer />
    </div>
  );
};

const StageCard = ({
  stage,
  title,
  metric,
  metricLabel,
  bullets,
  tint,
}: {
  stage: string;
  title: string;
  metric: string;
  metricLabel: string;
  bullets: ReactNode;
  tint: string;
}) => (
  <TintCard
    tint={tint}
    style={{
      width: 536,
      height: 520,
      padding: '30px 34px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div>
      <div style={{ fontSize: 18, fontWeight: 760, color: 'var(--osd-accent)' }}>{stage}</div>
      <div
        style={{
          fontSize: 32,
          fontWeight: 780,
          letterSpacing: '-0.025em',
          color: 'var(--osd-text)',
          marginTop: 8,
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 22 }}>{bullets}</div>
    </div>
    <div style={{ paddingTop: 18, borderTop: `1.5px solid ${C.rule}` }}>
      <div style={{ fontSize: 17, fontWeight: 650, color: C.muted }}>{metricLabel}</div>
      <div
        style={{
          fontSize: 44,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: 'var(--osd-text)',
          marginTop: 4,
        }}
      >
        {metric}
      </div>
    </div>
  </TintCard>
);

const NextSteps: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Next Steps · Roadmap Pengujian &amp; Publikasi</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={74}>Menuju uji kuantitatif &amp; paper SINTA 2.</Heading>
      </div>

      <div style={{ ...abs(120, 276, 1680), display: 'flex', gap: 36 }}>
        <StageCard
          stage="TAHAP 01 · PENGUJIAN"
          title="Penguatan Sampel Lansia"
          metric="+5–10 Lansia"
          metricLabel="Target Tambahan Partisipan"
          tint={C.tintBlue}
          bullets={
            <ul
              style={{
                margin: 0,
                paddingLeft: 24,
                fontSize: 22,
                lineHeight: 1.5,
                color: C.body,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <li>
                Fokus usia <strong style={{ color: 'var(--osd-text)' }}>≥ 60 tahun</strong> sesuai
                definisi WHO &amp; UU No. 13/1998.
              </li>
              <li>
                Uji langsung pada perangkat Android APK v1.0.0 dan komparasi Web{' '}
                <em>side-by-side</em>.
              </li>
            </ul>
          }
        />

        <StageCard
          stage="TAHAP 02 · VALIDASI"
          title="Uji Kuantitatif Berpasangan"
          metric="SUS ≥ 75–80"
          metricLabel="Target Kenaikan dari Baseline 54–69"
          tint={C.tintGreen}
          bullets={
            <ul
              style={{
                margin: 0,
                paddingLeft: 24,
                fontSize: 22,
                lineHeight: 1.5,
                color: C.body,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <li>
                <strong style={{ color: 'var(--osd-text)' }}>4 Skenario Tugas:</strong>{' '}
                <em>Task Success Rate</em>, <em>Time on Task</em>, dan <em>Error Count</em>.
              </li>
              <li>
                Validasi statistik <em>Before vs After</em> untuk mengukur lompatan usability ke
                kategori <em>Good–Excellent</em>.
              </li>
            </ul>
          }
        />

        <StageCard
          stage="TAHAP 03 · PUBLIKASI"
          title="Drafting & Submit SINTA 2"
          metric="47 Referensi"
          metricLabel="Target Jurnal Nasional Terakreditasi"
          tint={C.tintYellow}
          bullets={
            <ul
              style={{
                margin: 0,
                paddingLeft: 24,
                fontSize: 22,
                lineHeight: 1.5,
                color: C.body,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <li>
                Menargetkan <strong style={{ color: 'var(--osd-text)' }}>JTIIK (UB)</strong> atau{' '}
                <strong style={{ color: 'var(--osd-text)' }}>Jurnal RESTI (IAII)</strong>.
              </li>
              <li>
                Menggabungkan 47 referensi terkurasi, desain gerontechnology, serta analisis{' '}
                <em>trade-off</em> empiris.
              </li>
            </ul>
          }
        />
      </div>

      <CircleDoodle x={710} y={704} w={298} h={74} live={live} delay={0.4} />

      <div
        style={{
          ...abs(120, 842, 1680),
          paddingTop: 22,
          borderTop: `1.5px solid ${C.rule}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 22,
          fontWeight: 700,
          color: 'var(--osd-text)',
        }}
      >
        <span>1. Pengujian Kuantitatif &amp; Sampel ≥ 60 th</span>
        <span style={{ color: 'var(--osd-accent)' }}>→</span>
        <span>2. Analisis Statistik &amp; Iterasi v3.1</span>
        <span style={{ color: 'var(--osd-accent)' }}>→</span>
        <span>3. Drafting &amp; Submit Paper SINTA 2</span>
      </div>

      <Footer />
    </div>
  );
};

const RefRow = ({ idx, authors, venue }: { idx: string; authors: string; venue: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'baseline',
      gap: 18,
      padding: '16px 0',
      borderBottom: `1.5px solid ${C.rule}`,
    }}
  >
    <span
      style={{
        minWidth: 46,
        fontSize: 20,
        fontWeight: 780,
        color: 'var(--osd-accent)',
      }}
    >
      {idx}
    </span>
    <div style={{ fontSize: 21, lineHeight: 1.4, color: 'var(--osd-text)' }}>
      <span style={{ fontWeight: 620 }}>{authors}, </span>
      <em style={{ color: C.body }}>{venue}</em>
    </div>
  </div>
);

const ReferencesClosing: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 108)}>
        <Eyebrow>Referensi Pilihan · Dari 47 Paper Terverifikasi (Format IEEE)</Eyebrow>
      </div>
      <div style={abs(120, 152, 1680)}>
        <Heading size={74}>Referensi utama &amp; demo live.</Heading>
      </div>

      <div
        style={{
          ...abs(120, 272, 1680),
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 56,
        }}
      >
        <div>
          <RefRow
            idx="[1]"
            authors="A. H. Hawini, Restyandito, and D. Sebastian"
            venue="JUTEI, vol. 6, no. 2, 2022."
          />
          <RefRow
            idx="[2]"
            authors="S. P. Handasari, R. Wulandari, and Haikal"
            venue="Healthcare Informatics Research, vol. 30, no. 4, 2024."
          />
          <RefRow
            idx="[3]"
            authors="Rosliani and L. N. Hakim"
            venue="Journal of Exploratory Dynamic Problems, 2026."
          />
          <RefRow idx="[4]" authors="N. Liu et al." venue="JAMIA, 2021." />
        </div>

        <div>
          <RefRow
            idx="[5]"
            authors="M. Gomez-Hernandez et al."
            venue="JMIR mHealth and uHealth, 2023."
          />
          <RefRow idx="[6]" authors="J. L. Wolff et al." venue="JMIR Aging, vol. 5, no. 2, 2022." />
          <RefRow idx="[7]" authors="P. Yeh" venue="Perceptual and Motor Skills, 2025." />
          <RefRow
            idx="[8]"
            authors="A. Selçuk et al. (BMC Geriatrics, 2025); E. Wiecek et al."
            venue="Frontiers in Digital Health, 2026."
          />
        </div>
      </div>

      <TintCard
        tint={C.tintBlue}
        style={{
          ...abs(120, 696, 1680, 224),
          padding: '38px 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontSize: 20, fontWeight: 740, color: 'var(--osd-accent)' }}>
            SESI DEMO &amp; TANYA JAWAB
          </div>
          <div
            style={{
              fontSize: 52,
              fontWeight: 780,
              letterSpacing: '-0.035em',
              color: 'var(--osd-text)',
              marginTop: 8,
              lineHeight: 1.05,
            }}
          >
            Terima Kasih — Lanjut ke <Highlight>Demo Live</Highlight>
          </div>
          <div style={{ fontSize: 24, color: C.body, marginTop: 12 }}>
            Web Komparasi Side-by-Side (React 19) · Android Native APK v1.0.0 · Faskes Portal SSE
          </div>
        </div>

        <Ink width={120} height={120} wobble={1.8}>
          <circle cx={60} cy={60} r={48} fill={C.tintYellow} stroke="none" />
          <Sparkle x={60} y={60} s={1.4} fill={C.yellow} />
          <Stroke
            d="M16 96C42 112 82 112 106 94"
            color="#E8553B"
            width={3.6}
            live={live}
            delay={0.35}
          />
        </Ink>
      </TintCard>

      <Footer />
    </div>
  );
};

export const meta: SlideMeta = {
  title: 'Redesign Mobile JKN — Mode Lansia',
  createdAt: '2026-12-06T23:42:42.319Z',
  theme: 'fieldwork',
};

export const notes: (string | undefined)[] = [
  `Selamat pagi/siang Bapak/Ibu Dosen pengampu dan penguji. Hari ini kami memaparkan progress update redesign Mobile JKN "Mode Lansia".
Fokus utama pembaruan kali ini adalah lompatan dari prototipe konsep menuju aplikasi fungsional dual-platform (Web komparasi side-by-side dan Android Native Flutter APK v1.0.0), didukung 47 paper referensi terverifikasi serta validasi awal bersama 10 narasumber.`,
  `Setiap fitur yang kami ubah bukan berdasarkan selera pribadi, melainkan diturunkan dari 47 paper riset nasional (SINTA) dan internasional (JMIR, JAMIA, Applied Ergonomics, Springer).
Empat pilar masalah utama—feature bloat, hambatan visual/motorik, kegagalan onboarding, serta jargon FKTP/FKRTL—secara konsisten menekan skor usability Mobile JKN di kisaran SUS 54 sampai 69.`,
  `Tabel ini merangkum lompatan besar sejak progress sebelumnya. Kita tidak lagi sekadar prototipe Web statis, tetapi sudah menjadi monorepo dual-platform: Web komparasi React 19 dan Android Native Flutter APK v1.0.0 yang keduanya tersinkronisasi real-time ke Faskes Portal melalui Server-Sent Events (SSE).`,
  `Perubahan pertama menyasar beranda. Pada Mobile JKN v4.18.0 terdapat 12 sampai 15 lebih ikon yang berdesakan. Kami memangkasnya menjadi tepat 4 kartu inti yang paling sering dipakai lansia, sementara menu sekunder tetap bisa diakses di Menu Lainnya yang dilengkapi pencarian.
Kami juga sengaja memilih latar terang non-silau (#F2F6FC dan Warm #FAF6EE) dengan kontras >= 7:1 WCAG AAA, dan menghindari dark mode pekat agar tidak memicu efek halation pada penderita katarak dan presbiopi.`,
  `Karena kondisi fisik tiap lansia berbeda-beda, kami membangun 4 preset adaptif sekali ketuk di menu "Mode Lansia >": Mata Buram, Silau/Katarak, Susah Bedakan Warna, dan Tangan Gemetar dengan target sentuh 66dp+.
Pendekatan ini merujuk langsung pada temuan Jin et al., Chen et al., dan Yeh (2025) bahwa pembesaran target sentuh dan spasi tombol menekan tingkat salah tekan secara signifikan.`,
  `Pada perubahan ketiga, kami menyederhanakan tiga alur kritis. Pertama, onboarding 4 langkah yang mengakomodasi model Dyad Caregiver (dibantu anak/keluarga atau petugas klinik) dengan PIN 6 angka besar tanpa captcha dan OTP cepat hangus.
Kedua, antrean 2 langkah dengan bahasa lugas dan WideDatePicker 1 kolom lebar pengganti kalender 7 kolom sempit. Ketiga, rujukan berjenjang dan tiket antrean yang tersinkronisasi live dari Portal Faskes via SSE.`,
  `Perubahan keempat berfokus pada desain yang pemaaf terhadap kesalahan (error-tolerant design). Kartu KIS dikunci portrait agar tidak memaksa lansia memutar HP di loket.
Pengingat obat dilengkapi alarm lokal Android dan tombol Undo 6 detik untuk mengantisipasi salah centang akibat tremor. Terakhir, tombol SOS 165/119 selalu melewati dialog konfirmasi, didukung panduan suara id-ID dan umpan balik haptik.`,
  `Dari sisi rekayasa perangkat lunak, kami juga mengoptimalkan performa di kedua platform. Di Web kami menerapkan WebP, kompresi MP3, dan lazy splitting; di Android Flutter kami menghapus dependensi tak terpakai seperti cupertino_icons serta stripping locale.
Ini penting karena menurut Qahar et al. (2024), mayoritas lansia memakai HP entry-level dengan kapasitas RAM dan penyimpanan terbatas.`,
  `Kami telah melaksanakan wawancara validasi awal dengan 10 narasumber berusia 42 hingga 65 tahun—termasuk 2 lansia di atas 60 tahun.
Hasilnya, 10 dari 10 narasumber menilai tampilan jelas dan tidak sesak, serta mudah menemukan fitur utama khususnya antrean. Responden tertua kami (N7, 65 tahun) mengapresiasi kesederhanaan elemen, sementara N8 (61 tahun) memberi skor kenyamanan 8/10.`,
  `Wawancara juga menghasilkan temuan kritis yang sangat bernilai untuk bagian Discussion di paper kita: N1 dan N3 (51 th) mencatat adanya trade-off antara elemen yang diperbesar dengan jumlah informasi yang muat di satu layar.
Selain itu, ada 7 masukan konkret dari narasumber untuk iterasi v3.1, mulai dari pengingat kontrol bulanan, pengingat iuran mandiri agar kepesertaan tidak tiba-tiba nonaktif, riwayat antrean bergaya Gojek, hingga info ketersediaan kamar RS dan syarat rujukan.`,
  `Untuk tahap selanjutnya, ada tiga agenda utama. Pertama, memperkuat sampel lansia usia 60 tahun ke atas sebanyak 5 sampai 10 responden tambahan sesuai definisi WHO dan UU No. 13/1998.
Kedua, menjalankan uji kuantitatif berpasangan Before vs After dengan 4 skenario tugas dan kuesioner SUS untuk memvalidasi kenaikan dari baseline 54–69 menuju target minimal 75–80. Ketiga, menyusun dan men-submit paper ke jurnal SINTA 2 seperti JTIIK UB atau Jurnal RESTI IAII.`,
  `Berikut 8 referensi kunci pilihan dari total 47 paper terverifikasi yang menjadi fondasi seluruh keputusan desain kami.
Terima kasih atas perhatian Bapak/Ibu Dosen. Sekarang kami siap melanjutkan ke demo live Web komparasi side-by-side dan aplikasi Android APK v1.0.0.`,
];

export const durations: (number | undefined)[] = [45, 60, 55, 60, 55, 60, 55, 45, 60, 65, 55, 45];

export default [
  Cover,
  ProblemLandscape,
  ProgressDelta,
  HomeAntiBloat,
  AdaptivePresets,
  CoreFlows,
  DailySafety,
  PerformanceImpact,
  InterviewValidation,
  CriticalFeedback,
  NextSteps,
  ReferencesClosing,
] satisfies Page[];
