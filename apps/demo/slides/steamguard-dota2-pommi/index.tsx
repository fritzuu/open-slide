import {
  type DesignSystem,
  MorphElement,
  type Page,
  type SlideMeta,
  type SlideTransition,
  Step,
  Steps,
  useIsActivePage,
  useSlidePageNumber,
} from '@open-slide/core';
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';

export const design: DesignSystem = {
  palette: { bg: '#FFF3DF', text: '#151313', accent: '#FF5A2C' },
  fonts: {
    display: '"Gabarito", system-ui, sans-serif',
    body: '"Gabarito", system-ui, sans-serif',
  },
  typeScale: { hero: 210, body: 30 },
  radius: 28,
};

const CREAM = 'var(--osd-bg)';
const INK = 'var(--osd-text)';
const TOMATO = 'var(--osd-accent)';
const BUTTER = '#FFD23F';
const MINT = '#7EDDB0';
const PERI = '#98A6FF';
const PINK = '#FFB0D0';
const PAPER = '#FFFCF6';
const WHITE = '#FFFFFF';
const MUTED = 'rgba(21, 19, 19, 0.62)';
const FAINT = 'rgba(21, 19, 19, 0.16)';

const BORDER = `4px solid ${INK}`;
const BORDER_SM = `3px solid ${INK}`;
const shadow = (n = 8) => `${n}px ${n}px 0 ${INK}`;

const DISPLAY: CSSProperties = {
  fontFamily: 'var(--osd-font-display)',
  fontWeight: 900,
  letterSpacing: '-0.035em',
  lineHeight: 1.02,
  margin: 0,
};

const MONO: CSSProperties = {
  fontFamily: '"DM Mono", ui-monospace, monospace',
  fontWeight: 500,
  fontSize: 17,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  lineHeight: 1.2,
};

const BODY: CSSProperties = {
  fontFamily: 'var(--osd-font-body)',
  fontWeight: 500,
  fontSize: 'var(--osd-size-body)',
  lineHeight: 1.32,
  margin: 0,
  textWrap: 'pretty',
};

const NUM: CSSProperties = { ...DISPLAY, fontVariantNumeric: 'tabular-nums' };

const abs = (left: number, top: number, extra?: CSSProperties): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  ...extra,
});

const pad = (n: number) => String(n).padStart(2, '0');

const springAt = (t: number, zeta: number, omega: number) => {
  if (t >= 1) return 1;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const decay = Math.exp(-zeta * omega * t);
  return 1 - decay * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
};

const dropAt = (t: number) => {
  const e = 0.3;
  const segs = [1, 2 * e, 2 * e * e];
  const total = segs[0] + segs[1] + segs[2];
  let u = t * total;
  if (u <= 1) return u * u;
  u -= 1;
  for (let k = 1; k < segs.length; k++) {
    if (u <= segs[k]) {
      const x = u / segs[k];
      return 1 - e ** (2 * k) * 4 * x * (1 - x);
    }
    u -= segs[k];
  }
  return 1;
};
const DROP_LAND = 1 / (1 + 0.6 + 0.18);

const toLinear = (f: (t: number) => number, n: number) =>
  `linear(${Array.from({ length: n + 1 }, (_, i) => Number(f(i / n).toFixed(4))).join(', ')})`;

const BOUNCY = toLinear((t) => springAt(t, 0.38, 15), 64);
const SNAPPY = toLinear((t) => springAt(t, 0.62, 10.5), 48);
const DROP = toLinear(dropAt, 72);
const SLAP = 'cubic-bezier(0.2, 0.8, 0.3, 1)';

const anim = (live: boolean, value: string): CSSProperties => (live ? { animation: value } : {});

const rise = (live: boolean, delay = 0, dist = 32): CSSProperties =>
  live
    ? ({
        animation: `pm-rise 820ms ${SNAPPY} ${delay}ms both`,
        '--pm-rise': `${dist}px`,
      } as CSSProperties)
    : {};

const useLive = () => {
  const active = useIsActivePage();
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  return active && !reduced;
};

const useCount = (target: number, live: boolean, delay: number, dur = 1500) => {
  const [value, setValue] = useState(live ? 0 : target);
  useEffect(() => {
    if (!live) {
      setValue(target);
      return;
    }
    setValue(0);
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / dur));
      setValue(target * (1 - (1 - p) ** 4));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live, target, delay, dur]);
  return value;
};

const SLIDE_ID = 'steamguard-dota2-toxicity';
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=DM+Mono:wght@500&family=Gabarito:wght@500;700;800;900&display=swap';
const FONT_LINK_ID = `osd-webfont-${SLIDE_ID}`;
const STYLE_ID = `osd-styles-${SLIDE_ID}`;

