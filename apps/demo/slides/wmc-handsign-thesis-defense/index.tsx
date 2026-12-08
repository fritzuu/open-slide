import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import { useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import { type CSSProperties, type ReactNode, useId } from 'react';

import fig1 from './assets/fig1_arsitektur_vho.png';
import fig2 from './assets/fig2_perbandingan_handover.png';
import fig3 from './assets/fig3_dinamika_sirkuit_hetnet.png';
import fig4 from './assets/fig4_heatmap_sla_aplikasi.png';
import fig5 from './assets/fig5_android_live_trace.png';
import ss01Home from './assets/ss_01_home.png';
import ss02Sim from './assets/ss_02_simulation_map.png';
import ss03Realtime from './assets/ss_03_realtime_probe.png';
import ss04Apps from './assets/ss_04_app_selector.png';
import ss05Results from './assets/ss_05_results_export.png';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap';
const FONT_LINK_ID = 'osd-webfont-wmc-handsign';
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

const STYLE_ID = 'osd-styles-wmc-handsign';
const CSS = `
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
  if (style.textContent !== CSS) style.textContent = CSS;
}

export const design: DesignSystem = {
  palette: { bg: '#FFFEFC', text: '#191919', accent: '#E8553B' },
  fonts: {
    display: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
  },
  typeScale: { hero: 112, body: 30 },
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
  highlightPink: '#FADDE4',
  tintYellow: '#FBF3DB',
  tintBlue: '#E7F3F8',
  tintPink: '#FAF1F5',
  tintGreen: '#EDF3EC',
  ok: '#448361',
  warn: '#B07A12',
  note: '#3E7FCF',
} as const;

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

const Title = ({ children }: { children: ReactNode }) => (
  <h1
    style={{
      margin: 0,
      fontFamily: 'var(--osd-font-display)',
      fontSize: 'var(--osd-size-hero)',
      fontWeight: 780,
      lineHeight: 1.02,
      letterSpacing: '-0.04em',
      wordSpacing: '0.06em',
      color: 'var(--osd-text)',
    }}
  >
    {children}
  </h1>
);

const Heading = ({ children, size = 76 }: { children: ReactNode; size?: number }) => (
  <h2
    style={{
      margin: 0,
      fontFamily: 'var(--osd-font-display)',
      fontSize: size,
      fontWeight: 780,
      lineHeight: 1.04,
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
      fontSize: 25,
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

const Footer = ({ label }: { label: string }) => {
  const { current, total } = useSlidePageNumber();
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        top: 1004,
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
        <Mark size={22} />
        <span style={{ color: 'var(--osd-text)', fontWeight: 720, letterSpacing: '-0.02em' }}>
          WMC-Handsign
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

const PhoneFrame = ({
  src,
  alt,
  caption,
  width = 300,
  height = 610,
}: {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
    <div
      style={{
        width,
        height,
        borderRadius: 28,
        padding: 10,
        background: '#191919',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          borderRadius: 20,
          background: '#0D0D0F',
        }}
      />
    </div>
    <div style={{ fontSize: 22, color: C.muted, textAlign: 'center', maxWidth: width + 40 }}>
      {caption}
    </div>
  </div>
);

const MemberPill = ({ name, presenter }: { name: string; presenter: string }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      padding: '10px 0',
      borderBottom: `1.5px solid ${C.rule}`,
    }}
  >
    <span style={{ fontSize: 24, fontWeight: 620, color: 'var(--osd-text)' }}>{name}</span>
    <span style={{ fontSize: 21, color: C.muted }}>{presenter}</span>
  </div>
);

// ── Page 1: Cover (Pemateri 1) ────────────────────────────────────────────────
const Cover: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={{ ...abs(120, 92), display: 'flex', alignItems: 'center', gap: 14 }}>
        <Mark size={30} />
        <span style={{ fontSize: 26, fontWeight: 740, letterSpacing: '-0.02em' }}>
          WMC-Handsign
        </span>
        <span style={{ fontSize: 24, color: C.muted, marginLeft: 10 }}>
          Informatika · FATISDA Universitas Sebelas Maret
        </span>
      </div>

      <div style={abs(120, 196, 1040)}>
        <Eyebrow>Presentasi Tugas Akhir · Pemateri 1</Eyebrow>
        <div style={{ marginTop: 18 }}>
          <Title>
            Vertical Handover
            <br />
            Berbasis <Highlight>Fuzzy</Highlight>
            <br />
            &amp; AHP-TOPSIS.
          </Title>
        </div>
        <p
          style={{
            margin: '36px 0 0',
            fontSize: 30,
            lineHeight: 1.48,
            color: C.body,
            maxWidth: 940,
          }}
        >
          Sistem rekomendasi perpindahan jaringan otomatis (Wi-Fi, 4G LTE, dan 5G NR) untuk menjaga
          stabilitas koneksi, mencegah efek ping-pong, dan menghindari jaringan berkongesti.
        </p>
      </div>

      <Ink width={420} height={240} style={abs(1340, 148)} wobble={1.8}>
        <circle cx="240" cy="120" r="102" fill={C.tintYellow} stroke="none" />
        <circle cx="105" cy="150" r="56" fill={C.tintBlue} stroke="none" />
        <path d="M168 182 L192 78 L216 182" fill={C.paper} />
        <path d="M177 148 L207 148" />
        <path d="M184 116 L200 116" />
        <circle cx="192" cy="70" r="7" fill="#E8553B" />
        <Stroke d="M162 56 A38 38 0 0 1 222 56" live={live} delay={0.3} color="#E8553B" />
        <Stroke d="M144 40 A60 60 0 0 1 240 40" live={live} delay={0.5} color="#191919" />
        <rect x="278" y="94" width="66" height="106" rx="12" fill={C.paper} />
        <line x1="298" y1="184" x2="324" y2="184" />
        <Sparkle x={346} y={54} s={0.8} fill={C.yellow} />
        <Sparkle x={92} y={76} s={0.65} fill={C.green} />
      </Ink>

      <TintCard tint={C.tintBlue} style={abs(1210, 420, 590, 510)}>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.note, marginBottom: 14 }}>
          Tim Peneliti &amp; Pembimbing
        </div>
        <MemberPill name="Revan Alifian Zhafran" presenter="Pemateri 1" />
        <MemberPill name="Gibran Maulana" presenter="Pemateri 2" />
        <MemberPill name="Mufti Faris Murtadho" presenter="Pemateri 3" />
        <MemberPill name="Radit Alfa Bombing" presenter="Pemateri 4" />
        <MemberPill name="Zendinan Okbah Hasan" presenter="Pemateri 5" />
        <div
          style={{
            marginTop: 22,
            paddingTop: 14,
            fontSize: 22,
            color: C.body,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ color: C.muted }}>Dosen Pembimbing</span>
          <span style={{ fontWeight: 700, color: 'var(--osd-text)' }}>Taufiq Odhi Dwi Putra</span>
        </div>
      </TintCard>

      <div
        style={{
          ...abs(120, 868, 1040),
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px 40px',
          fontSize: 24,
          color: C.muted,
        }}
      >
        <span>176 Pengujian Otomatis · 100% Lulus</span>
        <span>30-Seed Monte Carlo + Uji Wilcoxon</span>
        <span>140 Sampel Perangkat Android 16</span>
      </div>

      <Footer label="Pemateri 1 · Pembukaan" />
    </div>
  );
};

const ProblemItem = ({
  num,
  title,
  desc,
  cite,
}: {
  num: string;
  title: string;
  desc: string;
  cite: string;
}) => (
  <div style={{ padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
      <span style={{ fontSize: 22, fontWeight: 760, color: 'var(--osd-accent)' }}>{num}</span>
      <span style={{ fontSize: 26, fontWeight: 720, color: 'var(--osd-text)', lineHeight: 1.2 }}>
        {title}
      </span>
    </div>
    <p style={{ margin: '8px 0 6px 40px', fontSize: 22, lineHeight: 1.42, color: C.body }}>
      {desc}
    </p>
    <div style={{ marginLeft: 40, fontSize: 19, color: C.muted }}>{cite}</div>
  </div>
);

// ── Page 2: Latar Belakang & Rumusan Masalah (Pemateri 1) ─────────────────────
const BackgroundProblem: Page = () => {
  return (
    <div style={root}>
      <div style={abs(120, 106)}>
        <Eyebrow>Pemateri 1 · Latar Belakang &amp; Rumusan Masalah</Eyebrow>
      </div>
      <div style={abs(120, 148, 1260)}>
        <Heading size={52}>
          Mengapa <Highlight color={C.highlightPink}>berbasis sinyal saja</Highlight> tidak cukup?
        </Heading>
      </div>
      <div
        style={{
          ...abs(1420, 158, 380),
          fontSize: 23,
          color: C.muted,
          textAlign: 'right',
          lineHeight: 1.4,
        }}
      >
        Jaringan heterogen 4G · 5G · Wi-Fi
        <br />
        memerlukan keputusan berbasis QoS.
      </div>

      <TintCard tint={C.tintPink} style={abs(120, 268, 816, 656)}>
        <div style={{ fontSize: 24, fontWeight: 740, color: 'var(--osd-accent)', marginBottom: 8 }}>
          A. Dua Kendala Utama Kebijakan RSS-Only
        </div>
        <ProblemItem
          num="01"
          title="Perpindahan Berulang (Efek Ping-Pong)"
          desc="Fluktuasi sinyal saat pengguna bergerak memicu perpindahan Wi-Fi ↔ seluler berulang, meningkatkan packet loss, interupsi layanan, dan konsumsi daya."
          cite="Yan et al. (2010); Shayea et al. (2020); Mbulwa et al. (2024)"
        />
        <ProblemItem
          num="02"
          title="Sinyal Kuat namun Kanal Padat (Kongesti)"
          desc="Wi-Fi dengan sinyal kuat (−40 dBm) tetap dipertahankan meski latensi melonjak tinggi dan melanggar batas SLA VoIP serta gim daring (ITU-T G.1010)."
          cite="ITU-T G.1010 (2001); ITU-T G.114 (2003); IEEE 802.11 (2020)"
        />
        <div style={{ marginTop: 20, fontSize: 23, color: C.body }}>
          Dampak: standar{' '}
          <strong style={{ color: 'var(--osd-text)' }}>3GPP A3 (RSS+Hyst+TTT)</strong> justru
          menahan perangkat di Wi-Fi berkongesti.
        </div>
      </TintCard>

      <TintCard tint={C.tintYellow} style={abs(984, 268, 816, 656)}>
        <div style={{ fontSize: 24, fontWeight: 740, color: C.warn, marginBottom: 8 }}>
          B. Dua Celah pada Penelitian Fuzzy-TOPSIS Sebelumnya
        </div>
        <ProblemItem
          num="03"
          title="Anomali Arah Keputusan (Non-Monotonisitas)"
          desc="Pada implementasi Fuzzy Mamdani mentah, peningkatan kualitas jaringan justru dapat menaikkan skor urgensi pindah (HF 0,699 → 0,700) secara keliru."
          cite="Audit Ndegwa et al. (2023); Van Broekhoven & De Baets (2006)"
        />
        <ProblemItem
          num="04"
          title="Belum Ada Deteksi Kongesti & Uji Perangkat Fisik"
          desc="Studi terdahulu berhenti pada simulasi — belum memiliki deteksi Wi-Fi padat, jeda anti ping-pong terpadu, serta validasi pada ponsel Android riil."
          cite="Alhabo & Zhang (2018); Goh et al. (2023); Tashan et al. (2024)"
        />
        <div style={{ marginTop: 20, fontSize: 23, color: C.body }}>
          Solusi WMC-Handsign:{' '}
          <strong style={{ color: 'var(--osd-text)' }}>
            Fuzzy Monotonik + Gerbang Kongesti + Stabilizer
          </strong>
          .
        </div>
      </TintCard>

      <Footer label="Pemateri 1 · Latar Belakang" />
    </div>
  );
};

const DeltaRow = ({
  pillar,
  tint,
  before,
  after,
}: {
  pillar: string;
  tint: string;
  before: string;
  after: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '280px 590px 80px 730px',
      alignItems: 'center',
      height: 146,
      borderBottom: `1.5px solid ${C.rule}`,
      boxSizing: 'border-box',
    }}
  >
    <div>
      <span
        style={{
          display: 'inline-block',
          background: tint,
          borderRadius: 14,
          padding: '10px 18px',
          fontSize: 24,
          fontWeight: 720,
          color: 'var(--osd-text)',
        }}
      >
        {pillar}
      </span>
    </div>
    <div style={{ fontSize: 24, lineHeight: 1.4, color: C.muted, paddingRight: 16 }}>{before}</div>
    <div style={{ fontSize: 30, fontWeight: 700, color: 'var(--osd-accent)', textAlign: 'center' }}>
      →
    </div>
    <div style={{ fontSize: 25, lineHeight: 1.4, color: 'var(--osd-text)', fontWeight: 560 }}>
      {after}
    </div>
  </div>
);

// ── Page 3: Ringkasan Pembaruan (Pemateri 1) ──────────────────────────────────
const WhatsNewDelta: Page = () => (
  <div style={root}>
    <div style={abs(120, 106)}>
      <Eyebrow>Pemateri 1 · Ringkasan Pembaruan (Before → After)</Eyebrow>
    </div>
    <div style={abs(120, 148, 1680)}>
      <Heading size={56}>
        Empat lompatan dari <Highlight>v1.0-alpha</Highlight> ke versi final.
      </Heading>
    </div>

    <div style={abs(120, 266, 1680)}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '280px 590px 80px 730px',
          paddingBottom: 14,
          borderBottom: '2px solid #191919',
          fontSize: 22,
          fontWeight: 700,
          color: C.muted,
        }}
      >
        <div>Pilar Pembaruan</div>
        <div>Versi Sebelumnya (v1.0-alpha)</div>
        <div />
        <div style={{ color: 'var(--osd-text)' }}>
          Versi Final (Paper JTIIK &amp; Build Android)
        </div>
      </div>

      <DeltaRow
        pillar="1. Antarmuka"
        tint={C.tintBlue}
        before="Tampilan awal dengan tombol debug, metrik mentah, dan belum mendukung ekspor data."
        after="Antarmuka 5 tab terstruktur, indikator kualitas QoE (%) yang intuitif, dan ekspor log CSV."
      />
      <DeltaRow
        pillar="2. Mesin VHO"
        tint={C.tintGreen}
        before="Fuzzy Mamdani mentah (rentan non-monoton), tanpa deteksi kongesti dan tanpa jeda cooldown."
        after="Kalibrasi Fuzzy monotonik, gerbang sadar-kongesti, cooldown 3 dtk, dan preservasi log utuh."
      />
      <DeltaRow
        pillar="3. Evaluasi"
        tint={C.tintYellow}
        before="Pengujian tunggal melawan RSS-Only tanpa analisis signifikansi statistik."
        after="Monte Carlo 30 seeds × 5 metode (150 uji berpasangan) + uji Wilcoxon + 176 pengujian otomatis."
      />
      <DeltaRow
        pillar="4. Validasi Riil"
        tint={C.tintPink}
        before="Sepenuhnya simulasi komputer; belum divalidasi pada sinyal radio perangkat fisik."
        after="+140 sampel telemetri Android 16 riil (Infinix X6855: Wi-Fi + 4G LTE Indosat + ping 1.1.1.1)."
      />
    </div>

    <Footer label="Pemateri 1 · Delta Pembaruan" />
  </div>
);

const UxBullet = ({ title, desc }: { title: string; desc: string }) => (
  <div style={{ padding: '14px 0', borderBottom: `1.5px solid ${C.rule}` }}>
    <div style={{ fontSize: 25, fontWeight: 720, color: 'var(--osd-text)' }}>{title}</div>
    <div style={{ fontSize: 21, lineHeight: 1.42, color: C.body, marginTop: 6 }}>{desc}</div>
  </div>
);

// ── Page 4: Pembaruan UI/UX Aplikasi Mobile (Pemateri 2) ──────────────────────
const UiUxRedesign: Page = () => (
  <div style={root}>
    <div style={abs(120, 100)}>
      <Eyebrow>Pemateri 2 · Pembaruan UI/UX Aplikasi Mobile (Flutter)</Eyebrow>
    </div>
    <div style={abs(120, 140, 1680)}>
      <Heading size={52}>
        Antarmuka <Highlight>siap pakai</Highlight> pada perangkat Android fisik.
      </Heading>
    </div>

    <TintCard tint={C.tintBlue} style={abs(120, 256, 700, 668)}>
      <div style={{ fontSize: 23, fontWeight: 720, color: C.note, marginBottom: 8 }}>
        Penyempurnaan untuk Pengguna &amp; Peneliti
      </div>
      <UxBullet
        title="Navigasi 5 Tab Terstruktur"
        desc="Beranda, Simulasi 2D, Sensor Realtime, Hasil, dan Pengaturan tersusun rapi tanpa tombol debug."
      />
      <UxBullet
        title="Metrik Informatif & Skor QoE"
        desc="Menampilkan jaringan aktif, skor QoE aplikasi (%), penghematan kuota Wi-Fi, dan ping-pong dicegah."
      />
      <UxBullet
        title="Preservasi Riwayat Keputusan"
        desc="Seluruh log evaluasi tersimpan utuh di tab Hasil tanpa saling menimpa untuk keperluan audit."
      />
      <div style={{ paddingTop: 14 }}>
        <div style={{ fontSize: 25, fontWeight: 720, color: 'var(--osd-text)' }}>
          Komparasi Langsung &amp; Ekspor CSV
        </div>
        <div style={{ fontSize: 21, lineHeight: 1.42, color: C.body, marginTop: 6 }}>
          Menyajikan perbandingan langsung Fuzzy-TOPSIS vs RSS-Only &amp; Single-TOPSIS siap ekspor
          ke CSV.
        </div>
      </div>
    </TintCard>

    <div
      style={{
        ...abs(876, 256, 924, 676),
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'flex-start',
      }}
    >
      <PhoneFrame
        src={ss01Home}
        alt="Screenshot Beranda WMC-Handsign dari Infinix X6855"
        caption="Tab Beranda — Command Center & status QoE"
        width={310}
        height={620}
      />
      <PhoneFrame
        src={ss05Results}
        alt="Screenshot Hasil dan Komparasi WMC-Handsign"
        caption="Tab Hasil — Ringkasan metrik & komparasi baseline"
        width={310}
        height={620}
      />
    </div>

    <Footer label="Pemateri 2 · UI/UX Mobile" />
  </div>
);

const ModePoint = ({ title, detail }: { title: string; detail: string }) => (
  <div style={{ padding: '14px 0', borderBottom: `1.5px solid ${C.rule}` }}>
    <div style={{ fontSize: 23, fontWeight: 720, color: 'var(--osd-text)' }}>{title}</div>
    <div style={{ fontSize: 21, lineHeight: 1.4, color: C.body, marginTop: 4 }}>{detail}</div>
  </div>
);

// ── Page 5: Simulasi 2D & Telemetri Realtime Android (Pemateri 2) ─────────────
const SimAndRealtime: Page = () => (
  <div style={root}>
    <div style={abs(120, 100)}>
      <Eyebrow>Pemateri 2 · Dua Mode Sumber Data</Eyebrow>
    </div>
    <div style={abs(120, 140, 1680)}>
      <Heading size={52}>
        Dua mode: <Highlight color={C.highlight}>Simulasi Peta 2D</Highlight> &amp; Sensor Riil.
      </Heading>
    </div>

    <TintCard
      tint={C.tintYellow}
      style={{
        ...abs(120, 256, 816, 668),
        display: 'flex',
        gap: 30,
        alignItems: 'center',
        padding: '28px 32px',
      }}
    >
      <PhoneFrame
        src={ss02Sim}
        alt="Simulasi 2D HetNet preset Wi-Fi Kongesti"
        caption="Tab Simulasi · Preset S4 Wi-Fi Kongesti"
        width={286}
        height={556}
      />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 22, fontWeight: 740, color: C.warn, marginBottom: 6 }}>
          Mode 1 · Simulasi Kampus 2D
        </div>
        <ModePoint
          title="Peta Sinyal & Hambatan Beton"
          detail="Area Wi-Fi Kafe (100 m), 5G/4G Macro, & Gedung Beton yang meredam sinyal 5G −24 dB."
        />
        <ModePoint
          title="5 Skenario Pengujian Cepat"
          detail="Wi-Fi Prima, Wi-Fi Kongesti (S4), 5G LoS, 4G Rintangan, & Sirkuit Mobilitas."
        />
        <div style={{ paddingTop: 14 }}>
          <div style={{ fontSize: 23, fontWeight: 720, color: 'var(--osd-text)' }}>
            Kontrol Kecepatan &amp; Lompat Waktu
          </div>
          <div style={{ fontSize: 21, lineHeight: 1.4, color: C.body, marginTop: 4 }}>
            Mendukung percepatan 1×–20× serta lompatan +10 dtk hingga +500 dtk untuk evaluasi cepat.
          </div>
        </div>
      </div>
    </TintCard>

    <TintCard
      tint={C.tintGreen}
      style={{
        ...abs(984, 256, 816, 668),
        display: 'flex',
        gap: 30,
        alignItems: 'center',
        padding: '28px 32px',
      }}
    >
      <PhoneFrame
        src={ss03Realtime}
        alt="Realtime Hardware Probe di Infinix X6855"
        caption="Tab Realtime · Live Sensor Android 16"
        width={286}
        height={556}
      />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 22, fontWeight: 740, color: C.ok, marginBottom: 6 }}>
          Mode 2 · Telemetri Sensor Android Riil
        </div>
        <ModePoint
          title="Pembacaan Radio & Latensi Langsung"
          detail="Mengukur langsung RSSI Wi-Fi (−62 dBm), ping RTT (82 ms), & kecepatan (45,5 Mbps)."
        />
        <ModePoint
          title="Kartu Rekomendasi Aplikasi"
          detail="Menampilkan skor QoE 98%, kesesuaian SLA 100%, & status streaming 4K tanpa buffering."
        />
        <div style={{ paddingTop: 14 }}>
          <div style={{ fontSize: 23, fontWeight: 720, color: 'var(--osd-text)' }}>
            Perbandingan Skor Kandidat
          </div>
          <div style={{ fontSize: 21, lineHeight: 1.4, color: C.body, marginTop: 4 }}>
            Wi-Fi (100%) vs 4G LTE (83%) — 1 ping-pong dicegah &amp; 3,7 MB kuota dihemat.
          </div>
        </div>
      </div>
    </TintCard>

    <Footer label="Pemateri 2 · Simulasi & Realtime Probe" />
  </div>
);

const ArchPill = ({
  tint,
  step,
  title,
  desc,
}: {
  tint: string;
  step: string;
  title: string;
  desc: string;
}) => (
  <TintCard tint={tint} style={{ padding: '18px 22px', height: 210 }}>
    <div style={{ fontSize: 18, fontWeight: 740, color: 'var(--osd-accent)' }}>{step}</div>
    <div style={{ fontSize: 22, fontWeight: 740, color: 'var(--osd-text)', marginTop: 4 }}>
      {title}
    </div>
    <div style={{ fontSize: 19, lineHeight: 1.38, color: C.body, marginTop: 6 }}>{desc}</div>
  </TintCard>
);

// ── Page 6: Arsitektur Sistem & Pembaruan Engine VHO (Pemateri 2) ─────────────
const ArchitectureEngine: Page = () => (
  <div style={root}>
    <div style={abs(120, 96)}>
      <Eyebrow>Pemateri 2 · Arsitektur Engine VHO (Gambar 1 Paper JTIIK)</Eyebrow>
    </div>
    <div style={abs(120, 136, 1680)}>
      <Heading size={52}>
        Alur keputusan: <Highlight>4 tahap inti</Highlight> sebelum berpindah.
      </Heading>
    </div>

    <div
      style={{
        ...abs(120, 224, 1680, 484),
        background: C.paper,
        borderRadius: 24,
        border: `1.5px solid ${C.rule}`,
        padding: 18,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <img
        src={fig1}
        alt="Gambar 1 Arsitektur Sistem Rekomendasi VHO WMC-Handsign"
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </div>

    <div
      style={{
        ...abs(120, 730, 1680, 210),
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 20,
      }}
    >
      <ArchPill
        tint={C.tintBlue}
        step="Tahap 1–2 · Evaluasi Kondisi"
        title="FIS Mamdani Monotonik"
        desc="Menilai kualitas & urgensi pindah (27+48 aturan). Kalibrasi grid 12³ mencegah false trigger."
      />
      <ArchPill
        tint={C.tintPink}
        step="Tahap 3 · Deteksi Kongesti"
        title="Gerbang Sadar-Kongesti"
        desc="Meski sinyal kuat, jika kanal padat (beban ≥75% / QoS <0,65) & kandidat unggul ΔC ≥0,20, evaluasi dibuka."
      />
      <ArchPill
        tint={C.tintYellow}
        step="Tahap 4 · Pemeringkatan"
        title="Peringkat AHP-TOPSIS"
        desc="Memeringkat Wi-Fi, 4G, & 5G sesuai bobot prioritas aplikasi (4 kelas 3GPP, CR < 0,1)."
      />
      <ArchPill
        tint={C.tintGreen}
        step="Tahap 5 · Stabilisasi"
        title="Stabilizer Anti Ping-Pong"
        desc="Wajib unggul ΔC ≥0,05, konsisten ≥3 dtk, & jeda cooldown 3 dtk (fast-track saat sinyal kritis ≤0,15)."
      />
    </div>

    <Footer label="Pemateri 2 · Arsitektur Engine VHO" />
  </div>
);

const VerifyMetric = ({ value, label }: { value: string; label: string }) => (
  <div style={{ padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>
    <div
      style={{ fontSize: 34, fontWeight: 780, letterSpacing: '-0.03em', color: 'var(--osd-text)' }}
    >
      {value}
    </div>
    <div style={{ fontSize: 20, color: C.body, marginTop: 4 }}>{label}</div>
  </div>
);

// ── Page 7: Piramida Pengujian 3 Tingkat (Pemateri 3) ─────────────────────────
const TestingPyramid: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 100)}>
        <Eyebrow>Pemateri 3 · Metodologi Validasi &amp; Kualitas Perangkat Lunak</Eyebrow>
      </div>
      <div style={abs(120, 140, 1680)}>
        <Heading size={52}>
          Validasi 3 tingkat: <Highlight>176 / 176 tes</Highlight> lulus 100%.
        </Heading>
      </div>

      <TintCard tint={C.tintPink} style={{ ...abs(120, 256, 780, 214), padding: '20px 30px' }}>
        <div style={{ fontSize: 19, fontWeight: 740, color: 'var(--osd-accent)' }}>
          TIER 3 · VALIDASI PERANGKAT ANDROID FISIK
        </div>
        <div style={{ fontSize: 25, fontWeight: 740, marginTop: 6 }}>
          140 Sampel Telemetri Riil (Infinix X6855, Android 16)
        </div>
        <div style={{ fontSize: 20, lineHeight: 1.4, color: C.body, marginTop: 8 }}>
          Pengukuran langsung Wi-Fi 802.11n, 4G LTE Indosat, &amp; ping 1.1.1.1 pada kondisi statis
          60 detik dan transisi vertikal 80 detik.
        </div>
      </TintCard>

      <TintCard tint={C.tintYellow} style={{ ...abs(120, 490, 900, 214), padding: '20px 30px' }}>
        <div style={{ fontSize: 19, fontWeight: 740, color: C.warn }}>
          TIER 2 · SUITE FLUTTER &amp; BENCHMARK MONTE CARLO
        </div>
        <div style={{ fontSize: 25, fontWeight: 740, marginTop: 6 }}>
          114 Pengujian Flutter + Simulasi Monte Carlo 30 Seeds
        </div>
        <div style={{ fontSize: 20, lineHeight: 1.4, color: C.body, marginTop: 8 }}>
          Uji regresi kongesti, cooldown, preservasi log, &amp; responsif 320 px; dilengkapi 150
          paired runs per metode (18.000 detik evaluasi).
        </div>
      </TintCard>

      <TintCard tint={C.tintGreen} style={{ ...abs(120, 724, 1020, 206), padding: '20px 30px' }}>
        <div style={{ fontSize: 19, fontWeight: 740, color: C.ok }}>
          TIER 1 · VERIFIKASI MATEMATIS &amp; PARITAS PYTHON–DART
        </div>
        <div style={{ fontSize: 25, fontWeight: 740, marginTop: 6 }}>
          62 Unit Test Python + Audit 9.261 Titik Monotonisitas
        </div>
        <div style={{ fontSize: 20, lineHeight: 1.4, color: C.body, marginTop: 8 }}>
          Memastikan nol pelanggaran monotonisitas pada seluruh permukaan Fuzzy serta konsistensi
          numerik Python dan Dart di bawah 0,001.
        </div>
      </TintCard>

      <TintCard tint={C.tintBlue} style={{ ...abs(1184, 256, 616, 664), padding: '30px 38px' }}>
        <div style={{ fontSize: 21, fontWeight: 720, color: C.note }}>Ringkasan Validasi</div>
        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            letterSpacing: '-0.05em',
            lineHeight: 1.0,
            marginTop: 14,
            color: 'var(--osd-text)',
          }}
        >
          176/176
        </div>
        <div style={{ fontSize: 22, fontWeight: 650, color: C.ok, marginTop: 8, marginBottom: 14 }}>
          100% Pengujian Otomatis Lulus (62 Python + 114 Dart)
        </div>
        <VerifyMetric value="0 anomali" label="pada sapuan 9.261 titik uji monotonisitas Fuzzy" />
        <VerifyMetric
          value="< 0,001"
          label="deviasi numerik antara simulator Python & aplikasi Dart"
        />
        <div style={{ paddingTop: 12 }}>
          <div style={{ fontSize: 34, fontWeight: 780, letterSpacing: '-0.03em' }}>O(1) / tick</div>
          <div style={{ fontSize: 20, color: C.body, marginTop: 4 }}>
            ringan dijalankan real-time tanpa fase training RL
          </div>
        </div>
      </TintCard>

      <CircleDoodle x={1204} y={310} w={370} h={108} live={live} delay={0.35} />

      <Footer label="Pemateri 3 · Piramida Pengujian" />
    </div>
  );
};

const BenchRow = ({
  method,
  ho,
  pp,
  qoe,
  highlight = false,
}: {
  method: string;
  ho: string;
  pp: string;
  qoe: string;
  highlight?: boolean;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '260px 130px 130px 150px',
      alignItems: 'center',
      height: 66,
      padding: '0 14px',
      borderBottom: `1.5px solid ${C.rule}`,
      background: highlight ? C.tintGreen : 'transparent',
      borderRadius: highlight ? 14 : 0,
      fontSize: 22,
      fontWeight: highlight ? 740 : 500,
      color: highlight ? 'var(--osd-text)' : C.body,
    }}
  >
    <div style={{ color: 'var(--osd-text)', fontWeight: highlight ? 760 : 620 }}>{method}</div>
    <div style={{ textAlign: 'right' }}>{ho}</div>
    <div style={{ textAlign: 'right' }}>{pp}</div>
    <div style={{ textAlign: 'right', color: highlight ? C.ok : 'var(--osd-text)' }}>{qoe}</div>
  </div>
);

// ── Page 8: Benchmark Monte Carlo 30 Seeds × 5 Metode (Pemateri 3) ────────────
const MonteCarloBenchmark: Page = () => (
  <div style={root}>
    <div style={abs(120, 94)}>
      <Eyebrow>
        Pemateri 3 · Benchmark Monte Carlo (30 Seeds × 5 Skenario = 150 Paired Runs)
      </Eyebrow>
    </div>
    <div style={abs(120, 132, 1680)}>
      <Heading size={52}>
        Handover turun <Highlight>98,38%</Highlight>, ping-pong 0,00%, QoE 95,98%.
      </Heading>
    </div>

    <div
      style={{
        ...abs(120, 224, 940, 706),
        background: C.paper,
        borderRadius: 24,
        border: `1.5px solid ${C.rule}`,
        padding: 18,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <img
        src={fig2}
        alt="Gambar 2 Perbandingan Lima Metode VHO pada 30 Seeds"
        style={{ width: '100%', height: 632, objectFit: 'contain' }}
      />
      <div style={{ fontSize: 19, color: C.muted, textAlign: 'center', marginTop: 6 }}>
        Gambar 2 Paper JTIIK · Mean ± Std (30 independent seeds × 120 dtk per skenario)
      </div>
    </div>

    <div
      style={{
        ...abs(1090, 224, 710, 142),
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 18,
      }}
    >
      <TintCard tint={C.tintGreen} style={{ padding: '20px 26px' }}>
        <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.04em', color: C.ok }}>
          −98,38% HO
        </div>
        <div style={{ fontSize: 20, color: C.body, marginTop: 4 }}>
          vs RSS-Only (p = 1,93 × 10⁻²¹)
        </div>
      </TintCard>
      <TintCard tint={C.tintBlue} style={{ padding: '20px 26px' }}>
        <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.04em', color: C.note }}>
          −80,39% HO
        </div>
        <div style={{ fontSize: 20, color: C.body, marginTop: 4 }}>
          vs 3GPP A3 (p = 3,13 × 10⁻¹⁶)
        </div>
      </TintCard>
    </div>

    <div style={abs(1090, 390, 710)}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '260px 130px 130px 150px',
          padding: '0 14px 12px',
          borderBottom: '2px solid #191919',
          fontSize: 20,
          fontWeight: 720,
          color: C.muted,
        }}
      >
        <div>Metode (Tabel 3)</div>
        <div style={{ textAlign: 'right' }}>Avg HO</div>
        <div style={{ textAlign: 'right' }}>Ping-Pong</div>
        <div style={{ textAlign: 'right' }}>QoE (%)</div>
      </div>
      <BenchRow method="RSS-Only" ho="12,35" pp="8,97" qoe="92,24%" />
      <BenchRow method="RSS+Hyst+TTT (A3)" ho="1,02" pp="0,00" qoe="91,70%" />
      <BenchRow method="Single-TOPSIS" ho="2,77" pp="1,32" qoe="96,77%" />
      <BenchRow method="Fuzzy-TOPSIS Raw" ho="0,27" pp="0,00" qoe="96,19%" />
      <BenchRow method="Smart VHO (Usulan)" ho="0,20" pp="0,00" qoe="95,98%" highlight />
    </div>

    <TintCard tint={C.tintYellow} style={{ ...abs(1090, 804, 710, 126), padding: '18px 26px' }}>
      <div style={{ fontSize: 21, lineHeight: 1.44, color: C.body }}>
        <strong style={{ color: 'var(--osd-text)' }}>Hasil Uji Wilcoxon:</strong> Single-TOPSIS
        memicu 13,85× lebih banyak handover &amp; 1,32 ping-pong. Stabilizer memangkas HO tambahan
        0,27 → 0,20 (p = 1,57 × 10⁻³) dengan throughput 242,99 Mbps.
      </div>
    </TintCard>

    <Footer label="Pemateri 3 · Benchmark Monte Carlo" />
  </div>
);

const S4Card = ({
  tint,
  tag,
  tagColor,
  headline,
  stats,
}: {
  tint: string;
  tag: string;
  tagColor: string;
  headline: string;
  stats: string;
}) => (
  <TintCard tint={tint} style={{ padding: '24px 30px', height: 220 }}>
    <div style={{ fontSize: 20, fontWeight: 740, color: tagColor }}>{tag}</div>
    <div style={{ fontSize: 32, fontWeight: 780, letterSpacing: '-0.03em', marginTop: 6 }}>
      {headline}
    </div>
    <div style={{ fontSize: 22, lineHeight: 1.44, color: C.body, marginTop: 10 }}>{stats}</div>
  </TintCard>
);

// ── Page 9: Studi Kasus S4 Wi-Fi Kongesti 92% (Pemateri 3) ────────────────────
const Scenario4Congestion: Page = () => {
  return (
    <div style={root}>
      <div style={abs(120, 94)}>
        <Eyebrow>
          Pemateri 3 · Studi Kasus Kritis — Skenario 4 (Wi-Fi Kongesti 92%, Sinyal Kuat −41 dBm)
        </Eyebrow>
      </div>
      <div style={abs(120, 132, 1680)}>
        <Heading size={52}>
          Pada Wi-Fi padat, <Highlight>Smart VHO</Highlight> pulihkan QoE ke 97,37%.
        </Heading>
      </div>

      <div
        style={{
          ...abs(120, 224, 1020, 706),
          background: C.paper,
          borderRadius: 24,
          border: `1.5px solid ${C.rule}`,
          padding: 18,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <img
          src={fig3}
          alt="Gambar 3 Dinamika Temporal Skenario 4 Wi-Fi Kongesti 92%"
          style={{ width: '100%', height: 632, objectFit: 'contain' }}
        />
        <div style={{ fontSize: 19, color: C.muted, textAlign: 'center', marginTop: 6 }}>
          Gambar 3 Paper JTIIK · Pemulihan QoE &amp; pilihan jaringan aktif pada Wi-Fi kongesti 92%
        </div>
      </div>

      <div
        style={{
          ...abs(1170, 224, 630, 706),
          display: 'flex',
          flexDirection: 'column',
          gap: 23,
        }}
      >
        <S4Card
          tint={C.tintPink}
          tag="RSS-ONLY · OSILASI PING-PONG TINGGI"
          tagColor="var(--osd-accent)"
          headline="QoE 81,38% · 15,47× Handover"
          stats="Memicu 11,97 ping-pong per sesi; throughput turun ke 22,19 Mbps dan delay naik ke 54,17 ms."
        />
        <S4Card
          tint={C.tintYellow}
          tag="3GPP A3 (RSS+HYST+TTT) · TERKUNCI DI WI-FI"
          tagColor={C.warn}
          headline="QoE 77,45% (Terendah)"
          stats="Sinyal Wi-Fi kuat (−41 dBm) menahan perpindahan: throughput 19,09 Mbps dan delay 62,94 ms."
        />
        <S4Card
          tint={C.tintGreen}
          tag="SMART VHO (USULAN) · PINDAH BERSIH"
          tagColor={C.ok}
          headline="QoE 97,37% · Tepat 1× Handover"
          stats="+19,92 poin vs 3GPP A3; berpindah ke jaringan optimal (235,67 Mbps / 12,3×, delay 12,13 ms)."
        />
      </div>

      <Footer label="Pemateri 3 · Penyelamatan S4 Kongesti" />
    </div>
  );
};

const AppBadge = ({
  tint,
  app,
  metric,
  note,
}: {
  tint: string;
  app: string;
  metric: string;
  note: string;
}) => (
  <TintCard tint={tint} style={{ padding: '14px 18px', height: 164 }}>
    <div style={{ fontSize: 18, fontWeight: 720, color: C.muted }}>{app}</div>
    <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 4 }}>
      {metric}
    </div>
    <div style={{ fontSize: 17, lineHeight: 1.36, color: C.body, marginTop: 6 }}>{note}</div>
  </TintCard>
);

// ── Page 10: Matriks SLA Multi-Aplikasi (Pemateri 4) ──────────────────────────
const MultiAppSla: Page = () => (
  <div style={root}>
    <div style={abs(120, 94)}>
      <Eyebrow>
        Pemateri 4 · Matriks Kesesuaian SLA Multi-Aplikasi (6 Profil × 5 Skenario × 10 Paired Seeds)
      </Eyebrow>
    </div>
    <div style={abs(120, 132, 1680)}>
      <Heading size={52}>
        Matriks 6 aplikasi: <Highlight>+8,18 poin QoE</Highlight>, HO turun 97,67%.
      </Heading>
    </div>

    <div
      style={{
        ...abs(120, 222, 1020, 710),
        background: C.paper,
        borderRadius: 24,
        border: `1.5px solid ${C.rule}`,
        padding: 18,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <img
        src={fig4}
        alt="Gambar 4 Heatmap Skor QoE Smart VHO dan Delta RSS untuk 6 Aplikasi"
        style={{ width: '100%', height: 636, objectFit: 'contain' }}
      />
      <div style={{ fontSize: 19, color: C.muted, textAlign: 'center', marginTop: 6 }}>
        Gambar 4 Paper JTIIK · Heatmap QoE (%) &amp; ΔRSS pada 30 kombinasi berpasangan (Tabel 4)
      </div>
    </div>

    <div
      style={{
        ...abs(1168, 222, 632, 136),
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 18,
      }}
    >
      <TintCard tint={C.tintGreen} style={{ padding: '18px 24px' }}>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', color: C.ok }}>
          −97,67% HO
        </div>
        <div style={{ fontSize: 19, color: C.body, marginTop: 4 }}>Total 381,6 → 8,9 kejadian</div>
      </TintCard>
      <TintCard tint={C.tintBlue} style={{ padding: '18px 24px' }}>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', color: C.note }}>
          92,02% QoE
        </div>
        <div style={{ fontSize: 19, color: C.body, marginTop: 4 }}>Naik dari 83,84% (+8,18 pt)</div>
      </TintCard>
    </div>

    <div
      style={{
        ...abs(1168, 382, 632, 550),
        display: 'flex',
        gap: 24,
        alignItems: 'flex-start',
      }}
    >
      <PhoneFrame
        src={ss04Apps}
        alt="Sheet Pilihan 6 Profil Aplikasi SLA WMC-Handsign"
        caption="Sheet 6 Profil SLA"
        width={256}
        height={506}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 15 }}>
        <AppBadge
          tint={C.tintYellow}
          app="Google Drive · Throughput"
          metric="+29,60 poin"
          note="QoE 49,9% → 79,5%; +53,6 pt di S2 LoS."
        />
        <AppBadge
          tint={C.tintGreen}
          app="Mobile Legends · Latensi"
          metric="97,18% QoE"
          note="Delay <60 ms terjaga; +22,5 pt di S4."
        />
        <AppBadge
          tint={C.tintPink}
          app="YouTube · WhatsApp · IG"
          metric="93,1–96,0%"
          note="Reduksi handover 96,9–98,4%."
        />
      </div>
    </div>

    <Footer label="Pemateri 4 · Matriks SLA 6 Aplikasi" />
  </div>
);

// ── Page 11: Validasi Data Perangkat Keras Nyata (Pemateri 4) ─────────────────
const AndroidHardwareTrace: Page = () => {
  return (
    <div style={root}>
      <div style={abs(120, 94)}>
        <Eyebrow>
          Pemateri 4 · Tier 3 — Trace-Driven Perangkat Keras Nyata (Infinix X6855, Android 16)
        </Eyebrow>
      </div>
      <div style={abs(120, 132, 1680)}>
        <Heading size={52}>
          Uji Android 16 riil: <Highlight>0 ping-pong</Highlight>, SLA turun 3,75%.
        </Heading>
      </div>

      <div
        style={{
          ...abs(120, 222, 1030, 710),
          background: C.paper,
          borderRadius: 24,
          border: `1.5px solid ${C.rule}`,
          padding: 18,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <img
          src={fig5}
          alt="Gambar 5 Validasi Perangkat Keras Android Fisik Infinix X6855 Sesi 2"
          style={{
            width: '100%',
            height: 636,
            objectFit: 'contain',
          }}
        />
        <div style={{ fontSize: 19, color: C.muted, textAlign: 'center', marginTop: 6 }}>
          Gambar 5 Paper JTIIK · Wi-Fi 802.11n + 4G LTE Indosat + ICMP 1.1.1.1 (Sesi 2: 80 detik)
        </div>
      </div>

      <div
        style={{
          ...abs(1178, 222, 622, 710),
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <TintCard tint={C.tintBlue} style={{ padding: '20px 26px', height: 224 }}>
          <div style={{ fontSize: 18, fontWeight: 740, color: C.note }}>
            SESI 1 · INDOOR STATIS (60 DETIK)
          </div>
          <div style={{ fontSize: 25, fontWeight: 780, marginTop: 8 }}>
            0 Handover · 0 Ping-Pong · QoE 98,0%
          </div>
          <div style={{ fontSize: 20, lineHeight: 1.4, color: C.body, marginTop: 8 }}>
            Meski RTT sempat melonjak sesaat ke 57,92 ms dan terjadi 1 paket hilang, sistem tetap
            stabil tanpa perpindahan palsu.
          </div>
        </TintCard>

        <TintCard tint={C.tintGreen} style={{ padding: '20px 26px', height: 252 }}>
          <div style={{ fontSize: 18, fontWeight: 740, color: C.ok }}>
            SESI 2 · TRANSISI WI-FI → 4G LTE → WI-FI (80 DETIK)
          </div>
          <div style={{ fontSize: 25, fontWeight: 780, marginTop: 8 }}>
            2× Handover Bersih · SLA 27,5% → 23,8%
          </div>
          <div style={{ fontSize: 20, lineHeight: 1.4, color: C.body, marginTop: 8 }}>
            Saat Wi-Fi kembali aktif pada fase ramp-up (1 Mbps), dwell time 3 detik menahan transisi
            prematur hingga koneksi stabil di 65 Mbps.
          </div>
        </TintCard>

        <TintCard tint={C.tintYellow} style={{ padding: '20px 26px', height: 194 }}>
          <div style={{ fontSize: 18, fontWeight: 740, color: C.warn }}>
            ISOLASI TELEMETRI NONAKTIF (TELEMETRY HARDENING)
          </div>
          <div style={{ fontSize: 20, lineHeight: 1.42, color: C.body, marginTop: 8 }}>
            Antarmuka yang dimatikan langsung diisolasi agar tidak mengirim pembacaan sisa — teruji
            otomatis pada{' '}
            <strong style={{ color: 'var(--osd-text)' }}>network_probe_test.dart</strong>.
          </div>
        </TintCard>
      </div>

      <Footer label="Pemateri 4 · Validasi Android 16 Riil" />
    </div>
  );
};

const StdPill = ({ tint, org, detail }: { tint: string; org: string; detail: string }) => (
  <TintCard tint={tint} style={{ padding: '18px 26px', height: 126 }}>
    <div style={{ fontSize: 21, fontWeight: 760, color: 'var(--osd-text)' }}>{org}</div>
    <div style={{ fontSize: 19, lineHeight: 1.38, color: C.body, marginTop: 6 }}>{detail}</div>
  </TintCard>
);

const LitRow = ({
  study,
  approach,
  gap,
  ours,
}: {
  study: string;
  approach: string;
  gap: string;
  ours: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '300px 310px 470px 536px',
      alignItems: 'center',
      height: 112,
      borderBottom: `1.5px solid ${C.rule}`,
      fontSize: 21,
      lineHeight: 1.38,
      gap: 16,
    }}
  >
    <div style={{ fontWeight: 720, color: 'var(--osd-text)' }}>{study}</div>
    <div style={{ color: C.body }}>{approach}</div>
    <div style={{ color: C.muted }}>{gap}</div>
    <div style={{ color: C.ok, fontWeight: 620 }}>{ours}</div>
  </div>
);

// ── Page 12: Kesesuaian Standar & Komparasi Literatur (Pemateri 4) ────────────
const StandardsAndLiterature: Page = () => (
  <div style={root}>
    <div style={abs(120, 96)}>
      <Eyebrow>
        Pemateri 4 · Kepatuhan Standar &amp; Posisi terhadap 26 Referensi Terverifikasi
      </Eyebrow>
    </div>
    <div style={abs(120, 136, 1680)}>
      <Heading size={56}>
        Selaras <Highlight>3GPP / ITU-T / IEEE</Highlight> &amp; menutup celah riset.
      </Heading>
    </div>

    <div
      style={{
        ...abs(120, 224, 1680, 126),
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr 1fr',
        gap: 20,
      }}
    >
      <StdPill
        tint={C.tintBlue}
        org="Standar Seluler 3GPP"
        detail="TS 36.133 · 38.133 · TR 38.901 · TS 23.501: rentang sinyal, redaman beton 5G −24 dB, kelas 5QI."
      />
      <StdPill
        tint={C.tintYellow}
        org="Standar Layanan ITU-T / ITU-R"
        detail="G.1010 · G.114 · M.2410: batas latensi layanan VoIP, gim, video, & IMT-2020."
      />
      <StdPill
        tint={C.tintGreen}
        org="Standar Wi-Fi IEEE 802.11"
        detail="IEEE 802.11ac/ax (2020): karakter sinyal Wi-Fi & macet saat dipakai banyak perangkat."
      />
    </div>

    <div style={abs(120, 384, 1680)}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '300px 310px 470px 536px',
          gap: 16,
          paddingBottom: 12,
          borderBottom: '2px solid #191919',
          fontSize: 20,
          fontWeight: 740,
          color: C.muted,
        }}
      >
        <div>Penelitian Terdahulu</div>
        <div>Pendekatan Utama</div>
        <div>Keterbatasan yang Diidentifikasi</div>
        <div style={{ color: 'var(--osd-text)' }}>Kontribusi WMC-Handsign</div>
      </div>

      <LitRow
        study="Ndegwa et al. (2023)"
        approach="Fuzzy 2 tahap + AHP-TOPSIS (4 kelas trafik)"
        gap="Centroid mentah rentan non-monoton & terjebak pada Wi-Fi kongesti."
        ours="Fuzzy monotonik (0 anomali) + gerbang kongesti → QoE S4 97,37%."
      />
      <LitRow
        study="Alhabo & Zhang (2018); Satapathy (2022; 2023)"
        approach="Pemeringkatan TOPSIS berbobot & sadar konteks"
        gap="Tanpa cooldown & dwell terpadu → Single-TOPSIS masih 1,32 ping-pong."
        ours="Stabilizer memangkas handover 92,78% vs Single-TOPSIS & 0,00% ping-pong."
      />
      <LitRow
        study="Shayea et al. (2020); Mbulwa et al. (2024)"
        approach="Optimasi batas sinyal & TTT (3GPP A3)"
        gap="Menekan ping-pong, tetapi mengunci perangkat di Wi-Fi padat (QoE 77,45%)."
        ours="Bebas ping-pong (0,00%) sekaligus +19,92 poin QoE & 12,3× throughput."
      />
      <LitRow
        study="Goh (2023); Tashan (2024); Zhong (2024)"
        approach="Dwell TOPSIS, Fuzzy berbobot, & Q-Learning"
        gap="Skema RL butuh fase training; evaluasi terbatas pada simulasi saja."
        ours="Kompleksitas O(1) tanpa training + validasi 140 sampel Android 16 riil."
      />
    </div>

    <Footer label="Pemateri 4 · Standar & Literatur" />
  </div>
);

const LimitCard = ({
  tint,
  num,
  category,
  title,
  desc,
  mitigation,
}: {
  tint: string;
  num: string;
  category: string;
  title: string;
  desc: string;
  mitigation: string;
}) => (
  <TintCard tint={tint} style={{ padding: '28px 34px', height: 318 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 20, fontWeight: 740, color: 'var(--osd-accent)' }}>
        {num} · {category}
      </span>
    </div>
    <div style={{ fontSize: 28, fontWeight: 760, color: 'var(--osd-text)', marginTop: 10 }}>
      {title}
    </div>
    <p style={{ margin: '10px 0 0', fontSize: 21, lineHeight: 1.42, color: C.body }}>{desc}</p>
    <div style={{ marginTop: 16, fontSize: 20, color: C.muted }}>
      <strong style={{ color: 'var(--osd-text)' }}>Rencana mitigasi:</strong> {mitigation}
    </div>
  </TintCard>
);

// ── Page 13: Batasan Penelitian (Pemateri 5) ──────────────────────────────────
const Limitations: Page = () => (
  <div style={root}>
    <div style={abs(120, 100)}>
      <Eyebrow>Pemateri 5 · Batasan Penelitian &amp; Transparansi Ilmiah</Eyebrow>
    </div>
    <div style={abs(120, 140, 1680)}>
      <Heading size={56}>
        Empat batasan yang diakui secara <Highlight color={C.highlightPink}>transparan</Highlight>.
      </Heading>
    </div>

    <div
      style={{
        ...abs(120, 256, 1680, 664),
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gridTemplateRows: '318px 318px',
        gap: 28,
      }}
    >
      <LimitCard
        tint={C.tintPink}
        num="01"
        category="PERANGKAT & LINGKUNGAN UJI"
        title="Satu Perangkat Indoor (Wi-Fi + 4G LTE)"
        desc="Validasi Tier 3 baru melibatkan 1 perangkat Android 16 (Infinix X6855) di dalam ruangan pada jaringan Wi-Fi + 4G LTE Indosat, belum mencakup 5G NR simultan."
        mitigation="Walk test multi-operator di area dengan cakupan 5G NR aktif."
      />
      <LimitCard
        tint={C.tintYellow}
        num="02"
        category="METODE PENGUKURAN KANDIDAT"
        title="Throughput Siaga 4G Masih Diestimasi"
        desc="Saat Wi-Fi aktif, throughput kandidat siaga 4G LTE dipetakan dari pembacaan RSRP & RSRQ riil — belum menjalankan active probe paralel pada dua antarmuka."
        mitigation="Implementasi active dual-interface probing via Android NetworkCallback."
      />
      <LimitCard
        tint={C.tintBlue}
        num="03"
        category="MODEL MOBILITAS"
        title="Simulasi Kampus Belum Mencakup Kecepatan Tinggi"
        desc="Model Random Waypoint & sirkuit kampus 2D belum memodelkan dinamika handover kendaraan berkecepatan tinggi (>60 km/jam) antar-menara seluler."
        mitigation="Pengujian drive test luar ruangan pada skenario mobilitas jalan raya."
      />
      <LimitCard
        tint={C.tintGreen}
        num="04"
        category="ADAPTIVITAS PARAMETER"
        title="Bobot AHP & Dwell Time Masih Statis"
        desc="Bobot kriteria AHP per kelas trafik 3GPP serta durasi dwell 3 detik masih bersifat tetap — belum beradaptasi otomatis mengikuti pola penggunaan."
        mitigation="Eksplorasi reinforcement learning ringan untuk adaptasi bobot dinamis."
      />
    </div>

    <Footer label="Pemateri 5 · Batasan Penelitian" />
  </div>
);

const KpiTile = ({
  tint,
  value,
  label,
  color,
}: {
  tint: string;
  value: string;
  label: string;
  color: string;
}) => (
  <TintCard tint={tint} style={{ padding: '16px 24px', height: 146 }}>
    <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, color }}>
      {value}
    </div>
    <div style={{ fontSize: 18, color: C.body, marginTop: 8 }}>{label}</div>
  </TintCard>
);

const ConclusionRow = ({ num, text }: { num: string; text: string }) => (
  <div
    style={{
      display: 'flex',
      gap: 16,
      padding: '15px 0',
      borderBottom: `1.5px solid ${C.rule}`,
      alignItems: 'baseline',
    }}
  >
    <span style={{ fontSize: 22, fontWeight: 760, color: 'var(--osd-accent)', minWidth: 32 }}>
      {num}
    </span>
    <span style={{ fontSize: 22, lineHeight: 1.44, color: 'var(--osd-text)' }}>{text}</span>
  </div>
);

// ── Page 14: Kesimpulan & Future Work (Pemateri 5) ────────────────────────────
const ConclusionAndFuture: Page = () => (
  <div style={root}>
    <div style={abs(120, 96)}>
      <Eyebrow>Pemateri 5 · Kesimpulan &amp; Pengembangan Lanjutan (Bab 4 Paper JTIIK)</Eyebrow>
    </div>
    <div style={abs(120, 136, 1680)}>
      <Heading size={52}>
        Stabil, <Highlight>sadar kongesti</Highlight>, &amp; teruji di perangkat riil.
      </Heading>
    </div>

    <div
      style={{
        ...abs(120, 224, 1680, 146),
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 20,
      }}
    >
      <KpiTile
        tint={C.tintGreen}
        value="176/176"
        label="Pengujian Otomatis Lulus (Paritas < 0,001)"
        color={C.ok}
      />
      <KpiTile
        tint={C.tintBlue}
        value="−98,38%"
        label="Reduksi Handover vs RSS-Only (p < 10⁻²⁰)"
        color={C.note}
      />
      <KpiTile
        tint={C.tintPink}
        value="0,00%"
        label="Ping-Pong pada 150 Paired Runs & Android"
        color="var(--osd-accent)"
      />
      <KpiTile
        tint={C.tintYellow}
        value="95,98%"
        label="Rata-rata QoE (+19,92 pt di Wi-Fi Kongesti)"
        color={C.warn}
      />
    </div>

    <TintCard tint={C.tintBlue} style={{ ...abs(120, 394, 1060, 536), padding: '26px 36px' }}>
      <div style={{ fontSize: 22, fontWeight: 740, color: C.note, marginBottom: 4 }}>
        Empat Kesimpulan Utama (Sinkron Bab 4 Paper JTIIK)
      </div>
      <ConclusionRow
        num="01"
        text="Kalibrasi Fuzzy monotonik mengeliminasi anomali keputusan (0 pelanggaran di 9.261 titik), lulus 176/176 tes otomatis, dengan paritas Python–Dart < 0,001."
      />
      <ConclusionRow
        num="02"
        text="Pada 150 uji Monte Carlo (30 seeds), Smart VHO memangkas handover 98,38% vs RSS-Only & 80,39% vs 3GPP A3, ping-pong 0,00%, dan QoE 95,98% (+19,92 pt di S4)."
      />
      <ConclusionRow
        num="03"
        text="Pada matriks 6 profil aplikasi (3GPP/ITU-T), handover turun 97,67% dan QoE naik +8,18 poin — Google Drive melonjak +29,60 poin & Mobile Legends 97,18%."
      />
      <div style={{ display: 'flex', gap: 16, paddingTop: 15, alignItems: 'baseline' }}>
        <span style={{ fontSize: 22, fontWeight: 760, color: 'var(--osd-accent)', minWidth: 32 }}>
          04
        </span>
        <span style={{ fontSize: 22, lineHeight: 1.44, color: 'var(--osd-text)' }}>
          Pada 140 sampel Android 16 riil (Infinix X6855), sistem mengeksekusi 2 handover bersih (0
          ping-pong), menahan spike RTT 57,92 ms, &amp; menurunkan pelanggaran SLA ke 23,75%.
        </span>
      </div>
    </TintCard>

    <TintCard tint={C.tintYellow} style={{ ...abs(1210, 394, 590, 536), padding: '26px 34px' }}>
      <div style={{ fontSize: 22, fontWeight: 740, color: C.warn, marginBottom: 10 }}>
        Pengembangan Lanjutan
      </div>
      <ModePoint
        title="1. Walk Test Multi-Operator (4G & 5G)"
        detail="Pengujian lapangan simultan Wi-Fi 6 + 4G LTE + 5G NR di koridor kampus & jalan raya."
      />
      <ModePoint
        title="2. Active Dual-Interface Probing"
        detail="Pengukuran throughput & latensi jaringan kandidat secara paralel via Android API."
      />
      <div style={{ paddingTop: 14 }}>
        <div style={{ fontSize: 23, fontWeight: 720, color: 'var(--osd-text)' }}>
          3. Adaptasi Bobot Berbasis RL
        </div>
        <div style={{ fontSize: 21, lineHeight: 1.44, color: C.body, marginTop: 6 }}>
          Reinforcement learning ringan untuk penyesuaian bobot AHP &amp; dwell time secara dinamis.
        </div>
      </div>
    </TintCard>

    <Footer label="Pemateri 5 · Kesimpulan & Future Work" />
  </div>
);

const ArtifactItem = ({ name, detail }: { name: string; detail: string }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      padding: '15px 0',
      borderBottom: `1.5px solid ${C.rule}`,
      gap: 20,
    }}
  >
    <span style={{ fontSize: 23, fontWeight: 720, color: 'var(--osd-text)' }}>{name}</span>
    <span style={{ fontSize: 21, color: C.body, textAlign: 'right' }}>{detail}</span>
  </div>
);

// ── Page 15: Penutup & Sesi Tanya Jawab (Pemateri 5) ──────────────────────────
const ClosingQa: Page = () => {
  const live = useIsActivePage();
  return (
    <div style={root}>
      <div style={abs(120, 128)}>
        <Eyebrow>Pemateri 5 · Penutup &amp; Moderasi Tanya Jawab</Eyebrow>
      </div>

      <div style={abs(120, 184, 980)}>
        <Heading size={120}>
          Terima kasih.
          <br />
          Siap <Highlight>berdiskusi</Highlight>.
        </Heading>
        <div style={{ marginTop: 72, fontSize: 24, color: C.muted, lineHeight: 1.6 }}>
          Revan · Gibran · Mufti · Radit · Zendinan
          <br />
          Pembimbing: Taufiq Odhi Dwi Putra · Informatika FATISDA UNS
        </div>
      </div>

      <Ink width={440} height={100} style={abs(120, 428)} wobble={1.6}>
        <Stroke
          d="M6 26 C118 14 246 32 362 18 S416 14 432 20"
          live={live}
          delay={0.35}
          color="#E8553B"
          width={4}
        />
      </Ink>

      <TintCard tint={C.tintGreen} style={{ ...abs(1120, 224, 680, 640), padding: '36px 42px' }}>
        <div style={{ fontSize: 22, fontWeight: 740, color: C.ok, marginBottom: 12 }}>
          Artefak Repositori WMC-Handsign
        </div>
        <ArtifactItem
          name="paper_vho_jtiik.docx"
          detail="Naskah JTIIK + 26 referensi terverifikasi"
        />
        <ArtifactItem
          name="fig1–fig5 (600 DPI)"
          detail="generate_figures.py — grafik terverifikasi"
        />
        <ArtifactItem
          name="ss_01–ss_05 (ADB)"
          detail="Screenshot asli Infinix X6855 (Android 16)"
        />
        <ArtifactItem name="Dataset Multi-Seed" detail="30 seeds × 5 metode + 30 kombinasi SLA" />
        <ArtifactItem name="Trace Android Riil" detail="140 sampel Wi-Fi 802.11n + 4G LTE + ICMP" />
        <div style={{ paddingTop: 18, fontSize: 22, color: C.body }}>
          Seluruh suite pengujian (
          <strong style={{ color: 'var(--osd-text)' }}>62 Python + 114 Flutter</strong>) dapat
          direproduksi langsung dari repositori.
        </div>
      </TintCard>

      <Footer label="Pemateri 5 · Tanya Jawab" />
    </div>
  );
};

export const meta: SlideMeta = {
  title: 'WMC-Handsign — Presentasi Tugas Akhir',
  createdAt: '2026-12-07T20:39:16.795Z',
  theme: 'fieldwork',
};

export const durations: (number | undefined)[] = [
  45, 55, 55, 60, 60, 60, 55, 65, 60, 60, 60, 60, 55, 60, 45,
];

export const notes: (string | undefined)[] = [
  `[Pemateri 1 — Slide 1: Sampul]
Selamat pagi/siang Bapak/Ibu penguji dan hadirin sekalian.
Dalam penggunaan sehari-hari, pengguna sering mengalami koneksi Wi-Fi bersinyal kuat namun lambat karena padat, atau perangkat berpindah-pindah Wi-Fi dan seluler secara berulang. Untuk mengatasi hal tersebut, kami merancang WMC-Handsign — sistem rekomendasi Vertical Handover berbasis Fuzzy Mamdani Monotonik dan AHP-TOPSIS.
Presentasi terbagi untuk 5 pemateri (masing-masing 3 slide), mencakup latar belakang, demo aplikasi Android fisik, arsitektur engine VHO, hasil pengujian 3 tingkat, serta kesimpulan.`,
  `[Pemateri 1 — Slide 2: Latar Belakang & Rumusan Masalah]
Kebijakan perpindahan jaringan konvensional berbasis kekuatan sinyal saja (RSS-Only) menimbulkan dua kendala utama. Pertama, efek ping-pong akibat fluktuasi sinyal saat pengguna bergerak, yang meningkatkan packet loss dan konsumsi baterai. Kedua, kongesti kanal — Wi-Fi dengan sinyal kuat (-40 dBm) tetap dipilih meski latensi tinggi dan melanggar batas SLA. Bahkan standar 3GPP A3 justru menahan perangkat di Wi-Fi padat tersebut.
Pada sisi literatur, audit kami terhadap studi Fuzzy-TOPSIS sebelumnya (Ndegwa et al., 2023) menemukan anomali non-monotonisitas pada defuzzifikasi Mamdani mentah, serta belum adanya gerbang sadar-kongesti dan validasi pada perangkat Android fisik.`,
  `[Pemateri 1 — Slide 3: Ringkasan Pembaruan]
Dari versi alpha sebelumnya menuju versi final yang sinkron dengan paper JTIIK, terdapat empat pembaruan utama:
1. Antarmuka aplikasi Flutter dirapikan menjadi 5 tab terstruktur dengan metrik QoE (%) dan ekspor log CSV.
2. Mesin VHO dilengkapi kalibrasi Fuzzy monotonik, gerbang sadar-kongesti, cooldown 3 detik, dan preservasi log utuh.
3. Evaluasi diperluas menjadi Monte Carlo 30 seeds melawan 4 metode pembanding (150 paired runs) dengan uji Wilcoxon dan 176 pengujian otomatis.
4. Validasi diperkuat dengan 140 sampel telemetri riil pada perangkat Android 16 (Infinix X6855). Selanjutnya saya serahkan ke Pemateri 2.`,
  `[Pemateri 2 — Slide 4: Antarmuka Aplikasi Mobile]
Terima kasih Pemateri 1. Kedua gambar di sebelah kanan adalah tangkapan layar langsung dari perangkat Android fisik Infinix X6855.
Tab Beranda menyajikan ringkasan jaringan aktif, skor QoE aplikasi (%), jumlah ping-pong yang dicegah, dan kuota yang dihemat secara intuitif.
Tab Hasil menyimpan seluruh riwayat keputusan secara utuh tanpa tertimpa, lengkap dengan perbandingan langsung terhadap RSS-Only dan Single-TOPSIS serta fitur ekspor CSV.`,
  `[Pemateri 2 — Slide 5: Mode Simulasi 2D & Sensor Riil]
Aplikasi menyediakan dua mode sumber data. Di kiri, Simulasi Kampus 2D memodelkan area Wi-Fi kafe, cakupan 5G/4G Macro, serta hambatan gedung beton dengan redaman 5G -24 dB sesuai 3GPP TR 38.901, lengkap dengan 5 skenario preset dan percepatan hingga 20x.
Di kanan, Mode Telemetri Sensor Riil membaca langsung RSSI Wi-Fi (-62 dBm), ping RTT (82 ms), dan kecepatan (45,5 Mbps) pada Infinix X6855, lalu menampilkan rekomendasi jaringan terbaik sesuai profil aplikasi.`,
  `[Pemateri 2 — Slide 6: Alur Keputusan 4 Tahap Inti]
Alur keputusan WMC-Handsign pada Gambar 1 berjalan dalam empat tahap inti setiap detiknya:
Tahap 1–2: FIS Mamdani Monotonik (27+48 aturan, kalibrasi grid 12^3) menilai kualitas dan urgensi pindah tanpa false trigger.
Tahap 3: Gerbang Sadar-Kongesti membuka evaluasi pindah ketika kanal padat (beban >=75% atau QoS <0,65) dan kandidat unggul >=0,20, meski sinyal Wi-Fi kuat.
Tahap 4: AHP-TOPSIS memeringkat kandidat sesuai bobot kelas trafik 3GPP.
Tahap 5: Stabilizer Anti Ping-Pong menyaring dengan hysteresis >=0,05, dwell >=3 detik, dan cooldown 3 detik. Selanjutnya Pemateri 3.`,
  `[Pemateri 3 — Slide 7: Piramida Validasi 3 Tingkat]
Terima kasih Pemateri 2. Untuk menjamin keabsahan matematis sekaligus keandalan perangkat lunak, kami menerapkan validasi tiga tingkat.
Tier 1: 62 unit test Python dan sapuan 9.261 titik memverifikasi 0 anomali monotonisitas serta paritas numerik Python-Dart di bawah 0,001.
Tier 2: 114 pengujian otomatis Flutter lulus 100% — total 176/176 tes lulus — dilengkapi benchmark Monte Carlo 30 seeds.
Tier 3: 140 sampel telemetri riil pada perangkat Android 16 Infinix X6855, dengan kompleksitas inferensi O(1) per tick.`,
  `[Pemateri 3 — Slide 8: Benchmark Monte Carlo 5 Metode]
Pada Gambar 2 dan Tabel 3, lima metode dibandingkan secara berpasangan pada 150 runs per metode (30 seeds x 5 skenario).
Uji Wilcoxon signed-rank membuktikan Smart VHO menurunkan handover 98,38% vs RSS-Only (p = 1,93e-21) dan 80,39% vs 3GPP A3 (p = 3,13e-16), dengan ping-pong 0,00% dan rata-rata QoE 95,98%.
Single-TOPSIS sedikit lebih tinggi 0,78 poin, namun berbiaya 13,85x lebih banyak handover dan 1,32 ping-pong per sesi.`,
  `[Pemateri 3 — Slide 9: Studi Kasus S4 — Wi-Fi Kongesti 92%]
Gambar 3 memperlihatkan keunggulan gerbang sadar-kongesti pada Skenario 4: Wi-Fi bersinyal kuat (-41 dBm) namun berkongesti 92%.
RSS-Only berosilasi 15,47 kali (QoE 81,38%), sementara 3GPP A3 mencatat QoE terendah (77,45%) karena terkunci pada sinyal kuat Wi-Fi.
Smart VHO mendeteksi kongesti, menunggu konfirmasi dwell 3 detik, lalu mengeksekusi tepat 1 handover bersih ke jaringan optimal — memulihkan QoE ke 97,37% (+19,92 poin), throughput 235,67 Mbps (12,3x), dan delay 12,13 ms. Selanjutnya Pemateri 4.`,
  `[Pemateri 4 — Slide 10: Matriks SLA 6 Profil Aplikasi]
Terima kasih Pemateri 3. Setiap aplikasi memiliki prioritas QoS berbeda sesuai standar 3GPP 5QI dan ITU-T G.1010 — misalnya Mobile Legends memprioritaskan latensi <60 ms, sedangkan Google Drive memprioritaskan throughput tinggi.
Pada 30 kombinasi berpasangan (Gambar 4), Smart VHO menurunkan total handover 97,67% dan menaikkan rata-rata QoE +8,18 poin menjadi 92,02%, dengan peningkatan terbesar +29,60 poin pada Google Drive dan QoE 97,18% pada Mobile Legends.`,
  `[Pemateri 4 — Slide 11: Validasi Perangkat Android 16 Riil]
Pada Tier 3, kami merekam 140 sampel nyata pada Infinix X6855 (Android 16) dengan Wi-Fi 802.11n dan 4G LTE Indosat.
Pada Sesi 1 statis (60 detik), meski RTT sempat melonjak sesaat ke 57,92 ms, sistem tetap stabil dengan 0 handover, 0 ping-pong, dan QoE 98,0%.
Pada Sesi 2 transisi Wi-Fi ke 4G LTE lalu kembali ke Wi-Fi (80 detik, Gambar 5), Smart VHO mengeksekusi tepat 2 handover bersih, menahan transisi prematur saat Wi-Fi baru re-asosiasi (1 Mbps) berkat dwell 3 detik, dan menurunkan pelanggaran SLA dari 27,50% menjadi 23,75%.`,
  `[Pemateri 4 — Slide 12: Kepatuhan Standar & Posisi Riset]
Seluruh parameter sistem merujuk standar resmi 3GPP, ITU-T, dan IEEE 802.11.
Dibanding 26 referensi utama (Ndegwa 2023, Alhabo & Zhang 2018, Shayea 2020, Goh 2023, Tashan 2024, Zhong 2024), WMC-Handsign menggabungkan stabilitas 0% ping-pong dengan penyelamatan kongesti (QoE 97,37%), beroperasi ringan dalam O(1) tanpa training RL, serta tervalidasi pada perangkat Android fisik. Selanjutnya Pemateri 5.`,
  `[Pemateri 5 — Slide 13: Batasan Penelitian]
Terima kasih Pemateri 4. Secara transparan, kami mencatat empat batasan penelitian yang siap didiskusikan:
1. Validasi Tier 3 baru menggunakan 1 perangkat Android 16 indoor (Wi-Fi + 4G LTE) tanpa cakupan 5G NR simultan.
2. Saat Wi-Fi aktif, throughput kandidat siaga 4G LTE masih dipetakan dari RSRP/RSRQ, belum active dual-interface probing.
3. Model mobilitas 2D kampus belum mencakup skenario kendaraan kecepatan tinggi di jalan raya.
4. Bobot AHP dan dwell time 3 detik masih statis per kelas trafik.`,
  `[Pemateri 5 — Slide 14: Kesimpulan & Pengembangan Lanjutan]
Sebagai kesimpulan utama yang sinkron 100% dengan Bab 4 paper JTIIK:
1. Kalibrasi Fuzzy monotonik mengeliminasi anomali keputusan (0 pelanggaran di 9.261 titik), lulus 176/176 tes, dengan paritas Python-Dart < 0,001.
2. Pada 150 uji Monte Carlo, Smart VHO memangkas handover 98,38% vs RSS-Only dan 80,39% vs 3GPP A3, 0,00% ping-pong, dan QoE 95,98%.
3. Pada matriks 6 aplikasi, handover turun 97,67% dan QoE naik +8,18 poin.
4. Pada 140 sampel Android 16 riil, sistem mengeksekusi 2 handover bersih (0 ping-pong) dan menekan pelanggaran SLA ke 23,75%.
Pengembangan lanjutan diarahkan ke walk test multi-operator, active dual-interface probing, dan adaptasi bobot berbasis reinforcement learning.`,
  `[Pemateri 5 — Slide 15: Penutup & Tanya Jawab]
Demikian presentasi Tugas Akhir WMC-Handsign dari tim kami. Seluruh artefak — paper JTIIK, 5 figur 600 DPI, 5 screenshot asli Android, dataset multi-seed & Android 16, serta 176 tes otomatis — tersedia lengkap di repositori.
Terima kasih atas perhatian Bapak/Ibu penguji dan hadirin, kami siap menjawab pertanyaan.`,
];

export default [
  Cover,
  BackgroundProblem,
  WhatsNewDelta,
  UiUxRedesign,
  SimAndRealtime,
  ArchitectureEngine,
  TestingPyramid,
  MonteCarloBenchmark,
  Scenario4Congestion,
  MultiAppSla,
  AndroidHardwareTrace,
  StandardsAndLiterature,
  Limitations,
  ConclusionAndFuture,
  ClosingQa,
] satisfies Page[];