const CSS = `
@keyframes pm-rise { from { opacity: 0; transform: translateY(var(--pm-rise, 32px)) } to { opacity: 1; transform: translateY(0) } }
@keyframes pm-in-l { from { opacity: 0; transform: translateX(-84px) } to { opacity: 1; transform: translateX(0) } }
@keyframes pm-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes pm-drop { from { transform: translateY(var(--pm-from, -280px)) } to { transform: translateY(0) } }
@keyframes pm-pop { from { opacity: 0; transform: scale(0) } to { opacity: 1; transform: scale(1) } }
@keyframes pm-pop-b { from { opacity: 0; transform: translateY(20px) scale(0.6) } to { opacity: 1; transform: translateY(0) scale(1) } }
@keyframes pm-squash { 0% { transform: scale(1, 1) } 26% { transform: scale(1.12, 0.84) } 56% { transform: scale(0.96, 1.04) } 100% { transform: scale(1, 1) } }
@keyframes pm-slap {
  0% { opacity: 0; transform: rotate(calc(var(--r) - 22deg)) scale(1.75) }
  42% { opacity: 1; transform: rotate(calc(var(--r) + 4deg)) scale(0.9, 0.86) }
  70% { opacity: 1; transform: rotate(calc(var(--r) - 1.5deg)) scale(1.03) }
  100% { opacity: 1; transform: rotate(var(--r)) scale(1) }
}
@keyframes pm-wobble { 0%, 100% { transform: rotate(0deg) } 50% { transform: rotate(2.4deg) } }
@keyframes pm-bob { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
@keyframes pm-twinkle { 0%, 100% { transform: scale(1) rotate(0deg) } 50% { transform: scale(0.72) rotate(24deg) } }
@keyframes pm-thunk { 0% { transform: scale(1) } 24% { transform: scale(1.06) rotate(-1.2deg) } 58% { transform: scale(0.985) rotate(0.4deg) } 100% { transform: scale(1) } }

@media (prefers-reduced-motion: reduce) {
  .pm-root *, .pm-root *::before, .pm-root *::after { animation: none !important; transition: none !important; }
}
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
  if (style.textContent !== CSS) style.textContent = CSS;
}

const Mark = ({ size = 56 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    aria-hidden="true"
    style={{ display: 'block', overflow: 'visible' }}
  >
    <path
      d="M32 6 L54 14 V32 C54 46, 44 55, 32 59 C20 55, 10 46, 10 32 V14 Z"
      style={{ fill: TOMATO, stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' }}
    />
    <path
      d="M22 22 L42 42 M42 22 L22 42"
      style={{ fill: 'none', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' }}
    />
    <circle cx="32" cy="32" r="11" style={{ fill: BUTTER, stroke: INK, strokeWidth: 3.5 }} />
    <circle cx="32" cy="32" r="4.5" style={{ fill: INK }} />
    <path
      d="M44 10 C47 5, 53 4, 58 6 C56 12, 50 14, 44 10 Z"
      style={{ fill: MINT, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }}
    />
  </svg>
);

const Footer = ({
  brand = 'SteamGuard',
  label = 'Dota 2 · Steam AppID 570',
  note = 'Sidang Data Mining',
}: {
  brand?: string;
  label?: string;
  note?: string;
}) => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={abs(120, 996, {
        width: 1680,
        height: 44,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        zIndex: 8,
      })}
    >
      <Mark size={34} />
      <span style={{ ...DISPLAY, fontSize: 28, letterSpacing: '-0.03em' }}>{brand}</span>
      <span style={{ ...MONO, color: MUTED, marginLeft: 18 }}>{label}</span>
      <span style={{ ...MONO, color: MUTED, marginLeft: 'auto', marginRight: 10 }}>{note}</span>
      <span
        style={{
          ...MONO,
          height: 38,
          padding: '0 16px',
          borderRadius: 999,
          background: INK,
          color: CREAM,
          display: 'inline-flex',
          alignItems: 'center',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {pad(current)} / {pad(total)}
      </span>
    </div>
  );
};

const Stage = ({
  footer = true,
  note = 'Sidang Data Mining',
  children,
}: {
  footer?: boolean;
  note?: string;
  children: ReactNode;
}) => (
  <div
    className="pm-root"
    style={{
      width: '100%',
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      isolation: 'isolate',
      background: CREAM,
      color: INK,
      fontFamily: 'var(--osd-font-body)',
    }}
  >
    {children}
    {footer && <Footer note={note} />}
  </div>
);

const Eyebrow = ({
  n,
  children,
  live,
  x = 120,
  y = 92,
  color = BUTTER,
}: {
  n: string;
  children: ReactNode;
  live: boolean;
  x?: number;
  y?: number;
  color?: string;
}) => (
  <div
    style={{
      ...abs(x, y, {
        display: 'flex',
        alignItems: 'stretch',
        height: 44,
        border: BORDER_SM,
        borderRadius: 999,
        background: color,
        boxShadow: shadow(4),
        overflow: 'hidden',
        ...rise(live, 0, 20),
      }),
      translate: '3.54px -34.68px',
    }}
  >
    <span
      style={{
        ...MONO,
        fontSize: 17,
        padding: '0 14px 0 16px',
        display: 'flex',
        alignItems: 'center',
        background: INK,
        color: CREAM,
      }}
    >
      {n}
    </span>
    <span
      style={{
        ...MONO,
        fontSize: 17,
        padding: '0 20px 0 16px',
        display: 'flex',
        alignItems: 'center',
        color: INK,
      }}
    >
      {children}
    </span>
  </div>
);

const Title = ({
  children,
  live,
  x = 120,
  y = 158,
  size = 76,
  width = 1680,
  delay = 70,
}: {
  children: ReactNode;
  live: boolean;
  x?: number;
  y?: number;
  size?: number;
  width?: number;
  delay?: number;
}) => (
  <h2
    style={{
      ...DISPLAY,
      ...abs(x, y),
      width: width,
      fontSize: size,
      ...rise(live, delay, 36),
      translate: '15px -40.88px',
    }}
  >
    {children}
  </h2>
);

const Sticker = ({
  x,
  y,
  r,
  live,
  delay,
  bg,
  children,
  round,
  pad: padding = '14px 24px',
  z = 6,
}: {
  x: number;
  y: number;
  r: number;
  live: boolean;
  delay: number;
  bg: string;
  children: ReactNode;
  round?: number;
  pad?: string;
  z?: number;
}) => (
  <div
    style={
      {
        ...abs(x, y),
        '--r': `${r}deg`,
        transform: `rotate(${r}deg)`,
        zIndex: z,
        ...anim(live, `pm-slap 760ms ${SLAP} ${delay}ms both`),
      } as CSSProperties
    }
  >
    <div
      style={{ ...anim(live, `pm-wobble 5.2s ease-in-out ${delay + 900}ms infinite`), background: bg, border: BORDER, boxShadow: shadow(6), borderRadius: round ? '50%' : 22, width: round, height: round, padding: round ? 0 : padding, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: INK, translate: '45px -4.5px' }}
    >
      {children}
    </div>
  </div>
);

const Sparkle = ({
  x,
  y,
  size,
  color = BUTTER,
  live,
  delay,
}: {
  x: number;
  y: number;
  size: number;
  color?: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      ...abs(x, y),
      width: size,
      height: size,
      zIndex: 7,
      ...anim(live, `pm-pop 700ms ${BOUNCY} ${delay}ms both`),
    }}
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      style={{
        display: 'block',
        overflow: 'visible',
        ...anim(live, `pm-twinkle 2.8s ease-in-out ${delay + 700}ms infinite`),
      }}
    >
      <path
        d="M20 2 C 22 14, 26 18, 38 20 C 26 22, 22 26, 20 38 C 18 26, 14 22, 2 20 C 14 18, 18 14, 20 2 Z"
        style={{ fill: color, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }}
      />
    </svg>
  </div>
);

const Chip = ({ children, bg = PAPER }: { children: ReactNode; bg?: string }) => (
  <span
    style={{
      height: 50,
      padding: '0 22px',
      border: BORDER_SM,
      borderRadius: 999,
      display: 'inline-flex',
      alignItems: 'center',
      fontSize: 22,
      fontWeight: 700,
      background: bg,
      color: INK,
      boxShadow: shadow(4),
    }}
  >
    {children}
  </span>
);

const EvidenceBar = ({
  x = 120,
  y = 918,
  width = 1680,
  badge,
  children,
}: {
  x?: number;
  y?: number;
  width?: number;
  badge: string;
  children: ReactNode;
}) => (
  <div
    style={abs(x, y, {
      width,
      height: 52,
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '0 20px 0 12px',
      background: PAPER,
      border: BORDER_SM,
      borderRadius: 999,
      boxShadow: shadow(4),
      boxSizing: 'border-box',
    })}
  >
    <span
      style={{
        ...MONO,
        fontSize: 15,
        padding: '6px 14px',
        borderRadius: 999,
        background: INK,
        color: CREAM,
        flex: 'none',
      }}
    >
      {badge}
    </span>
    <span
      style={{
        ...BODY,
        fontSize: 20,
        fontWeight: 700,
        color: INK,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {children}
    </span>
  </div>
);

const DropWord = ({
  text,
  size,
  live,
  delay = 0,
}: {
  text: string;
  size: number;
  live: boolean;
  delay?: number;
}) => {
  const letters = Array.from(text, (ch, i) => ({ ch, id: `${i}-${ch}` }));
  return (
    <div
      style={{
        ...DISPLAY,
        fontSize: size,
        letterSpacing: '-0.055em',
        lineHeight: 0.96,
        display: 'flex',
        whiteSpace: 'nowrap',
      }}
    >
      {letters.map((l, i) => {
        const d = delay + i * 65;
        return (
          <span
            key={l.id}
            style={{
              display: 'inline-block',
              ...(live
                ? ({
                    animation: `pm-drop 900ms ${DROP} ${d}ms both`,
                    '--pm-from': '-1.3em',
                  } as CSSProperties)
                : {}),
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transformOrigin: '50% 88%',
                ...anim(live, `pm-squash 540ms ease-out ${d + Math.round(900 * DROP_LAND)}ms both`),
              }}
            >
              {l.ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const Slide01Cover: Page = () => {
  const live = useLive();
  return (
    <Stage footer={false}>
      <div
        style={abs(120, 92, {
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          ...rise(live, 0, 20),
        })}
      >
        <Mark size={52} />
        <span
          style={{
            ...MONO,
            fontSize: 18,
            padding: '10px 20px',
            borderRadius: 999,
            border: BORDER_SM,
            background: BUTTER,
            boxShadow: shadow(4),
          }}
        >
          PRESENTASI AKHIR DATA MINING
        </span>
      </div>

      <div style={abs(120, 210)}>
        <DropWord text="SteamGuard" size={186} live={live} delay={80} />
      </div>

      <p
        style={{
          ...DISPLAY,
          ...abs(120, 424),
          width: 1020,
          fontSize: 58,
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: '-0.03em',
          ...rise(live, 520, 32),
        }}
      >
        Membongkar Sisi Gelap Komunitas Dota 2 di Balik Rating Positif Steam.
      </p>

      <p
        style={{
          ...BODY,
          ...abs(120, 646),
          width: 960,
          fontSize: 30,
          color: MUTED,
          ...rise(live, 660, 24),
        }}
      >
        Analisis sentimen multi-aspek & adu 3 arsitektur AI pada ribuan ulasan nyata Steam (Bahasa
        Inggris & Indonesia) untuk mengukur toksisitas dan hambatan pemula.
      </p>

      <div
        style={{
          ...abs(120, 774, {
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            width: 1020,
            ...rise(live, 780, 24),
          }),
          minWidth: '0px',
          minHeight: '0px',
          maxWidth: 'none',
          maxHeight: 'none',
          flexShrink: '0',
          flexGrow: '0',
          flexBasis: 'auto',
          width: '873.11px',
          height: '50px',
          translate: '0px 0px',
        }}
      >
        <Chip bg={PAPER}>Steam AppID 570</Chip>
        <Chip bg={MINT}>2.143 Ulasan Bersih</Chip>
        <Chip bg={BUTTER}>3 Model AI + Ensemble</Chip>
      </div>

      <div
        style={abs(1220, 120, {
          width: 580,
          height: 820,
          borderRadius: 48,
          background: PERI,
          border: BORDER,
          boxShadow: shadow(12),
          padding: 44,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 220, 64),
        })}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              ...MONO,
              padding: '8px 16px',
              borderRadius: 999,
              background: INK,
              color: CREAM,
            }}
          >
            PARADOKS UTAMA
          </span>
          <div style={anim(live, 'pm-bob 3.6s ease-in-out 900ms infinite')}>
            <Mark size={64} />
          </div>
        </div>

        <div
          style={{
            background: PAPER,
            border: BORDER,
            borderRadius: 28,
            padding: '28px 32px',
            boxShadow: shadow(6),
          }}
        >
          <span style={{ ...MONO, color: MUTED }}>Rating Toko Steam</span>
          <div style={{ ...NUM, fontSize: 108, lineHeight: 0.92, marginTop: 10 }}>71,58%</div>
          <p style={{ ...BODY, fontSize: 25, fontWeight: 700, marginTop: 8 }}>
            Jempol Positif (“Recommended”)
          </p>
        </div>

        <div
          style={{
            background: TOMATO,
            border: BORDER,
            borderRadius: 28,
            padding: '28px 32px',
            boxShadow: shadow(6),
          }}
        >
          <span style={{ ...MONO, color: INK }}>Peringatan Untuk Pemula</span>
          <div style={{ ...NUM, fontSize: 108, lineHeight: 0.92, marginTop: 10 }}>94,7%</div>
          <p style={{ ...BODY, fontSize: 25, fontWeight: 800, marginTop: 8 }}>
            Ulasan soal pemula justru memperingatkan: jangan main!
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 14,
            borderTop: `3px dashed ${INK}`,
          }}
        >
          <span style={{ ...MONO, fontSize: 16 }}>DISTILBERT MACRO F1</span>
          <span style={{ ...NUM, fontSize: 42 }}>0,8786</span>
        </div>
      </div>

      <Sticker x={1156} y={372} r={-8} live={live} delay={1100} bg={BUTTER} pad="12px 22px">
        <span style={{ fontSize: 24, fontWeight: 900 }}>VS</span>
      </Sticker>
      <Sparkle x={1768} y={96} size={46} color={BUTTER} live={live} delay={1250} />
      <Sparkle x={1196} y={884} size={36} color={PINK} live={live} delay={1380} />

      <span style={{ ...MONO, ...abs(120, 984), color: MUTED }}>
        STEAMGUARD · ANALISIS SENTIMEN &amp; TOKSISITAS DOTA 2 · 01 / 16
      </span>
    </Stage>
  );
};

const StatRow = ({
  x = 120,
  y,
  n,
  color,
  live,
  delay,
  width = 980,
  height = 144,
  children,
}: {
  x?: number;
  y: number;
  n: string;
  color: string;
  live: boolean;
  delay: number;
  width?: number;
  height?: number;
  children: ReactNode;
}) => (
  <div
    style={abs(x, y, {
      width,
      height,
      display: 'flex',
      border: BORDER,
      borderRadius: 28,
      background: PAPER,
      boxShadow: shadow(8),
      overflow: 'hidden',
      boxSizing: 'border-box',
      ...anim(live, `pm-in-l 860ms ${SNAPPY} ${delay}ms both`),
    })}
  >
    <div
      style={{
        width: 248,
        flex: 'none',
        background: color,
        borderRight: BORDER,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
    >
      <span style={{ ...NUM, fontSize: 64, letterSpacing: '-0.04em', color: INK }}>{n}</span>
    </div>
    <p style={{ ...BODY, fontSize: 27, padding: '0 32px', alignSelf: 'center', color: INK }}>
      {children}
    </p>
  </div>
);

const Slide02Background: Page = () => {
  const live = useLive();
  const barrier = useCount(94.7, live, 450, 1500);
  return (
    <Stage note="Latar Belakang">
      <Eyebrow n="01" live={live} color={BUTTER}>
        LATAR BELAKANG
      </Eyebrow>
      <Title live={live} size={74} width={980}>
        Jebakan Jempol Positif:
        <br />
        Rating Tinggi, Pemula Kapok.
      </Title>

      <StatRow y={350} n="71,58%" color={MINT} live={live} delay={220}>
        Ulasan toko Steam memberi <strong>jempol positif</strong> (1.534 dari 2.143 ulasan bersih) —
        sekilas tampak sangat aman dicoba.
      </StatRow>
      <StatRow y={518} n="94,7%" color={TOMATO} live={live} delay={360}>
        Dari ulasan yang menyebut pemula, hampir semuanya berisi <strong>peringatan keras</strong>{' '}
        soal intimidasi tim &amp; pemain <em>smurf</em>.
      </StatRow>
      <StatRow y={686} n="12,65%" color={BUTTER} live={live} delay={500}>
        Memuat keluhan <strong>toksisitas eksplisit</strong> (271 ulasan), termasuk pada ulasan yang
        tetap menekan tombol <em>Recommended</em>.
      </StatRow>

      <div
        style={abs(1160, 232, {
          width: 640,
          height: 626,
          boxSizing: 'border-box',
          padding: '40px 44px',
          background: PAPER,
          border: BORDER,
          borderRadius: 36,
          boxShadow: shadow(10),
          display: 'flex',
          flexDirection: 'column',
          ...rise(live, 160, 54),
        })}
      >
        <span style={{ ...MONO, color: MUTED }}>BEGINNER BARRIER INDEX</span>
        <span
          style={{
            ...NUM,
            fontSize: 168,
            lineHeight: 0.88,
            letterSpacing: '-0.05em',
            marginTop: 22,
            color: INK,
            transformOrigin: '0% 80%',
            ...anim(live, 'pm-thunk 600ms ease-out 1950ms both'),
          }}
        >
          {barrier.toFixed(1).replace('.', ',')}%
        </span>
        <p style={{ ...BODY, fontSize: 28, fontWeight: 700, marginTop: 22 }}>
          90 dari 95 ulasan bertema pemula memperingatkan lingkungan keras di Dota 2.
        </p>

        <div style={{ marginTop: 32 }}>
          <div
            style={{
              height: 44,
              border: BORDER_SM,
              borderRadius: 999,
              overflow: 'hidden',
              display: 'flex',
              background: CREAM,
            }}
          >
            <div
              style={{
                width: '94.7%',
                background: TOMATO,
                borderRight: BORDER_SM,
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 18,
                ...MONO,
                fontSize: 15,
              }}
            >
              90 HOSTILE
            </div>
            <div style={{ flex: 1, background: MINT }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>PERINGATAN KERAS (94,7%)</span>
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>5 RAMAH (5,3%)</span>
          </div>
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: 20,
            borderTop: `3px dashed ${FAINT}`,
            fontSize: 22,
            fontWeight: 700,
            color: MUTED,
          }}
        >
          Skor bintang &amp; jempol Steam saja gagal menangkap realitas toksisitas komunitas.
        </div>
      </div>

      <Sticker x={1524} y={182} r={7} live={live} delay={1350} bg={TOMATO} pad="12px 22px">
        <span style={{ fontSize: 24, fontWeight: 900 }}>JEBAKAN RATING!</span>
      </Sticker>
      <Sparkle x={1126} y={204} size={42} color={BUTTER} live={live} delay={1500} />

      <EvidenceBar badge="BUKTI & SITASI">
        n = 2.143 ulasan bersih EN/ID · Lin et al. (2019, EMSE) &amp; Wijkstra et al. (2024, CHI)
      </EvidenceBar>
    </Stage>
  );
};

const RumusanCard = ({
  num,
  badgeColor,
  title,
  desc,
}: {
  num: string;
  badgeColor: string;
  title: string;
  desc: string;
}) => (
  <div
    style={{
      width: 960,
      height: 172,
      display: 'flex',
      alignItems: 'center',
      gap: 24,
      padding: '22px 28px',
      boxSizing: 'border-box',
      background: PAPER,
      border: BORDER,
      borderRadius: 28,
      boxShadow: shadow(8),
    }}
  >
    <div
      style={{
        width: 72,
        height: 72,
        borderRadius: '50%',
        background: badgeColor,
        border: BORDER_SM,
        flex: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...NUM,
        fontSize: 34,
      }}
    >
      {num}
    </div>
    <div>
      <div style={{ ...DISPLAY, fontSize: 30, lineHeight: 1.1 }}>{title}</div>
      <p style={{ ...BODY, fontSize: 23, color: MUTED, marginTop: 8 }}>{desc}</p>
    </div>
  </div>
);

const Slide03ProblemGoals: Page = () => {
  const live = useLive();
  return (
    <Stage note="Rumusan, Tujuan & Manfaat">
      <Eyebrow n="02" live={live} color={BUTTER}>
        RUMUSAN MASALAH, TUJUAN &amp; MANFAAT
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Tiga Pertanyaan Kunci yang Ingin Dijawab SteamGuard.
      </Title>

      <div style={abs(120, 274, { width: 960, display: 'flex', flexDirection: 'column', gap: 20 })}>
        <span style={{ ...MONO, color: MUTED }}>RUMUSAN MASALAH (RQ1 – RQ3)</span>
        <Steps>
          <Step>
            <div style={{ marginBottom: 20 }}>
              <RumusanCard
                num="01"
                badgeColor={TOMATO}
                title="Seberapa lebar celah rating positif vs keluhan toksisitas?"
                desc="Mengukur seberapa sering ulasan 'Recommended' tetap menyimpan peringatan toksisitas & hambatan pemula."
              />
            </div>
          </Step>
          <Step>
            <div style={{ marginBottom: 20 }}>
              <RumusanCard
                num="02"
                badgeColor={BUTTER}
                title="Bagaimana pipeline teks tahan slang bilingual & negasi?"
                desc="Membersihkan BBCode/ASCII Steam dan mencegah salah label pada kalimat sanggahan seperti 'tidak toxic'."
              />
            </div>
          </Step>
          <Step>
            <RumusanCard
              num="03"
              badgeColor={PERI}
              title="Model AI mana yang paling andal mendeteksi toksisitas?"
              desc="Membandingkan Naive Bayes (TF-IDF), Bi-LSTM + Attention, dan DistilBERT pada uji berimbang."
            />
          </Step>
        </Steps>
      </div>

      <div
        style={abs(1124, 314, {
          width: 676,
          height: 274,
          boxSizing: 'border-box',
          padding: '30px 34px',
          background: MINT,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 220, 40),
        })}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              ...MONO,
              padding: '6px 14px',
              borderRadius: 999,
              background: INK,
              color: CREAM,
            }}
          >
            TUJUAN TERUKUR
          </span>
          <span style={{ ...NUM, fontSize: 32 }}>2 TARGET</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ ...BODY, fontSize: 25, fontWeight: 700 }}>
            • Menghitung Indeks Toksisitas &amp; Hambatan Pemula secara transparan dari data Steam.
          </p>
          <p style={{ ...BODY, fontSize: 25, fontWeight: 700 }}>
            • Menguji 3 keluarga model AI dan menyajikannya lewat dashboard &amp; simulator publik.
          </p>
        </div>
      </div>

      <div
        style={abs(1124, 612, {
          width: 676,
          height: 274,
          boxSizing: 'border-box',
          padding: '30px 34px',
          background: BUTTER,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 360, 40),
        })}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              ...MONO,
              padding: '6px 14px',
              borderRadius: 999,
              background: INK,
              color: CREAM,
            }}
          >
            MANFAAT NYATA
          </span>
          <span style={{ ...NUM, fontSize: 32 }}>2 DAMPAK</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ ...BODY, fontSize: 25, fontWeight: 700 }}>
            • <strong>Calon Pemain Awam:</strong> Panduan jujur sebelum menghabiskan puluhan jam di
            Dota 2.
          </p>
          <p style={{ ...BODY, fontSize: 25, fontWeight: 700 }}>
            • <strong>Peneliti &amp; Moderator Game:</strong> Rujukan pipeline deteksi toksisitas
            bilingual EN/ID.
          </p>
        </div>
      </div>

      <Sparkle x={1766} y={292} size={42} color={PINK} live={live} delay={900} />

      <EvidenceBar badge="RUJUKAN AKADEMIK">
        Deteksi toksisitas kontekstual lintas domain game · Weld et al. (2021, ACL-IJCNLP — CONDA)
      </EvidenceBar>
    </Stage>
  );
};

const ScopeCard = ({
  num,
  label,
  accent,
  headline,
  detail,
  live,
  delay,
}: {
  num: string;
  label: string;
  accent: string;
  headline: string;
  detail: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      flex: 1,
      height: 316,
      boxSizing: 'border-box',
      background: PAPER,
      border: BORDER,
      borderRadius: 28,
      boxShadow: shadow(8),
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      ...rise(live, delay, 36),
    }}
  >
    <div
      style={{
        height: 58,
        background: accent,
        borderBottom: BORDER,
        padding: '0 22px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <span style={{ ...MONO, fontSize: 16, color: INK }}>{label}</span>
      <span
        style={{
          ...MONO,
          fontSize: 15,
          padding: '4px 10px',
          borderRadius: 999,
          background: INK,
          color: CREAM,
        }}
      >
        {num}
      </span>
    </div>
    <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ ...DISPLAY, fontSize: 30, lineHeight: 1.08 }}>{headline}</div>
      <p style={{ ...BODY, fontSize: 22, color: MUTED, lineHeight: 1.32 }}>{detail}</p>
    </div>
  </div>
);

const JourneyNode = ({
  who,
  slides,
  topic,
  bg,
}: {
  who: string;
  slides: string;
  topic: string;
  bg: string;
}) => (
  <div
    style={{
      flex: 1,
      height: 154,
      background: bg,
      border: BORDER_SM,
      borderRadius: 22,
      boxShadow: shadow(5),
      padding: '16px 18px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ ...MONO, fontSize: 15, fontWeight: 700 }}>{who}</span>
      <span
        style={{
          ...MONO,
          fontSize: 13,
          padding: '3px 8px',
          borderRadius: 999,
          background: INK,
          color: CREAM,
        }}
      >
        {slides}
      </span>
    </div>
    <div style={{ ...DISPLAY, fontSize: 24, lineHeight: 1.12 }}>{topic}</div>
  </div>
);

const Slide04ScopeRoadmap: Page = () => {
  const live = useLive();
  return (
    <Stage note="Batasan & Peta Proyek">
      <Eyebrow n="03" live={live} color={BUTTER}>
        BATASAN MASALAH &amp; PETA PERJALANAN
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Empat Batasan Jelas &amp; Peta Perjalanan Proyek.
      </Title>

      <div style={abs(120, 266, { width: 1680, display: 'flex', gap: 24 })}>
        <ScopeCard
          num="01"
          label="OBJEK DATA"
          accent={BUTTER}
          headline="Ulasan Toko Steam"
          detail="Dota 2 AppID 570 (4.002 mentah → 2.143 bersih), bukan percakapan in-game chat langsung."
          live={live}
          delay={160}
        />
        <ScopeCard
          num="02"
          label="BAHASA"
          accent={MINT}
          headline="Inggris & Indonesia"
          detail="Fokus 1.809 ulasan EN + 334 ulasan ID agar selaras dengan kamus slang & tokenizer."
          live={live}
          delay={260}
        />
        <ScopeCard
          num="03"
          label="METODE AI"
          accent={PERI}
          headline="3 Keluarga Model"
          detail="Statistik TF-IDF (NB), Sekuensial (Bi-LSTM + Attn), dan Transformer (DistilBERT + Ensemble)."
          live={live}
          delay={360}
        />
        <ScopeCard
          num="04"
          label="PELABELAN"
          accent={PINK}
          headline="Weak Supervision"
          detail="Lexicon-guided dengan aturan negasi 2-token + templat uji manual 250 sampel (Cohen's Kappa)."
          live={live}
          delay={460}
        />
      </div>

      <div
        style={abs(120, 616, {
          width: 1680,
          height: 274,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          padding: '24px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 560, 36),
        })}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ ...MONO, color: MUTED }}>
            PETA PERJALANAN END-TO-END · DARI STEAM API KE WEBSITE PUBLIK
          </span>
          <span style={{ ...MONO, fontSize: 15, color: INK }}>16 SLIDE · 5 TAHAP</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <JourneyNode who="TAHAP 1" slides="S1–S4" topic="Masalah, Tujuan & Batasan" bg={BUTTER} />
          <span style={{ ...DISPLAY, fontSize: 32 }}>→</span>
          <JourneyNode
            who="TAHAP 2"
            slides="S5–S7"
            topic="Scraping, Cleaning & Word Cloud"
            bg={MINT}
          />
          <span style={{ ...DISPLAY, fontSize: 32 }}>→</span>
          <JourneyNode
            who="TAHAP 3"
            slides="S8–S10"
            topic="Temuan Komunitas & Sarkasme"
            bg={PINK}
          />
          <span style={{ ...DISPLAY, fontSize: 32 }}>→</span>
          <JourneyNode
            who="TAHAP 4"
            slides="S11–S13"
            topic="Adu 3 Metode AI & Evaluasi"
            bg={PERI}
          />
          <span style={{ ...DISPLAY, fontSize: 32 }}>→</span>
          <JourneyNode
            who="TAHAP 5"
            slides="S14–S16"
            topic="Website, Kesimpulan & Pustaka"
            bg={TOMATO}
          />
        </div>
      </div>

      <EvidenceBar badge="RUANG LINGKUP TERUKUR">
        Fokus ketat di 4 dimensi menjaga eksperimen dapat direproduksi penuh (seed=42) dan bebas
        bias domain luar.
      </EvidenceBar>
    </Stage>
  );
};

const morphTransition: SlideTransition = {
  duration: 280,
  exit: {
    duration: 280,
    easing: 'cubic-bezier(0.4, 0, 1, 1)',
    keyframes: [{ opacity: 1 }, { opacity: 1 }],
  },
  enter: {
    duration: 280,
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
  },
  morph: { duration: 760, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
};

const PipeRow = ({
  y,
  step,
  tag,
  color,
  title,
  desc,
  live,
  delay,
}: {
  y: number;
  step: string;
  tag: string;
  color: string;
  title: string;
  desc: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={abs(120, y, {
      width: 1160,
      height: 146,
      display: 'flex',
      background: PAPER,
      border: BORDER,
      borderRadius: 28,
      boxShadow: shadow(8),
      overflow: 'hidden',
      boxSizing: 'border-box',
      ...anim(live, `pm-in-l 820ms ${SNAPPY} ${delay}ms both`),
    })}
  >
    <div
      style={{
        width: 244,
        flex: 'none',
        background: color,
        borderRight: BORDER,
        padding: '18px 20px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <span style={{ ...MONO, fontSize: 15, color: INK }}>{step}</span>
      <span style={{ ...DISPLAY, fontSize: 28, lineHeight: 1.05, color: INK }}>{tag}</span>
    </div>
    <div
      style={{
        padding: '20px 28px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div style={{ ...DISPLAY, fontSize: 30, lineHeight: 1.1 }}>{title}</div>
      <p style={{ ...BODY, fontSize: 22, color: MUTED, marginTop: 6 }}>{desc}</p>
    </div>
  </div>
);

const Slide05Scraping: Page = () => {
  const live = useLive();
  const count = useCount(4002, live, 350, 1400);
  return (
    <Stage note="Scraping Steam API">
      <Eyebrow n="04" live={live} color={MINT}>
        PENAMBANGAN DATA (SCRAPING)
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Cara Kami Mengambil 4.002 Ulasan Asli dari Steam.
      </Title>

      <div
        style={abs(120, 266, {
          width: 1160,
          height: 74,
          boxSizing: 'border-box',
          background: INK,
          color: CREAM,
          border: BORDER,
          borderRadius: 22,
          padding: '0 26px',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          boxShadow: shadow(6),
          ...rise(live, 120, 24),
        })}
      >
        <span
          style={{
            ...MONO,
            fontSize: 16,
            padding: '6px 12px',
            borderRadius: 10,
            background: MINT,
            color: INK,
            fontWeight: 700,
          }}
        >
          GET JSON
        </span>
        <span
          style={{
            ...MONO,
            fontSize: 19,
            textTransform: 'none',
            color: CREAM,
            letterSpacing: '0.02em',
          }}
        >
          store.steampowered.com/ajaxappreviews/570?json=1&amp;num_per_page=100
        </span>
      </div>

      <PipeRow
        y={366}
        step="TAHAP 01"
        tag="Estafet Cursor"
        color={BUTTER}
        title="Paginasi Otomatis 100 Ulasan per Permintaan"
        desc="Memakai token cursor Steam pada filter recent & all sambil menduplikasi-cek recommendation_id agar nol data ganda."
        live={live}
        delay={240}
      />
      <PipeRow
        y={534}
        step="TAHAP 02"
        tag="Jam Bermain"
        color={PERI}
        title="Konversi Playtime Menit → Jam & 4 Tier Pengalaman"
        desc="Menyimpan playtime_forever_hours, voted_up, dan votes_funny untuk memetakan Novice (<50j) hingga Veteran (2.000j+)."
        live={live}
        delay={360}
      />
      <PipeRow
        y={702}
        step="TAHAP 03"
        tag="Link Bukti"
        color={MINT}
        title="Membangun Permalink Steam untuk Audit Langsung"
        desc="Setiap baris menyimpan URL resmi steamcommunity.com/profiles/{steamid}/recommended/570/ agar kutipan bisa diverifikasi."
        live={live}
        delay={480}
      />

      <MorphElement id="raw-dataset-card">
        <div
          style={{
            position: 'absolute',
            left: 1326,
            top: 266,
            width: 474,
            height: 582,
            boxSizing: 'border-box',
            background: BUTTER,
            border: BORDER,
            borderRadius: 34,
            boxShadow: shadow(10),
            padding: '34px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              ...MONO,
              alignSelf: 'flex-start',
              padding: '7px 14px',
              borderRadius: 999,
              background: INK,
              color: CREAM,
            }}
          >
            OUTPUT SCRAPER
          </span>
          <div>
            <div style={{ ...NUM, fontSize: 126, lineHeight: 0.9, letterSpacing: '-0.05em' }}>
              {Math.round(count).toLocaleString('id-ID')}
            </div>
            <div style={{ ...DISPLAY, fontSize: 38, marginTop: 14 }}>Ulasan Mentah</div>
            <p style={{ ...BODY, fontSize: 23, marginTop: 10 }}>
              Tersimpan utuh di <strong>dota2_reviews_raw.json</strong> dengan 14 atribut per
              ulasan.
            </p>
          </div>
          <div
            style={{
              paddingTop: 18,
              borderTop: `3px dashed ${INK}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ ...MONO, fontSize: 15 }}>SCRIPT: src/scraper/steam_scraper.py</span>
            <span style={{ ...MONO, fontSize: 15 }}>CAMPURAN MULTIBAHASA + BBCODE</span>
          </div>
        </div>
      </MorphElement>

      <Sparkle x={1768} y={244} size={42} color={TOMATO} live={live} delay={900} />

      <EvidenceBar badge="JEJAK DATA MENTAH">
        4.002 ulasan Dota 2 (AppID 570) · 100 review/batch via cursor pagination · 100%
        ber-permalink Steam
      </EvidenceBar>
    </Stage>
  );
};
Slide05Scraping.transition = morphTransition;

const FilterStage = ({
  num,
  title,
  desc,
  bg,
}: {
  num: string;
  title: string;
  desc: string;
  bg: string;
}) => (
  <div
    style={{
      width: 800,
      height: 116,
      boxSizing: 'border-box',
      background: PAPER,
      border: BORDER,
      borderRadius: 24,
      boxShadow: shadow(6),
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      padding: '0 24px',
    }}
  >
    <span
      style={{
        ...MONO,
        fontSize: 18,
        width: 54,
        height: 54,
        borderRadius: 16,
        background: bg,
        border: BORDER_SM,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none',
        color: INK,
      }}
    >
      {num}
    </span>
    <div>
      <div style={{ ...DISPLAY, fontSize: 28, lineHeight: 1.08 }}>{title}</div>
      <p style={{ ...BODY, fontSize: 21, color: MUTED, marginTop: 4 }}>{desc}</p>
    </div>
  </div>
);

const Slide06Cleaning: Page = () => {
  const live = useLive();
  return (
    <Stage note="Pembersihan Teks & Negasi">
      <Eyebrow n="05" live={live} color={MINT}>
        PEMBERSIHAN TEKS (PREPROCESS.PY)
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Menyaring 4.002 Data Kotor Menjadi 2.143 Ulasan Bersih.
      </Title>

      <MorphElement id="raw-dataset-card">
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 274,
            width: 320,
            height: 392,
            boxSizing: 'border-box',
            background: BUTTER,
            border: BORDER,
            borderRadius: 32,
            boxShadow: shadow(8),
            padding: '28px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              ...MONO,
              alignSelf: 'flex-start',
              padding: '6px 12px',
              borderRadius: 999,
              background: INK,
              color: CREAM,
              fontSize: 15,
            }}
          >
            INPUT MENTAH
          </span>
          <div>
            <div style={{ ...NUM, fontSize: 90, lineHeight: 0.92 }}>4.002</div>
            <div style={{ ...DISPLAY, fontSize: 30, marginTop: 10 }}>Ulasan Mentah</div>
          </div>
          <p style={{ ...BODY, fontSize: 20, marginTop: 6 }}>
            Penuh BBCode, URL, ASCII art, dan berbagai bahasa lain.
          </p>
        </div>
      </MorphElement>

      <div style={abs(448, 444, { ...DISPLAY, fontSize: 36, ...rise(live, 300, 12) })}>→</div>

      <div style={abs(492, 274, { width: 800, display: 'flex', flexDirection: 'column' })}>
        <Steps>
          <Step>
            <div style={{ marginBottom: 22 }}>
              <FilterStage
                num="01"
                bg={PINK}
                title="Hapus BBCode, URL & ASCII Copypasta"
                desc="Regex membersihkan tag [b]/[h1], tautan web, simbol blok ████, dan spasi ganda."
              />
            </div>
          </Step>
          <Step>
            <div style={{ marginBottom: 22 }}>
              <FilterStage
                num="02"
                bg={PERI}
                title="Saring Khusus Bahasa Inggris & Indonesia"
                desc="Buang 1.859 ulasan non-target/kosong sesuai Batasan Masalah → 1.809 EN + 334 ID."
              />
            </div>
          </Step>
          <Step>
            <FilterStage
              num="03"
              bg={BUTTER}
              title="Aturan Kata Sanggahan (Negation Window)"
              desc="Cek jendela 2 kata sebelumnya (not, tidak, ga, bukan) agar 'tidak toxic' tak salah label."
            />
          </Step>
        </Steps>
      </div>

      <div style={abs(1300, 444, { ...DISPLAY, fontSize: 36, ...rise(live, 450, 12) })}>→</div>

      <div
        style={abs(1344, 274, {
          width: 456,
          height: 392,
          boxSizing: 'border-box',
          background: MINT,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 400, 32),
        })}
      >
        <span
          style={{
            ...MONO,
            alignSelf: 'flex-start',
            padding: '6px 12px',
            borderRadius: 999,
            background: INK,
            color: CREAM,
            fontSize: 15,
          }}
        >
          DATA SIAP LATIH
        </span>
        <div>
          <div style={{ ...NUM, fontSize: 108, lineHeight: 0.9 }}>2.143</div>
          <div style={{ ...DISPLAY, fontSize: 32, marginTop: 10 }}>Ulasan Bersih</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span
            style={{
              ...MONO,
              fontSize: 15,
              padding: '6px 12px',
              borderRadius: 999,
              background: PAPER,
              border: BORDER_SM,
            }}
          >
            1.809 EN (84,4%)
          </span>
          <span
            style={{
              ...MONO,
              fontSize: 15,
              padding: '6px 12px',
              borderRadius: 999,
              background: PAPER,
              border: BORDER_SM,
            }}
          >
            334 ID (15,6%)
          </span>
        </div>
      </div>

      <div
        style={abs(120, 700, {
          width: 1680,
          height: 190,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 28,
          boxShadow: shadow(8),
          padding: '22px 30px',
          display: 'flex',
          alignItems: 'center',
          gap: 28,
          ...rise(live, 560, 28),
        })}
      >
        <div style={{ flex: 1 }}>
          <span
            style={{
              ...MONO,
              fontSize: 14,
              padding: '4px 10px',
              borderRadius: 8,
              background: PINK,
              border: `2px solid ${INK}`,
            }}
          >
            BEFORE · MENTAH
          </span>
          <p
            style={{
              ...MONO,
              fontSize: 19,
              textTransform: 'none',
              marginTop: 12,
              lineHeight: 1.38,
              color: MUTED,
            }}
          >
            &ldquo;[h1]Steam[/h1] ████ https://bit.ly/x — Jujur tim tadi{' '}
            <strong>tidak toxic</strong> sama sekali, seru banget!&rdquo;
          </p>
        </div>
        <div style={{ ...DISPLAY, fontSize: 40, flex: 'none' }}>⇒</div>
        <div style={{ flex: 1 }}>
          <span
            style={{
              ...MONO,
              fontSize: 14,
              padding: '4px 10px',
              borderRadius: 8,
              background: MINT,
              border: `2px solid ${INK}`,
            }}
          >
            AFTER · BERSIH + NEGATION GUARD
          </span>
          <p style={{ ...BODY, fontSize: 24, fontWeight: 700, marginTop: 10 }}>
            &ldquo;Jujur tim tadi{' '}
            <span style={{ background: BUTTER, padding: '0 6px' }}>tidak toxic</span> sama sekali,
            seru banget!&rdquo; → <strong>Label: Civil (0)</strong>
          </p>
        </div>
      </div>

      <EvidenceBar badge="DISIPLIN DATA">
        4.002 → 2.143 ulasan (53,5% lolos kurasi) · 19 kata negasi EN/ID aktif · Disimpan ke Parquet
        &amp; CSV
      </EvidenceBar>
    </Stage>
  );
};
Slide06Cleaning.transition = morphTransition;

const WordTag = ({
  word,
  count,
  size,
  bg,
  r = 0,
  live,
  delay,
}: {
  word: string;
  count?: string;
  size: number;
  bg: string;
  r?: number;
  live: boolean;
  delay: number;
}) => (
  <span
    style={
      {
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 8,
        padding: `${Math.max(6, Math.round(size * 0.16))}px ${Math.max(14, Math.round(size * 0.34))}px`,
        background: bg,
        border: size >= 44 ? BORDER : BORDER_SM,
        borderRadius: 999,
        boxShadow: shadow(size >= 44 ? 6 : 4),
        transform: `rotate(${r}deg)`,
        '--r': `${r}deg`,
        ...anim(live, `pm-pop-b 680ms ${BOUNCY} ${delay}ms both`),
      } as CSSProperties
    }
  >
    <span style={{ ...DISPLAY, fontSize: size, letterSpacing: '-0.03em', color: INK }}>{word}</span>
    {count && (
      <span style={{ ...MONO, fontSize: Math.max(13, Math.round(size * 0.3)), color: INK }}>
        {count}
      </span>
    )}
  </span>
);

const Slide07WordCloud: Page = () => {
  const live = useLive();
  return (
    <Stage note="Peta Kata (Word Cloud)">
      <Eyebrow n="06" live={live} color={MINT}>
        PETA KATA DOMINAN (WORD CLOUD)
      </Eyebrow>
      <Title live={live} size={72} width={1680}>Kata Apa yang Paling Sering Keluar dari Ketikan Pemain?</Title>

      <div
        style={abs(120, 268, {
          width: 976,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          ...rise(live, 120, 36),
        })}
      >
        <div
          style={{
            height: 64,
            background: BUTTER,
            borderBottom: BORDER,
            padding: '0 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ ...MONO, fontSize: 17 }}>WORD CLOUD UTAMA · 2.143 ULASAN BERSIH</span>
          <span style={{ ...MONO, fontSize: 15 }}>FREKUENSI TOKEN AKTUAL</span>
        </div>

        <div
          style={{
            flex: 1,
            padding: '32px 34px',
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '18px 16px',
          }}
        >
          <WordTag word="dota" count="370" size={76} bg={TOMATO} r={-2} live={live} delay={160} />
          <WordTag word="match" count="204" size={58} bg={BUTTER} r={2} live={live} delay={220} />
          <WordTag word="life" count="150" size={54} bg={PINK} r={-2} live={live} delay={280} />
          <WordTag word="players" count="143" size={50} bg={PERI} r={1} live={live} delay={340} />
          <WordTag word="games" count="140" size={44} bg={MINT} r={-1} live={live} delay={400} />
          <WordTag word="hours" count="111" size={44} bg={CREAM} r={2} live={live} delay={450} />
          <WordTag word="team" count="110" size={42} bg={BUTTER} r={-2} live={live} delay={500} />
          <WordTag word="bots" count="98" size={38} bg={PERI} r={1} live={live} delay={550} />
          <WordTag word="new" count="94" size={38} bg={MINT} r={-1} live={live} delay={600} />
          <WordTag word="valve" count="88" size={36} bg={CREAM} r={2} live={live} delay={650} />
          <WordTag word="toxic" count="73" size={38} bg={TOMATO} r={-3} live={live} delay={700} />
          <WordTag word="hate" count="46" size={30} bg={PINK} r={1} live={live} delay={750} />
          <WordTag word="trash" count="40" size={28} bg={CREAM} r={-1} live={live} delay={800} />
        </div>
      </div>

      <div
        style={abs(1132, 268, {
          width: 668,
          height: 296,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 30,
          boxShadow: shadow(8),
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          ...rise(live, 260, 32),
        })}
      >
        <div
          style={{
            height: 58,
            background: TOMATO,
            borderBottom: BORDER,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ ...MONO, fontSize: 16 }}>ULASAN KASAR / TOXIC</span>
          <span style={{ ...MONO, fontSize: 15 }}>n = 271</span>
        </div>
        <div
          style={{
            flex: 1,
            padding: '20px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'center',
            gap: '12px 12px',
          }}
        >
          <WordTag word="players" count="74" size={36} bg={TOMATO} r={-1} live={live} delay={360} />
          <WordTag word="toxic" count="73" size={36} bg={BUTTER} r={2} live={live} delay={420} />
          <WordTag word="system" count="60" size={30} bg={PINK} r={-1} live={live} delay={480} />
          <WordTag word="bots" count="57" size={28} bg={CREAM} r={1} live={live} delay={540} />
          <WordTag word="team" count="49" size={28} bg={PERI} r={-2} live={live} delay={600} />
          <WordTag word="hate" count="46" size={28} bg={TOMATO} r={1} live={live} delay={660} />
          <WordTag word="valve" count="41" size={25} bg={CREAM} r={-1} live={live} delay={720} />
          <WordTag word="trash" count="40" size={25} bg={PINK} r={2} live={live} delay={780} />
        </div>
      </div>

      <div
        style={abs(1132, 592, {
          width: 668,
          height: 296,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 30,
          boxShadow: shadow(8),
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          ...rise(live, 380, 32),
        })}
      >
        <div
          style={{
            height: 58,
            background: MINT,
            borderBottom: BORDER,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ ...MONO, fontSize: 16 }}>ULASAN RAMAH / CIVIL</span>
          <span style={{ ...MONO, fontSize: 15 }}>n = 1.872</span>
        </div>
        <div
          style={{
            flex: 1,
            padding: '20px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignContent: 'center',
            gap: '12px 12px',
          }}
        >
          <WordTag word="dota" count="287" size={36} bg={MINT} r={-1} live={live} delay={460} />
          <WordTag word="match" count="169" size={34} bg={BUTTER} r={1} live={live} delay={520} />
          <WordTag word="life" count="130" size={32} bg={PERI} r={-2} live={live} delay={580} />
          <WordTag word="hours" count="86" size={28} bg={CREAM} r={1} live={live} delay={640} />
          <WordTag word="new" count="69" size={28} bg={MINT} r={-1} live={live} delay={700} />
          <WordTag word="played" count="62" size={26} bg={CREAM} r={2} live={live} delay={760} />
          <WordTag word="strategy" size={25} bg={BUTTER} r={-1} live={live} delay={820} />
          <WordTag word="friends" size={25} bg={PINK} r={1} live={live} delay={880} />
        </div>
      </div>

      <Sparkle x={1074} y={244} size={40} color={BUTTER} live={live} delay={950} />

      <EvidenceBar badge="TEMUAN KOSA KATA">
        Pada ulasan kasar, kata "players", "toxic", "bots", "team", &amp; "trash" mendominasi —
        keluhan terpusat pada perilaku sesama pemain, bukan mekanik game.
      </EvidenceBar>
    </Stage>
  );
};

const LensCard = ({
  num,
  title,
  metric,
  desc,
  bg,
  live,
  delay,
}: {
  num: string;
  title: string;
  metric: string;
  desc: string;
  bg: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      width: 620,
      height: 176,
      boxSizing: 'border-box',
      background: PAPER,
      border: BORDER,
      borderRadius: 26,
      boxShadow: shadow(8),
      display: 'flex',
      overflow: 'hidden',
      ...anim(live, `pm-in-l 820ms ${SNAPPY} ${delay}ms both`),
    }}
  >
    <div
      style={{
        width: 84,
        flex: 'none',
        background: bg,
        borderRight: BORDER,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...NUM,
        fontSize: 32,
      }}
    >
      {num}
    </div>
    <div
      style={{
        padding: '18px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <span style={{ ...DISPLAY, fontSize: 28 }}>{title}</span>
        <span style={{ ...MONO, fontSize: 15, color: MUTED }}>{metric}</span>
      </div>
      <p style={{ ...BODY, fontSize: 21, color: MUTED, marginTop: 8 }}>{desc}</p>
    </div>
  </div>
);

const QuadrantCell = ({
  tag,
  title,
  count,
  pct,
  desc,
  bg,
  highlight = false,
}: {
  tag: string;
  title: string;
  count: string;
  pct: string;
  desc: string;
  bg: string;
  highlight?: boolean;
}) => (
  <div
    style={{
      background: bg,
      border: BORDER,
      borderRadius: 26,
      boxShadow: shadow(highlight ? 8 : 5),
      padding: '22px 24px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span
        style={{
          ...MONO,
          fontSize: 14,
          padding: '4px 10px',
          borderRadius: 999,
          background: INK,
          color: CREAM,
        }}
      >
        {tag}
      </span>
      <span style={{ ...MONO, fontSize: 16, fontWeight: 700 }}>{pct}</span>
    </div>
    <div>
      <div style={{ ...NUM, fontSize: 70, lineHeight: 0.94, marginTop: 10 }}>{count}</div>
      <div style={{ ...DISPLAY, fontSize: 28, marginTop: 8 }}>{title}</div>
    </div>
    <p style={{ ...BODY, fontSize: 20, fontWeight: highlight ? 700 : 500, marginTop: 6 }}>{desc}</p>
  </div>
);

const Slide08MultiAspect: Page = () => {
  const live = useLive();
  return (
    <Stage note="Pemetaan 3 Sudut Pandang">
      <Eyebrow n="07" live={live} color={PINK}>
        ANALISIS KOMUNITAS MULTI-ASPEK
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Satu Ulasan Dibaca Lewat 3 Sudut Pandang Sekaligus.
      </Title>

      <span style={{ ...MONO, ...abs(120, 272), color: MUTED }}>3 DIMENSI PELABELAN OTOMATIS</span>
      <div style={abs(120, 314, { display: 'flex', flexDirection: 'column', gap: 22 })}>
        <LensCard
          num="01"
          bg={TOMATO}
          title="Status Toksisitas"
          metric="271 vs 1.872"
          desc="Memisahkan keluhan toksisitas/umpatan (12,65%) dari ulasan wajar (87,35%)."
          live={live}
          delay={180}
        />
        <LensCard
          num="02"
          bg={BUTTER}
          title="Sikap ke Pemula"
          metric="90 vs 5"
          desc="94,7% ulasan bertema pemula bersifat hostile — jauh lebih tajam dari rating umum."
          live={live}
          delay={300}
        />
        <LensCard
          num="03"
          bg={PERI}
          title="4 Kuadran Sentimen"
          metric="Jempol × Teks"
          desc="Mengungkap 'Toxic-Positive Bias': menekan Recommended sambil mengeluh stres."
          live={live}
          delay={420}
        />
      </div>

      <div
        style={abs(786, 268, {
          width: 1014,
          height: 618,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '26px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          ...rise(live, 220, 40),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 16, color: MUTED }}>
            MATRIKS 4 KUADRAN SENTIMEN (TOTAL n = 2.143)
          </span>
          <span style={{ ...MONO, fontSize: 15 }}>JEMPOL STEAM × STATUS TOKSISITAS</span>
        </div>

        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: 20,
          }}
        >
          <QuadrantCell
            tag="JEMPOL NAIK · CIVIL"
            title="Positive"
            count="1.430"
            pct="66,73%"
            desc="Puas dengan game, komunitas terasa seru atau tidak mengeluhkan toksisitas."
            bg={MINT}
          />
          <QuadrantCell
            tag="JEMPOL NAIK · TOXIC"
            title="Toxic-Positive Bias"
            count="104"
            pct="6,78% JEMPOL NAIK"
            desc="Tetap rekomendasikan game meski mengeluhkan tim kasar, cancer, atau stres!"
            bg={TOMATO}
            highlight
          />
          <QuadrantCell
            tag="JEMPOL TURUN · CIVIL"
            title="Constructive Negative"
            count="442"
            pct="20,63%"
            desc="Tidak merekomendasikan karena alasan teknis/patch dengan bahasa sopan."
            bg={PERI}
          />
          <QuadrantCell
            tag="JEMPOL TURUN · TOXIC"
            title="Toxic-Negative"
            count="167"
            pct="7,79%"
            desc="Tidak merekomendasikan sekaligus meluapkan keluhan kasar/intimidasi."
            bg={PINK}
          />
        </div>
      </div>

      <Sticker x={1512} y={232} r={6} live={live} delay={1100} bg={BUTTER} pad="10px 20px">
        <span style={{ fontSize: 22, fontWeight: 900 }}>6,78% JEMPOL BERACUN!</span>
      </Sticker>
      <Sparkle x={1768} y={288} size={38} color={TOMATO} live={live} delay={1250} />

      <EvidenceBar badge="TEMUAN KUNCI">
        104 dari 1.534 ulasan Recommended (6,78%) bermuatan toksik — membuktikan jempol Steam
        menyamarkan sisi gelap komunitas.
      </EvidenceBar>
    </Stage>
  );
};

const PlaytimeBar = ({
  tier,
  hours,
  n,
  pct,
  barHeight,
  bg,
  live,
  delay,
}: {
  tier: string;
  hours: string;
  n: string;
  pct: string;
  barHeight: number;
  bg: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-end',
      height: '100%',
    }}
  >
    <span
      style={{
        ...NUM,
        fontSize: 38,
        marginBottom: 12,
        ...rise(live, delay + 140, 16),
      }}
    >
      {pct}
    </span>
    <div
      style={{
        width: 146,
        height: barHeight,
        background: bg,
        border: BORDER,
        borderBottom: 'none',
        borderRadius: '22px 22px 0 0',
        boxShadow: '6px 0 0 #151313',
        transformOrigin: '50% 100%',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingBottom: 14,
        boxSizing: 'border-box',
        ...anim(live, `pm-pop-b 780ms ${BOUNCY} ${delay}ms both`),
      }}
    >
      <span
        style={{
          ...MONO,
          fontSize: 14,
          padding: '4px 10px',
          borderRadius: 999,
          background: PAPER,
          border: `2px solid ${INK}`,
        }}
      >
        {n}
      </span>
    </div>
    <div style={{ marginTop: 14, textAlign: 'center' }}>
      <div style={{ ...DISPLAY, fontSize: 24 }}>{tier}</div>
      <div style={{ ...MONO, fontSize: 14, color: MUTED, marginTop: 4 }}>{hours}</div>
    </div>
  </div>
);

const QuoteCard = ({
  hours,
  lang,
  quote,
  url,
  bg,
  live,
  delay,
}: {
  hours: string;
  lang: string;
  quote: string;
  url: string;
  bg: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      width: 720,
      height: 176,
      boxSizing: 'border-box',
      background: WHITE,
      border: BORDER,
      borderRadius: 26,
      boxShadow: shadow(8),
      padding: '20px 24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      ...rise(live, delay, 28),
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span
        style={{
          ...MONO,
          fontSize: 14,
          padding: '4px 12px',
          borderRadius: 999,
          background: bg,
          border: `2.5px solid ${INK}`,
        }}
      >
        {hours}
      </span>
      <span
        style={{
          ...MONO,
          fontSize: 14,
          padding: '4px 10px',
          borderRadius: 999,
          background: MINT,
          border: `2.5px solid ${INK}`,
        }}
      >
        👍 RECOMMENDED
      </span>
      <span style={{ ...MONO, fontSize: 14, color: MUTED, marginLeft: 'auto' }}>{lang}</span>
    </div>
    <p style={{ ...BODY, fontSize: 24, fontWeight: 700, lineHeight: 1.24 }}>
      &ldquo;{quote}&rdquo;
    </p>
    <span style={{ ...MONO, fontSize: 13, color: MUTED, textTransform: 'none' }}>{url}</span>
  </div>
);

const Slide09PlaytimeTrend: Page = () => {
  const live = useLive();
  return (
    <Stage note="Jam Bermain vs Toksisitas">
      <Eyebrow n="08" live={live} color={PINK}>
        TREN JAM BERMAIN &amp; BUKTI ASLI
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Makin Lama Main, Makin Sering Mengeluh Toksik.
      </Title>

      <div
        style={abs(120, 268, {
          width: 920,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '28px 34px 26px',
          display: 'flex',
          flexDirection: 'column',
          ...rise(live, 140, 36),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 16, color: MUTED }}>
            PERSENTASE ULASAN TOKSIK PER TIER PLAYTIME
          </span>
          <span style={{ ...MONO, fontSize: 15 }}>N = 2.143</span>
        </div>

        <div
          style={{
            flex: 1,
            position: 'relative',
            marginTop: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 72,
              height: 4,
              background: INK,
              zIndex: 2,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 222,
              borderTop: `2px dashed ${FAINT}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 372,
              borderTop: `2px dashed ${FAINT}`,
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 18,
              height: 472,
              padding: '0 12px',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <PlaytimeBar
              tier="Novice"
              hours="< 50 JAM"
              n="n=301"
              pct="7,31%"
              barHeight={148}
              bg={MINT}
              live={live}
              delay={240}
            />
            <PlaytimeBar
              tier="Intermediate"
              hours="50–500 JAM"
              n="n=437"
              pct="11,44%"
              barHeight={232}
              bg={BUTTER}
              live={live}
              delay={360}
            />
            <PlaytimeBar
              tier="Advanced"
              hours="500–2K JAM"
              n="n=562"
              pct="11,03%"
              barHeight={224}
              bg={PERI}
              live={live}
              delay={480}
            />
            <PlaytimeBar
              tier="Veteran"
              hours="2.000+ JAM"
              n="n=843"
              pct="16,25%"
              barHeight={330}
              bg={TOMATO}
              live={live}
              delay={600}
            />
          </div>
        </div>
      </div>

      <Sticker x={820} y={248} r={7} live={live} delay={1100} bg={BUTTER} pad="10px 20px">
        <span style={{ fontSize: 22, fontWeight: 900 }}>2,2× LIPAT!</span>
      </Sticker>

      <span style={{ ...MONO, ...abs(1080, 272), color: MUTED }}>
        3 KUTIPAN NYATA TOXIC-POSITIVE (TERVERIFIKASI STEAM)
      </span>
      <div style={abs(1080, 314, { display: 'flex', flexDirection: 'column', gap: 22 })}>
        <QuoteCard
          hours="11.686 JAM"
          lang="EN"
          bg={TOMATO}
          quote="worst game ever, ruined my life. would queue again"
          url="steamcommunity.com/profiles/76561198199159083/recommended/570/"
          live={live}
          delay={340}
        />
        <QuoteCard
          hours="9.857 JAM"
          lang="EN"
          bg={BUTTER}
          quote="cancer game your team mates is also your enemies in game"
          url="steamcommunity.com/profiles/76561198082547952/recommended/570/"
          live={live}
          delay={480}
        />
        <QuoteCard
          hours="7.951 JAM"
          lang="ID"
          bg={PINK}
          quote="game anjing, ga kelar kelar maenin ginian. kapan tobatnya yaampun"
          url="steamcommunity.com/profiles/76561198355264810/recommended/570/"
          live={live}
          delay={620}
        />
      </div>

      <EvidenceBar badge="KORELASI PENGALAMAN">
        Veteran 2.000+ jam mengalami toksisitas 16,25% (2,2× Novice 7,31%) · Selaras temuan playtime
        Lin et al. (2019, EMSE)
      </EvidenceBar>
    </Stage>
  );
};

const SarcasmRow = ({
  hours,
  quote,
  lexiconWhy,
  realityTitle,
  realityDesc,
  accent,
}: {
  hours: string;
  quote: string;
  lexiconWhy: string;
  realityTitle: string;
  realityDesc: string;
  accent: string;
}) => (
  <div
    style={{
      width: 1680,
      height: 172,
      display: 'flex',
      alignItems: 'stretch',
      gap: 24,
    }}
  >
    <div
      style={{
        width: 746,
        background: WHITE,
        border: BORDER,
        borderRadius: 26,
        boxShadow: shadow(7),
        padding: '20px 26px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <span style={{ ...MONO, fontSize: 14, color: MUTED }}>{hours} · 👍 RECOMMENDED</span>
      <p style={{ ...BODY, fontSize: 25, fontWeight: 700, lineHeight: 1.24 }}>
        &ldquo;{quote}&rdquo;
      </p>
    </div>

    <div
      style={{
        width: 316,
        background: CREAM,
        border: BORDER,
        borderRadius: 26,
        boxShadow: shadow(7),
        padding: '18px 22px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      <span
        style={{
          ...MONO,
          alignSelf: 'flex-start',
          fontSize: 14,
          padding: '4px 12px',
          borderRadius: 999,
          background: MINT,
          border: `2.5px solid ${INK}`,
        }}
      >
        TEBAKAN: CIVIL (0)
      </span>
      <p style={{ ...BODY, fontSize: 20, color: MUTED, lineHeight: 1.28 }}>{lexiconWhy}</p>
    </div>

    <div
      style={{
        flex: 1,
        background: accent,
        border: BORDER,
        borderRadius: 26,
        boxShadow: shadow(7),
        padding: '18px 26px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <div style={{ ...DISPLAY, fontSize: 28 }}>{realityTitle}</div>
      <p style={{ ...BODY, fontSize: 21, fontWeight: 600, lineHeight: 1.28 }}>{realityDesc}</p>
    </div>
  </div>
);

const Slide10SarcasmTrap: Page = () => {
  const live = useLive();
  return (
    <Stage note="Jebakan Sarkasme Gamer">
      <Eyebrow n="09" live={live} color={PINK}>
        STUDI KASUS SARKASME NYATA
      </Eyebrow>
      <Title live={live} size={72} width={1440}>
        Saat Kamus Kata Biasa Kena Tipu Sarkasme Gamer.
      </Title>

      <div
        style={abs(120, 272, {
          width: 1680,
          display: 'flex',
          gap: 24,
          ...rise(live, 120, 16),
        })}
      >
        <span style={{ ...MONO, width: 746, color: MUTED }}>KUTIPAN NYATA DI DATASET DOTA 2</span>
        <span style={{ ...MONO, width: 316, color: MUTED }}>KAMUS KATA BIASA</span>
        <span style={{ ...MONO, flex: 1, color: MUTED }}>MAKNA KONTEKSTUAL SEBENARNYA</span>
      </div>

      <div style={abs(120, 314, { width: 1680 })}>
        <Steps>
          <Step>
            <div style={{ marginBottom: 22 }}>
              <SarcasmRow
                hours="2.296 JAM · EN"
                quote="Please if you want to save your mental health play this game."
                lexiconWhy="Tidak ada kata umpatan — hanya melihat 'save' & 'health'."
                realityTitle="Sarkasme Kebalikan"
                realityDesc="Justru menyindir bahwa Dota 2 menguras kesehatan mental pemainnya."
                accent={TOMATO}
              />
            </div>
          </Step>
          <Step>
            <div style={{ marginBottom: 22 }}>
              <SarcasmRow
                hours="735 JAM · EN"
                quote="Hi guys if you want stress relief play this game hihi..."
                lexiconWhy="Kata 'stress relief' tampak ramah jika dibaca terpisah."
                realityTitle="Sindiran Halus (Ironi)"
                realityDesc="Nada 'hihi...' + konteks Dota 2 berarti justru memicu stres, bukan melepasnya."
                accent={BUTTER}
              />
            </div>
          </Step>
          <Step>
            <SarcasmRow
              hours="10.935 JAM · EN"
              quote="This game robs you of your life, dont play it, i mean it"
              lexiconWhy="Nol kata kasar eksplisit, sehingga lolos filter kamus toksisitas."
              realityTitle="Peringatan Keras Implisit"
              realityDesc="Veteran 10.935 jam memperingatkan adiksi & kelelahan tanpa memakai umpatan."
              accent={PINK}
            />
          </Step>
        </Steps>
      </div>

      <Sticker x={1488} y={148} r={6} live={live} delay={900} bg={TOMATO} pad="12px 22px">
        <span style={{ fontSize: 22, fontWeight: 900 }}>BUTUH AI KONTEKSTUAL!</span>
      </Sticker>
      <Sparkle x={1442} y={136} size={36} color={BUTTER} live={live} delay={1050} />

      <EvidenceBar badge="JEMBATAN KE PEMODELAN AI">
        Pencocokan kata mentah gagal menangkap sarkasme &amp; konteks kalimat · Selaras Weld et al.
        (2021, ACL-IJCNLP)
      </EvidenceBar>
    </Stage>
  );
};

const ModelCard = ({
  x,
  y,
  r,
  num,
  tier,
  name,
  nickname,
  color,
  feature,
  strength,
  tradeoff,
  specs,
  live,
  delay,
}: {
  x: number;
  y: number;
  r: number;
  num: string;
  tier: string;
  name: string;
  nickname: string;
  color: string;
  feature: string;
  strength: string;
  tradeoff: string;
  specs: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={
      {
        ...abs(x, y),
        '--r': `${r}deg`,
        transform: `rotate(${r}deg)`,
        width: 524,
        height: 584,
        boxSizing: 'border-box',
        background: color,
        border: BORDER,
        borderRadius: 34,
        boxShadow: shadow(10),
        padding: '28px 30px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        ...anim(live, `pm-slap 760ms ${SLAP} ${delay}ms both`),
      } as CSSProperties
    }
  >
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            ...MONO,
            fontSize: 16,
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: INK,
            color: CREAM,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {num}
        </span>
        <span
          style={{
            ...MONO,
            fontSize: 15,
            padding: '6px 14px',
            borderRadius: 999,
            background: PAPER,
            border: BORDER_SM,
          }}
        >
          {tier}
        </span>
      </div>

      <h3 style={{ ...DISPLAY, fontSize: 44, marginTop: 18, lineHeight: 1.02 }}>{name}</h3>
      <div
        style={{
          ...BODY,
          fontSize: 24,
          fontWeight: 800,
          marginTop: 8,
          padding: '6px 14px',
          borderRadius: 14,
          background: PAPER,
          border: `2.5px solid ${INK}`,
          display: 'inline-block',
        }}
      >
        &ldquo;{nickname}&rdquo;
      </div>
    </div>

    <div
      style={{
        background: PAPER,
        border: BORDER_SM,
        borderRadius: 22,
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <p style={{ ...BODY, fontSize: 21 }}>
        <strong>Cara baca:</strong> {feature}
      </p>
      <p style={{ ...BODY, fontSize: 21 }}>
        <strong>Keunggulan:</strong> {strength}
      </p>
      <p style={{ ...BODY, fontSize: 21, color: MUTED }}>
        <strong>Batas:</strong> {tradeoff}
      </p>
    </div>

    <div
      style={{
        paddingTop: 14,
        borderTop: `3px dashed ${INK}`,
        ...MONO,
        fontSize: 15,
      }}
    >
      {specs}
    </div>
  </div>
);

const Slide11ThreeModels: Page = () => {
  const live = useLive();
  return (
    <Stage note="3 Arsitektur Model AI">
      <Eyebrow n="10" live={live} color={PERI}>
        ARSITEKTUR 3 METODE AI
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Tiga Cara Berbeda Mesin Membaca Ulasan Gamer.
      </Title>

      <ModelCard
        x={120}
        y={284}
        r={-1.8}
        num="01"
        tier="STATISTIK BASELINE"
        name="Naive Bayes"
        nickname="Si Penghitung Kata Cepat"
        color={BUTTER}
        feature="Ekstraksi TF-IDF N-gram 1–2 menghitung bobot frekuensi tiap kata & pasangan kata."
        strength="Super ringan (0,184 MB) dan tercepat (0,001 ms/ulasan)."
        tradeoff="Menganggap kata berdiri sendiri; mudah bingung pada sarkasme."
        specs="SKLEARN · TF-IDF · 0,184 MB"
        live={live}
        delay={180}
      />

      <ModelCard
        x={698}
        y={280}
        r={1.4}
        num="02"
        tier="DEEP SEQUENCE"
        name="Bi-LSTM + Attention"
        nickname="Si Pembaca Urutan 2 Arah"
        color={PERI}
        feature="Padding 120 token dibaca maju-mundur + lapisan Attention menyorot kata kunci."
        strength="Paham urutan & negasi sambil tetap hemat memori (2,05 MB)."
        tradeoff="Kosa kata terbatas pada data latih lokal (bilstm_vocab)."
        specs="PYTORCH · ZHOU ET AL. (2016) · 2,05 MB"
        live={live}
        delay={380}
      />

      <ModelCard
        x={1276}
        y={284}
        r={-1.4}
        num="03"
        tier="TRANSFORMER SOTA"
        name="DistilBERT"
        nickname="Si Pemaham Sindiran"
        color={TOMATO}
        feature="Tokenisasi sub-kata WordPiece + 6 lapis Self-Attention pralatih fine-tuned."
        strength="Menangkap konteks rumit, slang, & sindiran implisit lintas kalimat."
        tradeoff="Bobot besar (256,1 MB) & latensi lebih tinggi (3,411 ms)."
        specs="HUGGING FACE · SANH ET AL. (2019) · 256,1 MB"
        live={live}
        delay={580}
      />

      <Sparkle x={1770} y={258} size={42} color={BUTTER} live={live} delay={960} />

      <EvidenceBar badge="LANDASAN ARSITEKTUR">
        Bi-LSTM Attention: Zhou et al. (2016, ACL) · DistilBERT: Sanh et al. (2019, NeurIPS EMC²) ·
        Plus Soft-Voting Ensemble di produksi
      </EvidenceBar>
    </Stage>
  );
};

const BenchmarkRule = ({ num, title, desc }: { num: string; title: string; desc: string }) => (
  <div
    style={{
      background: PAPER,
      border: BORDER_SM,
      borderRadius: 20,
      padding: '14px 18px',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      boxShadow: shadow(4),
    }}
  >
    <span
      style={{
        ...MONO,
        fontSize: 16,
        width: 42,
        height: 42,
        borderRadius: '50%',
        background: INK,
        color: CREAM,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none',
      }}
    >
      {num}
    </span>
    <div>
      <div style={{ ...DISPLAY, fontSize: 24 }}>{title}</div>
      <p style={{ ...BODY, fontSize: 19, color: MUTED, marginTop: 2 }}>{desc}</p>
    </div>
  </div>
);

const Slide12FairBenchmark: Page = () => {
  const live = useLive();
  return (
    <Stage note="Protokol Fair Benchmark">
      <Eyebrow n="11" live={live} color={PERI}>
        PROTOKOL FAIR BENCHMARK
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Cara Kami Menguji Ketiga Model Secara Adil &amp; Transparan.
      </Title>

      <div
        style={abs(120, 266, {
          width: 1680,
          height: 214,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          padding: '24px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 120, 32),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 16, color: MUTED }}>
            PEMBAGIAN DATA BERLAPIS (STRATIFIED SPLIT · TOTAL 2.143 ULASAN)
          </span>
          <span
            style={{
              ...MONO,
              fontSize: 15,
              padding: '5px 14px',
              borderRadius: 999,
              background: BUTTER,
              border: `2.5px solid ${INK}`,
            }}
          >
            RANDOM SEED = 42
          </span>
        </div>

        <div
          style={{
            height: 92,
            border: BORDER,
            borderRadius: 22,
            overflow: 'hidden',
            display: 'flex',
            boxShadow: shadow(6),
          }}
        >
          <div
            style={{
              width: '68%',
              background: MINT,
              borderRight: BORDER,
              padding: '0 26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
            }}
          >
            <span style={{ ...NUM, fontSize: 44 }}>1.456 Latih</span>
            <span style={{ ...MONO, fontSize: 16 }}>68% · TRAINING POOL</span>
          </div>
          <div
            style={{
              width: '12%',
              background: BUTTER,
              borderRight: BORDER,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ ...NUM, fontSize: 30 }}>258</span>
            <span style={{ ...MONO, fontSize: 13 }}>12% VAL</span>
          </div>
          <div
            style={{
              width: '20%',
              background: TOMATO,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ ...NUM, fontSize: 34 }}>429 Uji Murni</span>
            <span style={{ ...MONO, fontSize: 13 }}>20% HELD-OUT</span>
          </div>
        </div>
      </div>

      <div
        style={abs(120, 512, {
          width: 820,
          height: 376,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          padding: '28px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 280, 36),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 16, color: MUTED }}>PENYEIMBANG BOBOT KELAS</span>
          <span style={{ ...MONO, fontSize: 15 }}>BALANCED CLASS WEIGHTS</span>
        </div>

        <p style={{ ...BODY, fontSize: 23 }}>
          Karena data timpang (87,35% Civil vs 12,65% Toxic), fungsi <em>loss</em> diberi bobot
          seimbang agar model tidak malas menebak kelas mayoritas saja:
        </p>

        <div style={{ display: 'flex', gap: 20 }}>
          <div
            style={{
              flex: 1,
              background: MINT,
              border: BORDER_SM,
              borderRadius: 24,
              padding: '20px 22px',
              boxShadow: shadow(5),
            }}
          >
            <span style={{ ...MONO, fontSize: 14 }}>KELAS 0 · CIVIL</span>
            <div style={{ ...NUM, fontSize: 66, marginTop: 6 }}>×0,572</div>
            <span style={{ ...BODY, fontSize: 19, fontWeight: 700 }}>1.872 ulasan (87,35%)</span>
          </div>
          <div
            style={{
              flex: 1,
              background: TOMATO,
              border: BORDER_SM,
              borderRadius: 24,
              padding: '20px 22px',
              boxShadow: shadow(5),
            }}
          >
            <span style={{ ...MONO, fontSize: 14 }}>KELAS 1 · TOXIC</span>
            <div style={{ ...NUM, fontSize: 66, marginTop: 6 }}>×3,957</div>
            <span style={{ ...BODY, fontSize: 19, fontWeight: 800 }}>271 ulasan (12,65%)</span>
          </div>
        </div>
      </div>

      <Sticker x={744} y={482} r={7} live={live} delay={950} bg={BUTTER} pad="10px 18px">
        <span style={{ fontSize: 21, fontWeight: 900 }}>6,9× PENALTI!</span>
      </Sticker>

      <div
        style={abs(976, 512, {
          width: 824,
          height: 376,
          boxSizing: 'border-box',
          background: PERI,
          border: BORDER,
          borderRadius: 32,
          boxShadow: shadow(10),
          padding: '26px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 400, 36),
        })}
      >
        <span
          style={{
            ...MONO,
            alignSelf: 'flex-start',
            padding: '6px 14px',
            borderRadius: 999,
            background: INK,
            color: CREAM,
          }}
        >
          3 ATURAN KETAT PENGUJIAN
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <BenchmarkRule
            num="01"
            title="Zero Data Leakage"
            desc="429 data uji (375 Civil, 54 Toxic) dikunci terpisah sejak awal pipeline."
          />
          <BenchmarkRule
            num="02"
            title="Validation Checkpointing"
            desc="Epoch terbaik Bi-LSTM & DistilBERT dipilih lewat Val 258, bukan data uji."
          />
          <BenchmarkRule
            num="03"
            title="Macro F1 Sebagai Wasit Utama"
            desc="Menghukum keras model yang akurasinya tinggi tapi meloloskan ulasan toxic."
          />
        </div>
      </div>

      <EvidenceBar badge="REPRODUCIBILITY">
        Skrip: src/models/train_and_benchmark.py · Stratified 68/12/20 · Bobot kelas [0,572 ; 3,957]
        · Fixed seed = 42
      </EvidenceBar>
    </Stage>
  );
};

const Slide12bMethodologyMath: Page = () => {
  const live = useLive();
  return (
    <Stage note="Bedah Rumus Seed 42, Split 2-Tahap & Bobot Kelas">
      <Eyebrow n="11B" live={live} color={BUTTER}>
        BEDAH RUMUS &amp; REPRODUCIBILITY
      </Eyebrow>
      <Title live={live} size={64} width={1680}>
        Kenapa Seed = 42 &amp; Dari Mana Angka 429, ×3,957, dan Macro F1?
      </Title>

      <div
        style={abs(120, 268, {
          width: 824,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '26px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 120, 32),
        })}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 12,
            borderBottom: `3px dashed ${FAINT}`,
          }}
        >
          <span style={{ ...NUM, fontSize: 26, color: INK }}>01 · SEED = 42 &amp; SPLIT 2-TAHAP</span>
          <span
            style={{
              ...MONO,
              fontSize: 13,
              padding: '4px 12px',
              borderRadius: 999,
              background: BUTTER,
              border: BORDER_SM,
            }}
          >
            STRATIFIED
          </span>
        </div>

        <div
          style={{
            background: CREAM,
            border: BORDER_SM,
            borderRadius: 20,
            padding: '16px 20px',
            boxShadow: shadow(4),
          }}
        >
          <div style={{ ...MONO, fontSize: 14, color: MUTED, marginBottom: 6 }}>
            MENGAPA RANDOM SEED = 42?
          </div>
          <p style={{ ...BODY, fontSize: 18, lineHeight: 1.4, margin: 0 }}>
            Angka <strong>42</strong> bukan nilai ajaib — ia konvensi standar ML untuk{' '}
            <strong>mengunci RNG</strong> (<code>random</code>, <code>numpy</code>,{' '}
            <code>torch</code>, <code>train_test_split</code>) agar urutan acak, inisialisasi bobot,
            dan data uji <strong>100% identik</strong> setiap kali kode dijalankan ulang.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ ...MONO, fontSize: 14, color: MUTED }}>
            PERHITUNGAN SPLIT 2-TAHAP (RASIO TOXIC TETAP ~12,6%)
          </div>
          <div
            style={{
              background: PERI,
              border: BORDER_SM,
              borderRadius: 18,
              padding: '14px 18px',
              fontSize: 17,
              fontWeight: 700,
              color: INK,
            }}
          >
            <strong>Tahap 1 (80 / 20):</strong> 2.143 × 20% = <strong>429 Test</strong> (375 Civil,
            54 Toxic) · Sisa <strong>1.714</strong> (1.497 Civil, 217 Toxic)
          </div>
          <div
            style={{
              background: MINT,
              border: BORDER_SM,
              borderRadius: 18,
              padding: '14px 18px',
              fontSize: 17,
              fontWeight: 700,
              color: INK,
            }}
          >
            <strong>Tahap 2 (85 / 15 dari 1.714):</strong> <strong>1.456 Train</strong> (1.272
            Civil, 184 Toxic) + <strong>258 Val</strong> (225 Civil, 33 Toxic)
          </div>
        </div>
      </div>

      <div
        style={abs(976, 268, {
          width: 824,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '26px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 220, 32),
        })}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 12,
            borderBottom: `3px dashed ${FAINT}`,
          }}
        >
          <span style={{ ...NUM, fontSize: 26, color: INK }}>02 · BOBOT KELAS &amp; MACRO F1</span>
          <span
            style={{
              ...MONO,
              fontSize: 13,
              padding: '4px 12px',
              borderRadius: 999,
              background: TOMATO,
              border: BORDER_SM,
              color: INK,
            }}
          >
            IMBALANCED
          </span>
        </div>

        <div
          style={{
            background: CREAM,
            border: BORDER_SM,
            borderRadius: 20,
            padding: '16px 20px',
            boxShadow: shadow(4),
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ ...MONO, fontSize: 14, color: MUTED }}>
            RUMUS BALANCED CLASS WEIGHT (SKLEARN)
          </div>
          <div style={{ ...NUM, fontSize: 23, color: INK }}>
            w_c = N_train / (2 × N_c)
          </div>
          <div style={{ fontSize: 17, lineHeight: 1.45, color: INK }}>
            • <strong>Civil (N = 1.272):</strong> 1.456 / (2 × 1.272) = <strong>0,572</strong>
            <br />• <strong>Toxic (N = 184):</strong> 1.456 / (2 × 184) = <strong>3,957</strong>{' '}
            (penalti <strong>6,9×</strong> lebih berat)
          </div>
        </div>

        <div
          style={{
            background: BUTTER,
            border: BORDER_SM,
            borderRadius: 20,
            padding: '16px 20px',
            boxShadow: shadow(4),
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ ...MONO, fontSize: 14, color: INK }}>
            RUMUS MACRO F1 (DISTILBERT PADA n = 429)
          </div>
          <div style={{ ...NUM, fontSize: 21, color: INK }}>
            Macro F1 = ½ × (F1_Civil + F1_Toxic)
          </div>
          <div style={{ fontSize: 17, lineHeight: 1.45, color: INK }}>
            • <strong>F1 Civil:</strong> 2×360 / (2×360 + 15 + 9) = <strong>0,9677</strong>
            <br />• <strong>F1 Toxic:</strong> 2×45 / (2×45 + 15 + 9) = <strong>0,7895</strong>
            <br />• <strong>Macro F1:</strong> (0,9677 + 0,7895) / 2 = <strong>0,8786</strong>
          </div>
        </div>
      </div>

      <Sticker x={820} y={232} r={-6} live={live} delay={850} bg={MINT} pad="8px 16px">
        <span style={{ fontSize: 18, fontWeight: 900 }}>100% REPRODUCIBLE</span>
      </Sticker>

      <EvidenceBar badge="TRANSPARANSI RUMUS">
        Semua angka diturunkan langsung dari data latih (1.456) &amp; Confusion Matrix DistilBERT
        (TP=45, TN=360, FP=15, FN=9) · src/models/train_and_benchmark.py
      </EvidenceBar>
    </Stage>
  );
};

const BenchRow = ({
  name,
  badge,
  acc,
  f1,
  latency,
  size,
  fn,
  bg,
  winner = false,
}: {
  name: string;
  badge: string;
  acc: string;
  f1: string;
  latency: string;
  size: string;
  fn: string;
  bg: string;
  winner?: boolean;
}) => (
  <div
    style={{
      height: 112,
      boxSizing: 'border-box',
      background: winner ? TOMATO : CREAM,
      border: BORDER,
      borderRadius: 24,
      boxShadow: shadow(winner ? 8 : 5),
      padding: '0 22px',
      display: 'grid',
      gridTemplateColumns: '295px 125px 135px 135px 120px 100px',
      alignItems: 'center',
      gap: 10,
    }}
  >
    <div>
      <div style={{ ...DISPLAY, fontSize: 27 }}>{name}</div>
      <span
        style={{
          ...MONO,
          fontSize: 13,
          padding: '2px 8px',
          borderRadius: 999,
          background: winner ? BUTTER : bg,
          border: `2px solid ${INK}`,
          display: 'inline-block',
          marginTop: 4,
        }}
      >
        {badge}
      </span>
    </div>
    <span style={{ ...NUM, fontSize: 32 }}>{acc}</span>
    <span style={{ ...NUM, fontSize: 36 }}>{f1}</span>
    <span style={{ ...MONO, fontSize: 17, fontWeight: 700 }}>{latency}</span>
    <span style={{ ...MONO, fontSize: 17, fontWeight: 700 }}>{size}</span>
    <span
      style={{
        ...NUM,
        fontSize: 30,
        textAlign: 'center',
        padding: '6px 0',
        borderRadius: 14,
        background: PAPER,
        border: BORDER_SM,
      }}
    >
      {fn}
    </span>
  </div>
);

const FnDropBar = ({
  label,
  val,
  pctWidth,
  bg,
  live,
  delay,
}: {
  label: string;
  val: string;
  pctWidth: string;
  bg: string;
  live: boolean;
  delay: number;
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <span style={{ ...MONO, fontSize: 15, width: 132, flex: 'none' }}>{label}</span>
    <div
      style={{
        flex: 1,
        height: 40,
        background: CREAM,
        border: BORDER_SM,
        borderRadius: 999,
        overflow: 'hidden',
        padding: 3,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: pctWidth,
          height: '100%',
          background: bg,
          borderRadius: 999,
          border: `2px solid ${INK}`,
          boxSizing: 'border-box',
          ...anim(live, `pm-in-l 780ms ${SNAPPY} ${delay}ms both`),
        }}
      />
    </div>
    <span style={{ ...NUM, fontSize: 30, width: 54, textAlign: 'right' }}>{val}</span>
  </div>
);

const Slide13BenchmarkResults: Page = () => {
  const live = useLive();
  return (
    <Stage note="Hasil Evaluasi & Confusion Matrix">
      <Eyebrow n="12" live={live} color={PERI}>
        HASIL ADU PERFORMA (TEST n = 429)
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        DistilBERT Menang Telak — Tekan Kebocoran Toxic 41 → 9.
      </Title>

      <div
        style={abs(120, 268, {
          width: 1020,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '26px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 120, 32),
        })}
      >
        <div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '295px 125px 135px 135px 120px 100px',
              gap: 10,
              padding: '0 22px 12px',
              borderBottom: `3px dashed ${FAINT}`,
            }}
          >
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>MODEL</span>
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>AKURASI</span>
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>MACRO F1</span>
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>LATENSI</span>
            <span style={{ ...MONO, fontSize: 15, color: MUTED }}>UKURAN</span>
            <span style={{ ...MONO, fontSize: 15, color: MUTED, textAlign: 'center' }}>
              FN LOLOS
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 18 }}>
            <BenchRow
              name="Naive Bayes"
              badge="TERCEPAT · 0,001 MS"
              acc="90,44%"
              f1="0,6681"
              latency="0,001 ms"
              size="0,184 MB"
              fn="41"
              bg={BUTTER}
            />
            <BenchRow
              name="Bi-LSTM + Attn"
              badge="HEMAT · 2,05 MB"
              acc="90,68%"
              f1="0,7847"
              latency="0,509 ms"
              size="2,05 MB"
              fn="21"
              bg={PERI}
            />
            <BenchRow
              name="DistilBERT"
              badge="JUARA AKURASI & F1"
              acc="94,41%"
              f1="0,8786"
              latency="3,411 ms"
              size="256,1 MB"
              fn="9"
              bg={TOMATO}
              winner
            />
          </div>
        </div>

        <div
          style={{
            paddingTop: 16,
            borderTop: `3px dashed ${FAINT}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ ...BODY, fontSize: 22, fontWeight: 700 }}>
            Trade-off jelas: akurasi puncak di <strong>DistilBERT</strong>, efisiensi di{' '}
            <strong>Bi-LSTM</strong>, kecepatan ekstrem di <strong>Naive Bayes</strong>.
          </span>
        </div>
      </div>

      <div
        style={abs(1176, 268, {
          width: 624,
          height: 274,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 30,
          boxShadow: shadow(8),
          padding: '22px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 260, 32),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 15, color: MUTED }}>
            ULASAN TOXIC LOLOS (FALSE NEG)
          </span>
          <span
            style={{
              ...MONO,
              fontSize: 14,
              padding: '4px 10px',
              borderRadius: 999,
              background: MINT,
              border: `2px solid ${INK}`,
            }}
          >
            -78% BOCOR
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FnDropBar
            label="Naive Bayes"
            val="41"
            pctWidth="100%"
            bg={BUTTER}
            live={live}
            delay={340}
          />
          <FnDropBar
            label="Bi-LSTM+Attn"
            val="21"
            pctWidth="52%"
            bg={PERI}
            live={live}
            delay={460}
          />
          <FnDropBar
            label="DistilBERT"
            val="9"
            pctWidth="22%"
            bg={TOMATO}
            live={live}
            delay={580}
          />
        </div>
      </div>

      <div
        style={abs(1176, 566, {
          width: 624,
          height: 322,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 30,
          boxShadow: shadow(8),
          padding: '22px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 380, 32),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 15, color: MUTED }}>
            CONFUSION MATRIX · DISTILBERT (n=429)
          </span>
          <span style={{ ...MONO, fontSize: 14 }}>RECALL 89,67%</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: 14,
            flex: 1,
            marginTop: 14,
          }}
        >
          <div
            style={{
              background: MINT,
              border: BORDER_SM,
              borderRadius: 20,
              padding: '12px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ ...MONO, fontSize: 13 }}>TRUE NEGATIVE (CIVIL BENAR)</span>
            <span style={{ ...NUM, fontSize: 48, marginTop: 2 }}>360</span>
          </div>
          <div
            style={{
              background: BUTTER,
              border: BORDER_SM,
              borderRadius: 20,
              padding: '12px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ ...MONO, fontSize: 13 }}>FALSE POSITIVE (SALAH TUDUH)</span>
            <span style={{ ...NUM, fontSize: 48, marginTop: 2 }}>15</span>
          </div>
          <div
            style={{
              background: PINK,
              border: BORDER_SM,
              borderRadius: 20,
              padding: '12px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ ...MONO, fontSize: 13 }}>FALSE NEGATIVE (TOXIC LOLOS)</span>
            <span style={{ ...NUM, fontSize: 48, marginTop: 2 }}>9</span>
          </div>
          <div
            style={{
              background: TOMATO,
              border: BORDER_SM,
              borderRadius: 20,
              padding: '12px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ ...MONO, fontSize: 13 }}>TRUE POSITIVE (TOXIC TERTANGKAP)</span>
            <span style={{ ...NUM, fontSize: 48, marginTop: 2 }}>45</span>
          </div>
        </div>
      </div>

      <Sparkle x={1114} y={244} size={40} color={BUTTER} live={live} delay={920} />

      <EvidenceBar badge="BUKTI PENGUJIAN">
        Held-out Test n = 429 (375 Civil, 54 Toxic) · DistilBERT Macro P 0,8628 · Macro R 0,8967 ·
        Macro F1 0,8786 · models/benchmark_results.json
      </EvidenceBar>
    </Stage>
  );
};

const Slide13bDistilbertAnalysis: Page = () => {
  const live = useLive();
  const wins = [
    {
      title: 'Self-Attention Menangkap Konteks & Slang',
      desc: 'Menangkap ulasan toxic panjang/tersensor ("this game absolutely trash...", "only idiots everywhere") yang lolos dari Naive Bayes & Bi-LSTM.',
    },
    {
      title: 'Recall Kelas Toxic Tertinggi (83,33%)',
      desc: 'Menangkap 45 dari 54 ulasan toxic (kebocoran turun 41 → 9), mengangkat Toxic F1 menjadi 0,7895 vs 0,3881 (NB) & 0,6226 (Bi-LSTM).',
    },
    {
      title: 'Unggul di Semua Metrik Imbalanced',
      desc: 'Memimpin PR-AUC (0,8523), ROC-AUC (0,9599), dan MCC (0,7587) secara konsisten di held-out test set n = 429.',
    },
  ];
  const losses = [
    {
      title: '9 False Negative: Blindspot Bahasa Indonesia',
      desc: 'Karena distilbert-base-uncased khusus Inggris, umpatan lokal ("game goblok tapi nagih", "GABEN GOBLOK...") lolos dengan probabilitas rendah (0,09–0,18).',
    },
    {
      title: '15 False Positive: Humor & Kritik Konstruktif',
      desc: 'Oksimoron gamer ("Trash and fun games", "worst game if u have job") dan kritik tajam soal MMR masih ikut ter-flag toxic.',
    },
    {
      title: 'Trade-off Latensi & Ukuran Bobot',
      desc: 'Inferensi 3,411 ms/ulasan (256,1 MB) jauh lebih berat dibanding Bi-LSTM (0,509 ms; 2,05 MB) dan Naive Bayes (0,001 ms; 0,184 MB).',
    },
  ];

  return (
    <Stage note="Analisis Keunggulan & Keterbatasan DistilBERT">
      <Eyebrow n="12B" live={live} color={PERI}>
        ERROR ANALYSIS &amp; TRADE-OFF (TEST n = 429)
      </Eyebrow>
      <Title live={live} size={66} width={1680}>
        Mengapa DistilBERT Menang — dan Di Mana Ia Masih Kalah.
      </Title>

      <div
        style={abs(120, 268, {
          width: 816,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '28px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          ...rise(live, 120, 32),
        })}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 14,
            borderBottom: `3px dashed ${FAINT}`,
          }}
        >
          <span style={{ ...NUM, fontSize: 28, color: MINT }}>KENAPA MENANG</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: MUTED }}>Konteks &amp; Recall Toxic</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {wins.map((item) => (
            <div
              key={item.title}
              style={{
                background: 'rgba(22, 163, 74, 0.08)',
                border: `2px solid ${MINT}`,
                borderRadius: 20,
                padding: '18px 22px',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: INK, marginBottom: 6 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 18, lineHeight: 1.4, color: MUTED }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={abs(984, 268, {
          width: 816,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '28px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          ...rise(live, 220, 32),
        })}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 14,
            borderBottom: `3px dashed ${FAINT}`,
          }}
        >
          <span style={{ ...NUM, fontSize: 28, color: TOMATO }}>DI MANA KALAH</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: MUTED }}>Error Nyata &amp; Komputasi</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {losses.map((item) => (
            <div
              key={item.title}
              style={{
                background: 'rgba(239, 68, 68, 0.08)',
                border: `2px solid ${TOMATO}`,
                borderRadius: 20,
                padding: '18px 22px',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: INK, marginBottom: 6 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 18, lineHeight: 1.4, color: MUTED }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <EvidenceBar badge="TEMUAN ERROR ANALYSIS">
        9 FN DistilBERT didominasi ulasan berbahasa Indonesia (model English-only) · 15 FP dipicu
        slang oksimoron &amp; kritik MMR · solusi lanjut: IndoBERT / XLM-RoBERTa.
      </EvidenceBar>
    </Stage>
  );
};

const Slide13dStatFormulas: Page = () => {
  const live = useLive();
  const cards = [
    {
      num: '01',
      title: "McNemar's Test (Exact + χ²)",
      badge: 'UJI SIGNIFIKANSI',
      bg: MINT,
      formula: 'χ² = (|n₁₀ − n₀₁| − 1)² / (n₁₀ + n₀₁)',
      desc: 'Membandingkan dua model pada 429 data uji yang sama persis lewat pasangan discordant (satu benar, satu salah).',
      example:
        'DistilBERT vs NB: n₁₀ = 32, n₀₁ = 15 → χ² = (17 − 1)² / 47 = 5,45 · p_exact = 0,0186 (< 0,05)',
    },
    {
      num: '02',
      title: 'Paired Bootstrap 95% CI',
      badge: '2.000 RESAMPLE',
      bg: BUTTER,
      formula: 'ΔF1_b = MacroF1_A(S_b) − MacroF1_B(S_b)',
      desc: 'Mengambil 429 sampel secara acak with replacement sebanyak 2.000× lalu mengambil persentil 2,5%–97,5%.',
      example:
        'DistilBERT vs NB: ΔF1 = +0,2100 · CI [0,124 ; 0,296] tidak melewati 0 → unggul konsisten (p < 0,001)',
    },
    {
      num: '03',
      title: 'PR-AUC (Average Precision)',
      badge: 'DATA TIMPANG',
      bg: PERI,
      formula: 'AP = Σ (R_k − R_{k−1}) × P_k',
      desc: 'Luas di bawah kurva Precision–Recall kelas Toxic di seluruh threshold probabilitas; jauh lebih jujur dari Accuracy.',
      example:
        'DistilBERT = 0,8523 vs Bi-LSTM 0,7331 & NB 0,6937 (baseline tebak acak hanya 0,126)',
    },
    {
      num: '04',
      title: 'MCC (Matthews Correlation)',
      badge: 'SEMUA 4 SEL CM',
      bg: TOMATO,
      formula: '(TP·TN − FP·FN) / √[(TP+FP)(TP+FN)(TN+FP)(TN+FN)]',
      desc: 'Rentang −1 sampai +1; bernilai tinggi hanya jika keempat sel Confusion Matrix (TP, TN, FP, FN) sama-sama bagus.',
      example:
        'DistilBERT: (45×360 − 15×9) / √(60×54×375×369) = 16.065 / 21.174,5 = 0,7587',
    },
  ];

  return (
    <Stage note="Cara Kerja 4 Uji Statistik & Metrik Imbalanced">
      <Eyebrow n="12C" live={live} color={PERI}>
        CARA HITUNG UJI STATISTIK &amp; METRIK IMBALANCED
      </Eyebrow>
      <Title live={live} size={64} width={1680}>
        4 Rumus Kunci untuk Membuktikan Model Unggul Bukan Kebetulan.
      </Title>

      <div
        style={abs(120, 268, {
          width: 1680,
          height: 620,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 24,
          ...rise(live, 120, 32),
        })}
      >
        {cards.map((c) => (
          <div
            key={c.num}
            style={{
              background: PAPER,
              border: BORDER,
              borderRadius: 30,
              boxShadow: shadow(8),
              padding: '22px 26px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    ...NUM,
                    fontSize: 20,
                    padding: '4px 12px',
                    borderRadius: 12,
                    background: c.bg,
                    border: BORDER_SM,
                    color: INK,
                  }}
                >
                  {c.num}
                </span>
                <span style={{ fontSize: 23, fontWeight: 900, color: INK }}>{c.title}</span>
              </div>
              <span style={{ ...MONO, fontSize: 13, color: MUTED }}>{c.badge}</span>
            </div>

            <div
              style={{
                background: CREAM,
                border: BORDER_SM,
                borderRadius: 14,
                padding: '10px 14px',
                ...MONO,
                fontSize: 16,
                fontWeight: 800,
                color: INK,
              }}
            >
              {c.formula}
            </div>

            <p style={{ ...BODY, fontSize: 17, lineHeight: 1.38, margin: 0, color: MUTED }}>
              {c.desc}
            </p>

            <div
              style={{
                background: 'rgba(21, 19, 19, 0.05)',
                borderLeft: `5px solid ${INK}`,
                borderRadius: '0 10px 10px 0',
                padding: '8px 12px',
                fontSize: 15,
                fontWeight: 700,
                color: INK,
              }}
            >
              {c.example}
            </div>
          </div>
        ))}
      </div>

      <EvidenceBar badge="METODOLOGI VALIDASI">
        Semua uji dihitung pada held-out test set yang sama (n = 429, seed = 42) sebelum ditarik
        kesimpulan komparasi di slide berikutnya.
      </EvidenceBar>
    </Stage>
  );
};

const Slide13cStatisticalTests: Page = () => {
  const live = useLive();
  const mcnemarRows = [
    {
      pair: 'DistilBERT vs Naive Bayes',
      winLose: '32 menang · 15 kalah',
      chi2: '5,45',
      pExact: '0,0186',
      deltaF1: '+0,2100',
      ci: '[0,124 ; 0,296]',
      sig: true,
    },
    {
      pair: 'DistilBERT vs Bi-LSTM',
      winLose: '29 menang · 13 kalah',
      chi2: '5,36',
      pExact: '0,0195',
      deltaF1: '+0,0943',
      ci: '[0,029 ; 0,161]',
      sig: true,
    },
    {
      pair: 'Bi-LSTM vs Naive Bayes',
      winLose: '21 menang · 20 kalah',
      chi2: '0,00',
      pExact: '1,0000',
      deltaF1: '+0,1166',
      ci: 'tukar FP ↔ Recall',
      sig: false,
    },
  ];
  const aucRows = [
    {
      model: 'Naive Bayes',
      toxicF1: '0,3881',
      prAuc: '0,6937',
      rocAuc: '0,8873',
      mcc: '0,4658',
      f1Ci: '[0,588 ; 0,744]',
      best: false,
    },
    {
      model: 'Bi-LSTM + Attn',
      toxicF1: '0,6226',
      prAuc: '0,7331',
      rocAuc: '0,9171',
      mcc: '0,5696',
      f1Ci: '[0,720 ; 0,842]',
      best: false,
    },
    {
      model: 'DistilBERT',
      toxicF1: '0,7895',
      prAuc: '0,8523',
      rocAuc: '0,9599',
      mcc: '0,7587',
      f1Ci: '[0,827 ; 0,920]',
      best: true,
    },
  ];

  return (
    <Stage note="Uji Signifikansi Statistik & Metrik Imbalanced">
      <Eyebrow n="12D" live={live} color={PERI}>
        UJI SIGNIFIKANSI STATISTIK &amp; IMBALANCED METRICS (n = 429)
      </Eyebrow>
      <Title live={live} size={64} width={1680}>
        Keunggulan DistilBERT Terbukti Signifikan Secara Statistik (p &lt; 0,05).
      </Title>

      <div
        style={abs(120, 268, {
          width: 836,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '26px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          ...rise(live, 120, 32),
        })}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 12,
            borderBottom: `3px dashed ${FAINT}`,
          }}
        >
          <span style={{ ...NUM, fontSize: 26, color: INK }}>MCNEMAR&apos;S TEST &amp; BOOTSTRAP</span>
          <span style={{ fontSize: 17, fontWeight: 700, color: MUTED }}>2.000 resample · α = 0,05</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mcnemarRows.map((row) => (
            <div
              key={row.pair}
              style={{
                background: row.sig ? 'rgba(126, 221, 176, 0.16)' : 'rgba(21, 19, 19, 0.04)',
                border: `2.5px solid ${row.sig ? INK : FAINT}`,
                borderRadius: 20,
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: INK }}>{row.pair}</span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: row.sig ? MINT : BUTTER,
                    border: `2px solid ${INK}`,
                    color: INK,
                  }}
                >
                  {row.sig ? `SIGNIFIKAN (p = ${row.pExact})` : `p = ${row.pExact}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, color: MUTED }}>
                <span>Discordant: {row.winLose} (χ² = {row.chi2})</span>
                <span style={{ fontWeight: 700, color: INK }}>
                  ΔMacro-F1 {row.deltaF1} · 95% CI {row.ci}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={abs(980, 268, {
          width: 820,
          height: 620,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '26px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 220, 32),
        })}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 12,
              borderBottom: `3px dashed ${FAINT}`,
              marginBottom: 16,
            }}
          >
            <span style={{ ...NUM, fontSize: 26, color: INK }}>METRIK IMBALANCED &amp; 95% CI</span>
            <span style={{ fontSize: 17, fontWeight: 700, color: MUTED }}>Kelas Toxic (12,6%)</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.45fr 0.85fr 0.85fr 0.9fr 0.75fr 1.25fr',
              gap: 8,
              padding: '0 14px 10px',
              fontSize: 14,
              fontWeight: 800,
              color: MUTED,
              boxSizing: 'border-box',
            }}
          >
            <span>MODEL</span>
            <span style={{ textAlign: 'right' }}>TOXIC F1</span>
            <span style={{ textAlign: 'right' }}>PR-AUC</span>
            <span style={{ textAlign: 'right' }}>ROC-AUC</span>
            <span style={{ textAlign: 'right' }}>MCC</span>
            <span style={{ textAlign: 'right' }}>F1 95% CI</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {aucRows.map((r) => (
              <div
                key={r.model}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.45fr 0.85fr 0.85fr 0.9fr 0.75fr 1.25fr',
                  gap: 8,
                  alignItems: 'center',
                  padding: '15px 14px',
                  borderRadius: 18,
                  background: r.best ? MINT : 'rgba(21, 19, 19, 0.04)',
                  border: r.best ? BORDER_SM : `2px solid ${FAINT}`,
                  fontSize: 17,
                  fontWeight: r.best ? 800 : 700,
                  color: INK,
                  boxSizing: 'border-box',
                }}
              >
                <span style={{ whiteSpace: 'nowrap' }}>{r.model}</span>
                <span style={{ ...NUM, fontSize: 17, textAlign: 'right' }}>{r.toxicF1}</span>
                <span style={{ ...NUM, fontSize: 17, textAlign: 'right' }}>{r.prAuc}</span>
                <span style={{ ...NUM, fontSize: 17, textAlign: 'right' }}>{r.rocAuc}</span>
                <span style={{ ...NUM, fontSize: 17, textAlign: 'right' }}>{r.mcc}</span>
                <span style={{ fontSize: 14, fontWeight: 700, textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {r.f1Ci}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            background: BUTTER,
            border: BORDER_SM,
            borderRadius: 20,
            padding: '16px 20px',
            fontSize: 18,
            lineHeight: 1.45,
            color: INK,
            fontWeight: 600,
          }}
        >
          <strong>Kesimpulan Statistik:</strong> DistilBERT unggul signifikan atas Naive Bayes
          (McNemar <em>p</em> = 0,0186; Bootstrap <em>p</em> &lt; 0,001) maupun Bi-LSTM (McNemar{' '}
          <em>p</em> = 0,0195; Bootstrap <em>p</em> = 0,003), dengan PR-AUC tertinggi 0,8523 dan
          MCC 0,7587.
        </div>
      </div>

      <EvidenceBar badge="VALIDASI STATISTIK">
        Uji langsung pada held-out test set n = 429 (seed=42) · McNemar exact two-sided test +
        Paired Bootstrap 2.000 resample · PR-AUC &amp; MCC khusus data imbalanced.
      </EvidenceBar>
    </Stage>
  );
};

const ArchBox = ({
  tag,
  title,
  desc,
  bg,
}: {
  tag: string;
  title: string;
  desc: string;
  bg: string;
}) => (
  <div
    style={{
      flex: 1,
      height: 122,
      background: bg,
      border: BORDER_SM,
      borderRadius: 22,
      boxShadow: shadow(5),
      padding: '14px 20px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: 4,
    }}
  >
    <span style={{ ...MONO, fontSize: 13 }}>{tag}</span>
    <div style={{ ...DISPLAY, fontSize: 27 }}>{title}</div>
    <p style={{ ...BODY, fontSize: 18, fontWeight: 600 }}>{desc}</p>
  </div>
);

const WebFeatureCard = ({
  num,
  title,
  desc,
  badge,
  bg = PAPER,
  badgeBg,
  live,
  delay,
}: {
  num: string;
  title: string;
  desc: string;
  badge: string;
  bg?: string;
  badgeBg: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      background: bg,
      border: BORDER,
      borderRadius: 28,
      boxShadow: shadow(8),
      padding: '22px 26px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      ...rise(live, delay, 28),
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span
        style={{
          ...MONO,
          fontSize: 15,
          padding: '5px 12px',
          borderRadius: 999,
          background: badgeBg,
          border: `2.5px solid ${INK}`,
        }}
      >
        {badge}
      </span>
      <span style={{ ...NUM, fontSize: 30 }}>{num}</span>
    </div>
    <div>
      <div style={{ ...DISPLAY, fontSize: 31 }}>{title}</div>
      <p style={{ ...BODY, fontSize: 21, marginTop: 6, color: bg === TOMATO ? INK : MUTED }}>
        {desc}
      </p>
    </div>
  </div>
);

const Slide14WebArchitecture: Page = () => {
  const live = useLive();
  return (
    <Stage note="Implementasi Website SteamGuard">
      <Eyebrow n="13" live={live} color={TOMATO}>
        IMPLEMENTASI WEBSITE PUBLIK
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Dari Kode Python Menjadi Website Interaktif SteamGuard.
      </Title>

      <div
        style={abs(120, 266, {
          width: 1680,
          height: 174,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 30,
          boxShadow: shadow(10),
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          ...rise(live, 120, 28),
        })}
      >
        <ArchBox
          tag="LAPISAN DATA & MODEL"
          title="Parquet + 3 Bobot AI"
          desc="dota2_processed.parquet · .joblib · .pt · .safetensors"
          bg={BUTTER}
        />
        <span style={{ ...DISPLAY, fontSize: 38 }}>→</span>
        <ArchBox
          tag="BACKEND REST API"
          title="FastAPI + Pydantic v2"
          desc="/api/v1/overview · /reviews · /predict (4-Engine)"
          bg={PERI}
        />
        <span style={{ ...DISPLAY, fontSize: 38 }}>→</span>
        <ArchBox
          tag="FRONTEND PUBLIK"
          title="Next.js 16 + Tailwind v4"
          desc="Editorial Telemetry Dashboard & Live Simulator"
          bg={MINT}
        />
      </div>

      <div
        style={abs(120, 468, {
          width: 1680,
          height: 420,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 24,
        })}
      >
        <WebFeatureCard
          num="01"
          badge="TAB RINGKASAN AWAM"
          badgeBg={BUTTER}
          title="Indeks Komunitas & Grafik Playtime"
          desc="Menampilkan Community Toxicity Index, Beginner Barrier 94,7/100, 4 Kuadran Sentimen, dan tren toksisitas lintas jam main."
          live={live}
          delay={240}
        />
        <WebFeatureCard
          num="02"
          badge="VISUALISASI & BENCHMARK"
          badgeBg={MINT}
          title="Word Cloud & Model Evaluation Arena"
          desc="Membandingkan kata dominan (overall vs toxic/civil) berdampingan dengan tabel akurasi, Macro F1, latensi, & ukuran model."
          live={live}
          delay={340}
        />
        <WebFeatureCard
          num="03"
          badge="TRANSPARANSI DATA"
          badgeBg={PERI}
          title="Arsip Bukti 2.143 Ulasan + Unduh CSV/Parquet"
          desc="Telusuri setiap ulasan dengan filter bahasa/kuadran/tier, klik langsung tautan asli Steam, dan ekspor dataset siap pakai."
          live={live}
          delay={440}
        />
        <WebFeatureCard
          num="04"
          badge="FITUR UNGGULAN · 4-ENGINE"
          badgeBg={BUTTER}
          bg={TOMATO}
          title="Simulator Uji Ulasan Langsung + Ensemble"
          desc="Uji kalimat bebas (EN/ID) secara real-time memakai Naive Bayes, Bi-LSTM, DistilBERT, atau Soft-Voting Ensemble gabungan."
          live={live}
          delay={540}
        />
      </div>

      <Sticker x={1524} y={436} r={5} live={live} delay={960} bg={BUTTER} pad="8px 18px">
        <span style={{ fontSize: 20, fontWeight: 900 }}>SIAP DEMO LIVE!</span>
      </Sticker>

      <EvidenceBar badge="STACK PRODUKSI">
        FastAPI (src/api/main.py, schemas.py) + Next.js 16 (frontend/) · Endpoint Swagger aktif di
        /docs · Soft-Voting Ensemble
      </EvidenceBar>
    </Stage>
  );
};

const WrapUpColumn = ({
  num,
  header,
  accent,
  item1Tag,
  item1Text,
  item2Tag,
  item2Text,
  item3Tag,
  item3Text,
  live,
  delay,
}: {
  num: string;
  header: string;
  accent: string;
  item1Tag: string;
  item1Text: string;
  item2Tag: string;
  item2Text: string;
  item3Tag: string;
  item3Text: string;
  live: boolean;
  delay: number;
}) => (
  <div
    style={{
      height: 620,
      boxSizing: 'border-box',
      background: PAPER,
      border: BORDER,
      borderRadius: 32,
      boxShadow: shadow(10),
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      ...rise(live, delay, 36),
    }}
  >
    <div
      style={{
        height: 70,
        background: accent,
        borderBottom: BORDER,
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <span style={{ ...DISPLAY, fontSize: 28 }}>{header}</span>
      <span
        style={{
          ...MONO,
          fontSize: 15,
          padding: '5px 12px',
          borderRadius: 999,
          background: INK,
          color: CREAM,
        }}
      >
        {num}
      </span>
    </div>

    <div
      style={{
        flex: 1,
        padding: '22px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 14,
      }}
    >
      <div
        style={{
          background: CREAM,
          border: BORDER_SM,
          borderRadius: 20,
          padding: '14px 18px',
        }}
      >
        <span style={{ ...MONO, fontSize: 14, color: MUTED }}>{item1Tag}</span>
        <p style={{ ...BODY, fontSize: 21, fontWeight: 600, marginTop: 6, lineHeight: 1.28 }}>
          {item1Text}
        </p>
      </div>
      <div
        style={{
          background: CREAM,
          border: BORDER_SM,
          borderRadius: 20,
          padding: '14px 18px',
        }}
      >
        <span style={{ ...MONO, fontSize: 14, color: MUTED }}>{item2Tag}</span>
        <p style={{ ...BODY, fontSize: 21, fontWeight: 600, marginTop: 6, lineHeight: 1.28 }}>
          {item2Text}
        </p>
      </div>
      <div
        style={{
          background: CREAM,
          border: BORDER_SM,
          borderRadius: 20,
          padding: '14px 18px',
        }}
      >
        <span style={{ ...MONO, fontSize: 14, color: MUTED }}>{item3Tag}</span>
        <p style={{ ...BODY, fontSize: 21, fontWeight: 600, marginTop: 6, lineHeight: 1.28 }}>
          {item3Text}
        </p>
      </div>
    </div>
  </div>
);

const Slide15Conclusion: Page = () => {
  const live = useLive();
  return (
    <Stage note="Kesimpulan, Keterbatasan & Saran">
      <Eyebrow n="14" live={live} color={TOMATO}>
        KESIMPULAN, KETERBATASAN &amp; SARAN
      </Eyebrow>
      <Title live={live} size={72} width={1680}>
        Menjawab 3 Rumusan Masalah &amp; Langkah Selanjutnya.
      </Title>

      <div
        style={abs(120, 268, {
          width: 1680,
          display: 'grid',
          gridTemplateColumns: '1.12fr 0.94fr 0.94fr',
          gap: 24,
        })}
      >
        <WrapUpColumn
          num="01"
          header="Kesimpulan (RQ1–RQ3)"
          accent={MINT}
          item1Tag="JAWABAN RQ1 · PARADOKS RATING"
          item1Text="Rating 71,58% positif menyamarkan 94,7% peringatan keras bagi pemula & 6,78% jempol Toxic-Positive."
          item2Tag="JAWABAN RQ2 · PIPELINE TEKS"
          item2Text="Preprocess menyaring 4.002 → 2.143 ulasan EN/ID bersih dengan aturan negasi 2-token anti salah label."
          item3Tag="JAWABAN RQ3 · PEMENANG AI"
          item3Text="DistilBERT terbaik (Akurasi 94,41%, Macro F1 0,8786, FN 41→9); Bi-LSTM unggul ramping (2,05 MB)."
          live={live}
          delay={160}
        />

        <WrapUpColumn
          num="02"
          header="Keterbatasan"
          accent={BUTTER}
          item1Tag="BATAS WEAK SUPERVISION"
          item1Text="Pelabelan awal berbasis kamus masih dapat tertipu sarkasme berlapis tanpa kata umpatan eksplisit."
          item2Tag="BEBAN MEMORI TRANSFORMER"
          item2Text="DistilBERT berukuran 256,1 MB — jauh lebih berat dibanding Bi-LSTM (2,05 MB) untuk server kecil."
          item3Tag="RUANG LINGKUP DATA"
          item3Text="Analisis berfokus pada ulasan teks toko Steam EN/ID, belum mencakup in-game chat atau voice."
          live={live}
          delay={320}
        />

        <WrapUpColumn
          num="03"
          header="Saran Lanjut"
          accent={PERI}
          item1Tag="GOLD STANDARD · COHEN'S KAPPA"
          item1Text="Lakukan anotasi manual 250 sampel oleh 2 penilai lewat skrip gold_standard.py yang sudah tersedia."
          item2Tag="KOMPRESI MODEL PRODUKSI"
          item2Text="Terapkan kuantisasi INT8 / ekspor ONNX pada DistilBERT agar ukuran dan latensi inferensi turun drastis."
          item3Tag="EKSPANSI LINTAS GAME"
          item3Text="Replikasi pipeline SteamGuard pada game kompetitif lain (CS2, Apex, LoL) sebagai indeks lintas komunitas."
          live={live}
          delay={480}
        />
      </div>

      <Sparkle x={1766} y={244} size={40} color={TOMATO} live={live} delay={860} />

      <EvidenceBar badge="SIAP VALIDASI LANJUT">
        Skrip evaluasi manual sudah tersedia: python3 src/models/gold_standard.py --export /
        --evaluate (250 sampel blind-test)
      </EvidenceBar>
    </Stage>
  );
};

const RefRow = ({
  num,
  authors,
  title,
  venue,
  badgeBg,
}: {
  num: string;
  authors: string;
  title: string;
  venue: string;
  badgeBg: string;
}) => (
  <div
    style={{
      height: 102,
      boxSizing: 'border-box',
      background: CREAM,
      border: BORDER_SM,
      borderRadius: 20,
      padding: '12px 18px',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      boxShadow: shadow(4),
    }}
  >
    <span
      style={{
        ...MONO,
        fontSize: 16,
        width: 44,
        height: 44,
        borderRadius: 14,
        background: badgeBg,
        border: `2.5px solid ${INK}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none',
      }}
    >
      {num}
    </span>
    <div style={{ minWidth: 0 }}>
      <div style={{ ...BODY, fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
        {authors} <span style={{ fontWeight: 500, fontStyle: 'italic' }}>{title}</span>
      </div>
      <div style={{ ...MONO, fontSize: 14, color: MUTED, marginTop: 4 }}>{venue}</div>
    </div>
  </div>
);

const Slide16ReferencesClosing: Page = () => {
  const live = useLive();
  return (
    <Stage footer={false}>
      <Eyebrow n="15" live={live} color={TOMATO}>
        DAFTAR PUSTAKA &amp; PENUTUP
      </Eyebrow>
      <Title live={live} size={72} width={1060}>
        Daftar Pustaka Ilmiah &amp; Repositori.
      </Title>

      <div
        style={abs(120, 266, {
          width: 1060,
          height: 676,
          boxSizing: 'border-box',
          background: PAPER,
          border: BORDER,
          borderRadius: 34,
          boxShadow: shadow(10),
          padding: '24px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...rise(live, 140, 32),
        })}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...MONO, fontSize: 16, color: MUTED }}>
            5 PAPER RUJUKAN UTAMA (OPEN-ACCESS &amp; PEER-REVIEWED)
          </span>
          <span style={{ ...MONO, fontSize: 15 }}>2016 – 2024</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <RefRow
            num="01"
            badgeBg={BUTTER}
            authors="Lin, D., Bezemer, C.-P., Zou, Y., & Hassan, A. E. (2019)."
            title="An empirical study of game reviews on the Steam platform."
            venue="Empirical Software Engineering (EMSE), 24, 170–207"
          />
          <RefRow
            num="02"
            badgeBg={PINK}
            authors="Weld, H., Huang, G., Lee, J., Zhang, T., et al. (2021)."
            title="CONDA: A Contextual Dual-Annotated Dataset for In-Game Toxicity Understanding and Detection."
            venue="Findings of ACL-IJCNLP 2021"
          />
          <RefRow
            num="03"
            badgeBg={MINT}
            authors="Wijkstra, M., Rogers, K., Mandryk, R. L., Veltkamp, R. C., & Frommel, J. (2024)."
            title="Help, My Game Is Toxic! A Taxonomy of Toxicity and Harassment in Multiplayer Games."
            venue="Proceedings of ACM CHI 2024"
          />
          <RefRow
            num="04"
            badgeBg={PERI}
            authors="Zhou, P., Shi, W., Tian, J., Qi, Z., Li, B., Hao, H., & Xu, B. (2016)."
            title="Attention-Based Bidirectional Long Short-Term Memory Networks for Relation Classification."
            venue="Proceedings of ACL 2016"
          />
          <RefRow
            num="05"
            badgeBg={TOMATO}
            authors="Sanh, V., Debut, L., Chaumond, J., & Wolf, T. (2019)."
            title="DistilBERT, a distilled version of BERT: smaller, faster, cheaper and lighter."
            venue="NeurIPS EMC² Workshop · arXiv:1910.01108"
          />
        </div>
      </div>

      <div
        style={abs(1220, 128, {
          width: 580,
          height: 814,
          boxSizing: 'border-box',
          background: TOMATO,
          border: BORDER,
          borderRadius: 48,
          boxShadow: shadow(12),
          padding: '44px 40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'center',
          ...rise(live, 220, 48),
        })}
      >
        <span
          style={{
            ...MONO,
            padding: '8px 18px',
            borderRadius: 999,
            background: INK,
            color: CREAM,
          }}
        >
          STEAMGUARD · DOTA 2
        </span>

        <div style={anim(live, 'pm-bob 3.4s ease-in-out 700ms infinite')}>
          <Mark size={164} />
        </div>

        <div>
          <h3 style={{ ...DISPLAY, fontSize: 96, lineHeight: 0.94 }}>
            Terima
            <br />
            Kasih!
          </h3>
          <p style={{ ...BODY, fontSize: 26, fontWeight: 700, marginTop: 18 }}>
            Siap lanjut ke Demo Live Website SteamGuard &amp; Sesi Tanya Jawab.
          </p>
        </div>

        <div
          style={{
            width: '100%',
            background: PAPER,
            border: BORDER_SM,
            borderRadius: 24,
            padding: '16px 20px',
            boxSizing: 'border-box',
            boxShadow: shadow(6),
          }}
        >
          <span style={{ ...MONO, fontSize: 13, color: MUTED }}>REPOSITORI PROYEK GITHUB</span>
          <div
            style={{
              ...MONO,
              fontSize: 17,
              textTransform: 'none',
              fontWeight: 700,
              marginTop: 6,
              color: INK,
            }}
          >
            github.com/fritzuu/dota2-sentiment-analysis
          </div>
        </div>
      </div>

      <Sticker x={1152} y={108} r={-8} live={live} delay={900} bg={BUTTER} pad="12px 22px">
        <span style={{ fontSize: 24, fontWeight: 900 }}>SESI Q&amp;A!</span>
      </Sticker>
      <Sparkle x={1768} y={100} size={46} color={BUTTER} live={live} delay={1050} />
      <Sparkle x={1192} y={892} size={36} color={MINT} live={live} delay={1180} />

      <span style={{ ...MONO, ...abs(120, 984), color: MUTED }}>
        STEAMGUARD · ANALISIS SENTIMEN &amp; TOKSISITAS DOTA 2 · 16 / 16
      </span>
    </Stage>
  );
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
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

export const meta: SlideMeta = {
  title: 'SteamGuard — Analisis Toksisitas Ulasan Dota 2',
  createdAt: '2026-12-07T02:37:19.932Z',
  theme: 'pommi',
};

export const notes: (string | undefined)[] = [
  `[PEMBUKA]
Selamat pagi/siang Bapak/Ibu dosen penguji dan teman-teman sekalian.
Perkenalkan, kami dari tim pengembang SteamGuard. Hari ini kami akan membongkar satu paradoks menarik di dunia game kompetitif, khususnya Dota 2 di platform Steam.
Kalau kita lihat di halaman toko Steam, Dota 2 punya rating yang terlihat meyakinkan: 71,58% ulasan memberi jempol positif. Tapi faktanya, dari ulasan yang membahas pengalaman pemula, 94,7% justru berisi peringatan keras agar pemain baru berhati-hati.
Kami akan memaparkan alur penelitian ini secara runtut — dari latar belakang & batasan, penambangan data, temuan komunitas, adu 3 model AI, hingga demo website publik SteamGuard.`,
  `[LATAR BELAKANG]
Bayangkan Anda seorang pemain awam yang melihat Dota 2 di Steam. Rating positifnya 71,58% — 1.534 dari 2.143 ulasan memberi jempol naik. Secara sekilas, game ini tampak ramah.
Namun ketika kami membedah isi teks ulasannya, muncul realitas yang sangat kontras: dari 95 ulasan yang secara eksplisit membicarakan pengalaman pemula, 90 di antaranya atau 94,7% justru memperingatkan soal intimidasi tim dan maraknya akun smurf.
Temuan ini sejalan dengan riset Lin et al. (2019) tentang bias ulasan Steam serta taksonomi toksisitas game multiplayer dari Wijkstra et al. (2024). Artinya, skor rekomendasi biner saja tidak cukup melindungi pemain baru.`,
  `[RUMUSAN MASALAH, TUJUAN & MANFAAT]
Dari fenomena itu, kami merumuskan tiga pertanyaan utama penelitian.
Pertama, seberapa besar celah antara jempol positif Steam dengan keluhan toksisitas dan hambatan pemula?
Kedua, bagaimana merancang alur pembersihan teks yang tahan terhadap slang gamer Inggris-Indonesia serta kalimat negasi seperti 'tidak toxic'?
Ketiga, dari tiga keluarga model AI — Naive Bayes, Bi-LSTM dengan Attention, dan DistilBERT — mana yang paling andal pada data timpang?
Tujuan kami jelas: mengukur indeks komunitas secara objektif dan menghadirkan rujukan teknis moderasi teks game, merujuk karya Weld et al. (2021), sekaligus memberi panduan jujur bagi pemain awam.`,
  `[BATASAN MASALAH & PETA PROYEK]
Agar penelitian ini fokus dan terukur, kami menetapkan empat batasan ruang lingkup.
Pertama, objek data kami adalah ulasan toko Steam Dota 2 AppID 570 — bukan in-game chat langsung — dari 4.002 ulasan mentah menjadi 2.143 ulasan bersih.
Kedua, bahasa difokuskan pada Inggris dan Indonesia sesuai kamus slang dan tokenizer.
Ketiga, metode membandingkan tiga keluarga model plus ensemble.
Keempat, pelabelan memakai weak supervision berbasis leksikon dengan aturan negasi, dilengkapi templat uji manual 250 sampel.
Di bagian bawah ini terlihat peta perjalanan proyek dari awal hingga website publik. Selanjutnya kita masuk ke tahap penambangan dan pembersihan data.`,
  `[SCRAPING STEAM API]
Sekarang mari kita lihat bagaimana data nyata dikumpulkan langsung dari Steam lewat skrip steam_scraper.py.
Kami mengakses endpoint JSON resmi Steam, yaitu /ajaxappreviews/570, dengan paginasi estafet memakai parameter cursor — 100 ulasan per permintaan — dan mengecek recommendation_id supaya tidak ada ulasan ganda.
Selain teks ulasan, kami mengekstrak menit bermain lalu mengonversinya menjadi jam bermain agar bisa dibandingkan antara pemula dan veteran. Tidak lupa, setiap baris otomatis dibuatkan tautan bukti asli ke profil Steam penulisnya. Hasil akhirnya adalah 4.002 ulasan mentah siap saring.`,
  `[PEMBERSIHAN TEKS & NEGASI]
Data mentah 4.002 ulasan tadi penuh 'sampah' visual — mulai dari tag BBCode Steam, tautan URL, hingga gambar ASCII copypasta.
Di skrip preprocess.py, kami menjalankan tiga tahap penyaringan. Pertama, membersihkan seluruh artefak format. Kedua, memfilter khusus Bahasa Inggris dan Indonesia agar sesuai Batasan Masalah, sehingga tersisa 2.143 ulasan bersih: 1.809 Inggris dan 334 Indonesia.
Ketiga, kami memasang penjaga negasi 2-token. Lihat contoh di bawah: saat pemain menulis 'tidak toxic', sistem tidak langsung menuduhnya kasar, melainkan mendeteksi kata sanggahan 'tidak' dan tetap melabelinya Civil.`,
  `[WORD CLOUD]
Setelah data bersih, kita bisa langsung melihat 'suara kolektif' pemain lewat peta kata atau Word Cloud ini.
Di sebelah kiri adalah kata-kata paling sering muncul dari seluruh 2.143 ulasan: selain 'dota' dan 'match', kata 'life', 'players', 'hours', dan 'team' muncul sangat besar — menunjukkan betapa intensnya keterikatan emosional pemain.
Saat kita belah di kanan antara ulasan kasar dan ramah, polanya kontras sekali: ulasan kasar dipenuhi kata 'players', 'toxic', 'system', 'bots', 'hate', dan 'trash'. Artinya, sumber stres utama pemain adalah perilaku sesama pemain.
Mari kita bedah lebih dalam pemetaan komunitas dan fenomena unik di baliknya.`,
  `[3 SUDUT PANDANG & 4 KUADRAN]
Agar tidak terjebak angka rata-rata, kami memetakan setiap satu ulasan lewat tiga sudut pandang sekaligus: status toksisitas, sikap terhadap pemula, dan matriks 4 kuadran sentimen.
Perhatikan kotak oranye-merah di kanan atas: itulah fenomena Toxic-Positive Bias. Ada 104 ulasan — atau 6,78% dari seluruh jempol positif Steam — yang tetap menekan tombol 'Recommended', tetapi isi kalimatnya mengeluhkan komunitas yang kasar, penuh amarah, atau merusak kesehatan mental.
Inilah alasan mengapa calon pemain awam sering kaget saat terjun ke pertandingan pertama mereka.`,
  `[JAM BERMAIN VS TOKSISITAS]
Lalu kami bertanya: apakah makin lama seseorang bermain, ia makin kebal atau justru makin sering mengeluh?
Grafik di kiri menjawab tegas. Pada pemain baru di bawah 50 jam, tingkat toksisitas ulasan ada di 7,31%. Angka itu naik tajam pada tier menengah hingga menyentuh 16,25% pada Veteran di atas 2.000 jam — lebih dari dua kali lipat! Pola ini selaras dengan studi Lin et al. (2019).
Di sebelah kanan adalah tiga bukti kutipan asli lengkap dengan tautan Steam: seorang veteran 11.686 jam menulis 'ruined my life, would queue again' dan pemain Indonesia 7.951 jam mengumpat sambil tetap menekan jempol Recommended — fenomena khas love-hate relationship Dota 2.`,
  `[SARKASME GAMER]
Tantangan terbesarnya ada di slide ini: gamer Dota 2 sangat gemar menulis sarkasme.
Lihat tiga ulasan asli dari dataset kami. Ada veteran 2.296 jam menulis 'kalau mau jaga kesehatan mental, mainlah game ini', atau pemain 735 jam bilang 'bagus buat stress relief hihi'.
Karena tidak ada satu pun kata umpatan kasar, kamus kata biasa tertipu dan melabelinya Civil. Padahal pembaca manusia langsung paham itu sindiran! Seperti ditegaskan Weld et al. (2021), moderasi game butuh model yang paham konteks kalimat, bukan sekadar hitung kata.
Selanjutnya, mari kita lihat bagaimana kami mengadu tiga arsitektur AI menjawab tantangan ini.`,
  `[3 CARA MESIN MEMBACA ULASAN]
Untuk menjawab tantangan bahasa gamer yang penuh slang dan sindiran, kami mengadu tiga keluarga model AI dengan cara baca yang sama sekali berbeda.
Pertama, Multinomial Naive Bayes dengan TF-IDF N-gram 1 sampai 2 — kami juluki 'Si Penghitung Kata Cepat'. Ukurannya cuma 0,184 MB dan super kilat, tapi belum membaca alur kalimat.
Kedua, Bi-LSTM dengan Attention merujuk Zhou et al. (2016) — 'Si Pembaca Urutan Dua Arah'. Ia membaca 120 token maju-mundur dan memberi bobot perhatian pada kata pemicu, dengan ukuran tetap ramping di 2,05 MB.
Ketiga, DistilBERT dari Sanh et al. (2019) — 'Si Pemaham Konteks & Sindiran' yang memakai WordPiece dan Self-Attention untuk menangkap nuansa sarkasme.`,
  `[FAIR BENCHMARK]
Supaya perbandingan ketiga model ini adil dan tidak bias, kami menerapkan protokol Fair Benchmark dengan seed tetap 42.
Dataset 2.143 ulasan dibagi secara berlapis: 1.456 ulasan untuk latih, 258 ulasan untuk validasi pemilihan checkpoint terbaik, dan 429 ulasan dikunci sebagai data uji murni tanpa pernah dilihat selama pelatihan.
Selain itu, karena proporsi ulasan toxic hanya 12,65%, kami memasang balanced class weights sebesar 0,572 untuk Civil dan 3,957 untuk Toxic — hampir 7 kali lipat penalti jika model meloloskan ulasan kasar. Metrik penentu utamanya adalah Macro F1, bukan sekadar akurasi semu.`,
  `[BEDAH RUMUS & REPRODUCIBILITY]
Jika Bapak/Ibu bertanya kenapa seed = 42 dan dari mana angka-angka tadi berasal, slide ini membedah perhitungannya secara transparan.
Pertama, angka 42 adalah konvensi standar untuk mengunci seluruh random number generator di Python, NumPy, dan PyTorch agar pembagian data dan bobot awal 100% reproducible.
Kedua, split dilakukan dua tahap secara stratified: 2.143 diambil 20% menjadi 429 data uji, lalu sisa 1.714 dibagi 85% menjadi 1.456 latih dan 15% menjadi 258 validasi.
Ketiga, bobot kelas dihitung dengan rumus N_train dibagi 2 kali N_c, menghasilkan 0,572 untuk Civil dan 3,957 untuk Toxic — penalti 6,9 kali lipat. Sementara Macro F1 merata-ratakan F1 Civil 0,9677 dan F1 Toxic 0,7895 menjadi 0,8786.`,
  `[HASIL ADU PERFORMA]
Inilah hasil adu performa di 429 data uji murni.
Perhatikan mengapa Akurasi saja menipu: Naive Bayes akurasinya 90,44%, tapi Macro F1-nya hanya 0,6681 karena dari 54 ulasan toxic, 41 di antaranya lolos tidak terdeteksi!
Saat naik ke Bi-LSTM + Attention, ulasan toxic yang lolos turun separuh menjadi 21 dengan Macro F1 0,7847 dan ukuran tetap ringan 2,05 MB.
Pemenang utamanya adalah DistilBERT: Akurasi 94,41%, Macro F1 0,8786, dan berhasil menekan ulasan kasar yang lolos hingga hanya 9 kasus — turun 78%! Dari Confusion Matrix di kanan bawah, 45 dari 54 ulasan toxic tertangkap bersih.
Sekarang, mari kita bedah mengapa DistilBERT menang sekaligus di mana ia masih salah.`,
  `[ERROR ANALYSIS & TRADE-OFF DISTILBERT]
Berdasarkan audit langsung terhadap 429 data uji, DistilBERT menang karena mekanisme self-attention mampu membaca konteks kalimat panjang dan kata tersensor, sehingga Recall kelas Toxic mencapai 83,33% dan Toxic F1 0,7895.
Namun secara objektif kami juga menemukan di mana ia kalah: dari 9 kasus False Negative, sebagian besar adalah ulasan berbahasa Indonesia seperti 'game goblok tapi nagih' karena distilbert-base-uncased dilatih khusus bahasa Inggris. Sementara 15 False Positive muncul pada humor oksimoron gamer seperti 'Trash and fun games' dan kritik MMR, ditambah trade-off ukuran 256,1 MB dan latensi 3,411 ms per ulasan.`,
  `[CARA HITUNG UJI STATISTIK & METRIK IMBALANCED]
Sebelum melihat tabel signifikansi, berikut empat rumus yang kami pakai agar keunggulan model terbukti secara ilmiah.
Pertama, McNemar's Test membandingkan pasangan discordant — sampel yang benar di satu model tapi salah di model lain — dengan rumus chi-square dan exact binomial.
Kedua, Paired Bootstrap mengambil 429 sampel secara acak with replacement sebanyak 2.000 kali untuk membentuk selang kepercayaan 95% selisih Macro F1.
Ketiga dan keempat, PR-AUC mengukur luas kurva Precision-Recall kelas minoritas di semua threshold, sedangkan MCC memperhitungkan seluruh empat sel Confusion Matrix sekaligus.`,
  `[UJI SIGNIFIKANSI STATISTIK & METRIK IMBALANCED]
Untuk memastikan keunggulan DistilBERT bukan sekadar kebetulan split, kami menjalankan McNemar's Test dan Paired Bootstrap 2.000 resample pada 429 data uji yang sama persis.
Hasilnya, DistilBERT unggul signifikan secara statistik baik atas Naive Bayes dengan p = 0,0186 dan selisih Macro F1 +0,2100, maupun atas Bi-LSTM + Attention dengan p = 0,0195 dan selisih Macro F1 +0,0943.
Pada metrik khusus data timpang, DistilBERT juga memimpin telak dengan PR-AUC 0,8523, ROC-AUC 0,9599, dan MCC 0,7587.
Setelah bukti statistiknya kokoh, mari kita lihat bagaimana ketiga model ini dikemas menjadi website interaktif SteamGuard.`,
  `[ARSITEKTUR WEBSITE STEAMGUARD]
Agar hasil penelitian tidak berhenti di notebook Python, kami membangun aplikasi web penuh bernama SteamGuard.
Alurnya terlihat di bagian atas: dataset Parquet dan tiga bobot model dimuat ke memori oleh backend FastAPI bervalidasi Pydantic v2, lalu disajikan secara cepat ke antarmuka Next.js 16.
Di website ini, siapa pun — termasuk calon pemain awam dan Bapak/Ibu dosen — bisa melihat Ringkasan Indeks, Word Cloud, menelusuri arsip bukti seluruh 2.143 ulasan lengkap dengan tombol unduh CSV/Parquet, hingga mencoba Simulator Uji Ulasan Langsung dengan 4 pilihan mesin termasuk Soft-Voting Ensemble.`,
  `[KESIMPULAN, KETERBATASAN & SARAN]
Sebagai rangkuman akademik, slide ini menjawab langsung ketiga Rumusan Masalah dari awal presentasi.
Pertama, rating Steam 71,58% positif terbukti menyamarkan 94,7% peringatan pemula dan 6,78% ulasan Toxic-Positive. Kedua, pipeline preprocess kami berhasil menyaring 4.002 menjadi 2.143 ulasan bersih EN/ID yang tahan negasi. Ketiga, DistilBERT menjadi pemenang dengan Macro F1 0,8786 dan menurunkan kebocoran toxic dari 41 ke 9.
Secara objektif, kami mengakui keterbatasan pada weak supervision kamus terhadap sarkasme berlapis serta ukuran bobot DistilBERT sebesar 256,1 MB. Untuk pengembangan lanjut, kami sudah menyiapkan skrip gold_standard.py guna uji manual 250 sampel dengan Cohen's Kappa, kuantisasi ONNX, dan perluasan lintas game.`,
  `[DAFTAR PUSTAKA & PENUTUP]
Seluruh landasan teori, pelabelan, hingga arsitektur model kami mengacu pada lima publikasi peer-reviewed dari tahun 2016 hingga 2024: Lin et al. (2019), Weld et al. (2021), Wijkstra et al. (2024), Zhou et al. (2016), dan Sanh et al. (2019).
Seluruh kode sumber, dataset bersih, hingga dashboard web tersedia lengkap di repositori GitHub kami di sebelah kanan.
Demikian presentasi dari tim SteamGuard. Terima kasih atas perhatian Bapak/Ibu dosen penguji dan teman-teman — kami persilakan bila ada pertanyaan atau ingin langsung mencoba demo simulator SteamGuard!`,
];

export default [
  Slide01Cover,
  Slide02Background,
  Slide03ProblemGoals,
  Slide04ScopeRoadmap,
  Slide05Scraping,
  Slide06Cleaning,
  Slide07WordCloud,
  Slide08MultiAspect,
  Slide09PlaytimeTrend,
  Slide10SarcasmTrap,
  Slide11ThreeModels,
  Slide12FairBenchmark,
  Slide12bMethodologyMath,
  Slide13BenchmarkResults,
  Slide13bDistilbertAnalysis,
  Slide13dStatFormulas,
  Slide13cStatisticalTests,
  Slide14WebArchitecture,
  Slide15Conclusion,
  Slide16ReferencesClosing,
] satisfies Page[];
