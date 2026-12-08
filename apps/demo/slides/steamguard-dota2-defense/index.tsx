import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import { Step, Steps, useSlidePageNumber } from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';
import wordcloudAll from './assets/wordcloud-all.png';
import wordcloudCivil from './assets/wordcloud-civil.png';
import wordcloudToxic from './assets/wordcloud-toxic.png';

export const design: DesignSystem = {
  palette: {
    bg: '#0A0B0F',
    text: '#F5F7FA',
    accent: '#E5484D',
  },
  fonts: {
    display: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif',
    body: '-apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif',
  },
  typeScale: {
    hero: 108,
    body: 30,
  },
  radius: 16,
};

const SURFACE = '#12151C';
const SURFACE_ALT = '#171C26';
const BORDER = 'rgba(255, 255, 255, 0.10)';
const BORDER_STRONG = 'rgba(255, 255, 255, 0.18)';
const MUTED = '#94A3B8';
const SUBTLE = '#64748B';
const EMERALD = '#34D399';
const AMBER = '#FBBF24';
const SKY = '#38BDF8';
const VIOLET = '#A78BFA';
const CRIMSON_SOFT = 'rgba(229, 72, 77, 0.14)';
const EMERALD_SOFT = 'rgba(52, 211, 153, 0.13)';
const SKY_SOFT = 'rgba(56, 189, 248, 0.13)';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace';

const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const HOLD: Keyframe[] = [{ opacity: 1 }, { opacity: 1 }];

export const transition: SlideTransition = {
  duration: 260,
  exit: { duration: 260, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 260,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

const ROOT_FILL: CSSProperties = {
  width: '100%',
  height: '100%',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
  position: 'relative',
  boxSizing: 'border-box',
  overflow: 'hidden',
};

const CARD_BASE: CSSProperties = {
  background: SURFACE,
  border: `1px solid ${BORDER}`,
  borderRadius: 'var(--osd-radius)',
  boxSizing: 'border-box',
};

const PageFooter = ({ evidence, citation }: { evidence: string; citation?: string }) => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 18,
        borderTop: `1px solid ${BORDER}`,
        gap: 24,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: 'var(--osd-accent)',
            background: CRIMSON_SOFT,
            border: '1px solid rgba(229, 72, 77, 0.30)',
            padding: '5px 12px',
            borderRadius: 8,
            flexShrink: 0,
          }}
        >
          BUKTI &amp; SITASI
        </span>
        <span
          style={{
            fontSize: 22,
            color: '#CBD5E1',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {evidence}
          {citation ? <span style={{ color: MUTED }}> · {citation}</span> : null}
        </span>
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 22,
          color: MUTED,
          letterSpacing: '0.08em',
          flexShrink: 0,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>
    </div>
  );
};

const SlideShell = ({
  presenter,
  presenterColor = 'var(--osd-accent)',
  section,
  title,
  evidence,
  citation,
  children,
}: {
  presenter: string;
  presenterColor?: string;
  section: string;
  title: string;
  evidence: string;
  citation?: string;
  children: ReactNode;
}) => (
  <div
    style={{
      ...ROOT_FILL,
      display: 'flex',
      flexDirection: 'column',
      padding: '48px 100px 38px',
      gap: 26,
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: -220,
        right: -140,
        width: 720,
        height: 720,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(229, 72, 77, 0.11) 0%, rgba(10, 11, 15, 0) 68%)',
        pointerEvents: 'none',
      }}
    />
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        flexShrink: 0,
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: MONO,
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: presenterColor,
              background: 'rgba(255, 255, 255, 0.05)',
              border: `1px solid ${BORDER_STRONG}`,
              padding: '6px 14px',
              borderRadius: 999,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: presenterColor,
                display: 'inline-block',
              }}
            />
            {presenter}
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 19,
              letterSpacing: '0.12em',
              color: MUTED,
              textTransform: 'uppercase',
            }}
          >
            {section}
          </span>
        </div>
        <span style={{ fontFamily: MONO, fontSize: 18, color: SUBTLE, letterSpacing: '0.08em' }}>
          STEAMGUARD · DOTA 2 (APPID 570)
        </span>
      </div>
      <h2
        style={{
          fontFamily: 'var(--osd-font-display)',
          fontSize: 50,
          fontWeight: 800,
          lineHeight: 1.14,
          letterSpacing: '-0.025em',
          margin: 0,
          color: 'var(--osd-text)',
        }}
      >
        {title}
      </h2>
    </div>
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {children}
    </div>
    <PageFooter evidence={evidence} citation={citation} />
  </div>
);

const CoverStatPill = ({
  value,
  label,
  color,
}: {
  value: string;
  label: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '22px 28px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      background: 'rgba(18, 21, 28, 0.88)',
    }}
  >
    <span
      style={{
        fontFamily: 'var(--osd-font-display)',
        fontSize: 44,
        fontWeight: 800,
        color,
        letterSpacing: '-0.02em',
        lineHeight: 1.05,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </span>
    <span style={{ fontSize: 22, color: MUTED, lineHeight: 1.3 }}>{label}</span>
  </div>
);

const TeamTrackChip = ({
  num,
  topic,
  slides,
  color,
}: {
  num: string;
  topic: string;
  slides: string;
  color: string;
}) => (
  <div
    style={{
      background: SURFACE,
      border: `1px solid ${BORDER}`,
      borderTop: `3px solid ${color}`,
      borderRadius: 12,
      padding: '14px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color }}>{num}</span>
      <span style={{ fontFamily: MONO, fontSize: 16, color: SUBTLE }}>{slides}</span>
    </div>
    <span style={{ fontSize: 21, fontWeight: 600, color: '#E2E8F0', lineHeight: 1.25 }}>
      {topic}
    </span>
  </div>
);

const Slide01Cover: Page = () => (
  <div
    style={{
      ...ROOT_FILL,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 100px 54px',
      backgroundImage:
        'radial-gradient(circle at 82% 24%, rgba(229, 72, 77, 0.20), transparent 44%), radial-gradient(circle at 14% 80%, rgba(56, 189, 248, 0.10), transparent 42%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
      backgroundSize: '100% 100%, 100% 100%, 64px 64px, 64px 64px',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 4,
            background: 'var(--osd-accent)',
            boxShadow: '0 0 18px rgba(229, 72, 77, 0.7)',
          }}
        />
        <span
          style={{
            fontFamily: MONO,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#E2E8F0',
          }}
        >
          STEAMGUARD · DATA MINING &amp; SENTIMENT INTELLIGENCE
        </span>
      </div>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 19,
          color: MUTED,
          border: `1px solid ${BORDER_STRONG}`,
          padding: '8px 16px',
          borderRadius: 999,
          background: 'rgba(18, 21, 28, 0.8)',
        }}
      >
        STEAM APPID 570 · SIDANG PROYEK AKHIR
      </span>
    </div>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.45fr 0.85fr',
        gap: 56,
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            alignSelf: 'flex-start',
            background: CRIMSON_SOFT,
            border: '1px solid rgba(229, 72, 77, 0.35)',
            color: '#FCA5A5',
            padding: '8px 18px',
            borderRadius: 999,
            fontFamily: MONO,
            fontSize: 19,
            fontWeight: 600,
          }}
        >
          ANALISIS ULASAN DOTA 2 · TOXIC VS RAMAH PEMULA
        </div>
        <h1
          style={{
            fontFamily: 'var(--osd-font-display)',
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
            margin: 0,
            color: 'var(--osd-text)',
          }}
        >
          Membongkar Sisi Gelap Komunitas <span style={{ color: 'var(--osd-accent)' }}>Dota 2</span>{' '}
          di Balik Rating Positif Steam
        </h1>
        <p style={{ fontSize: 30, lineHeight: 1.48, color: MUTED, margin: 0, maxWidth: 960 }}>
          Mengukur indeks toksisitas, hambatan pemula, dan mengadu tiga keluarga model AI (Naive
          Bayes, Bi-LSTM + Attention, DistilBERT) dari 2.143 ulasan nyata berbahasa Inggris &amp;
          Indonesia.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <CoverStatPill
          value="4.002 → 2.143"
          label="Ulasan Steam mentah disaring menjadi korpus bersih EN & ID"
          color={SKY}
        />
        <CoverStatPill
          value="94,7%"
          label="Ulasan bertopik pemula berisi peringatan keras (90 dari 95)"
          color="var(--osd-accent)"
        />
        <CoverStatPill
          value="0,8786"
          label="Macro F1 terbaik dicapai DistilBERT (Akurasi 94,41%)"
          color={EMERALD}
        />
      </div>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <span style={{ fontFamily: MONO, fontSize: 17, letterSpacing: '0.14em', color: SUBTLE }}>
        ALUR CERITA 5 PRESENTER · 16 SLIDE
      </span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
        <TeamTrackChip
          num="ORANG 1"
          topic="Masalah, Tujuan & Batasan"
          slides="Slide 1–4"
          color="var(--osd-accent)"
        />
        <TeamTrackChip
          num="ORANG 2"
          topic="Scraping, Cleaning & Word Cloud"
          slides="Slide 5–7"
          color={SKY}
        />
        <TeamTrackChip
          num="ORANG 3"
          topic="Temuan Komunitas & Sarkasme"
          slides="Slide 8–10"
          color={AMBER}
        />
        <TeamTrackChip
          num="ORANG 4"
          topic="Adu 3 Metode AI & Evaluasi"
          slides="Slide 11–13"
          color={VIOLET}
        />
        <TeamTrackChip
          num="ORANG 5"
          topic="Website, Kesimpulan & Pustaka"
          slides="Slide 14–16"
          color={EMERALD}
        />
      </div>
    </div>
  </div>
);

Slide01Cover.transition = {
  duration: 280,
  exit: { duration: 280, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 280,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' },
      { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
    ],
  },
};

const Slide02Background: Page = () => (
  <SlideShell
    presenter="ORANG 1 · PEMBUKA"
    presenterColor="var(--osd-accent)"
    section="01 / LATAR BELAKANG"
    title="Rating 71,58% Positif Steam Menyembunyikan Peringatan Keras bagi Pemula"
    evidence="n = 2.143 ulasan bersih (1.534 jempol naik; 90/95 ulasan pemula bermusuhan)"
    citation="Lin et al. (2019); Wijkstra et al. (2024)"
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, flex: 1 }}>
        <div
          style={{
            ...CARD_BASE,
            padding: '34px 38px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: `linear-gradient(155deg, ${SURFACE} 0%, rgba(52, 211, 153, 0.08) 100%)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{ fontFamily: MONO, fontSize: 19, letterSpacing: '0.1em', color: EMERALD }}
            >
              YANG TERLIHAT DI TOKO STEAM
            </span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 18,
                color: EMERALD,
                background: EMERALD_SOFT,
                padding: '6px 14px',
                borderRadius: 999,
              }}
            >
              VOTED UP
            </span>
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--osd-font-display)',
                fontSize: 112,
                fontWeight: 900,
                color: EMERALD,
                lineHeight: 1,
                letterSpacing: '-0.04em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              71,58%
            </div>
            <p style={{ fontSize: 28, color: '#E2E8F0', margin: '14px 0 0', lineHeight: 1.4 }}>
              Dari 2.143 ulasan bersih memberikan <strong>jempol naik</strong> (1.534 positif vs 609
              negatif).
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                height: 18,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.08)',
                overflow: 'hidden',
                display: 'flex',
              }}
            >
              <div style={{ width: '71.58%', background: EMERALD }} />
              <div style={{ width: '28.42%', background: '#475569' }} />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: MONO,
                fontSize: 19,
                color: MUTED,
              }}
            >
              <span>1.534 Recommended (71,58%)</span>
              <span>609 Not Recommended (28,42%)</span>
            </div>
          </div>
        </div>

        <div
          style={{
            ...CARD_BASE,
            padding: '34px 38px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: 'rgba(229, 72, 77, 0.36)',
            background: `linear-gradient(155deg, ${SURFACE} 0%, rgba(229, 72, 77, 0.14) 100%)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{ fontFamily: MONO, fontSize: 19, letterSpacing: '0.1em', color: '#FCA5A5' }}
            >
              REALITAS DI DALAM ISI ULASAN
            </span>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 18,
                color: '#FCA5A5',
                background: CRIMSON_SOFT,
                padding: '6px 14px',
                borderRadius: 999,
              }}
            >
              BEGINNER BARRIER
            </span>
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--osd-font-display)',
                fontSize: 112,
                fontWeight: 900,
                color: 'var(--osd-accent)',
                lineHeight: 1,
                letterSpacing: '-0.04em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              94,7%
            </div>
            <p style={{ fontSize: 28, color: '#E2E8F0', margin: '14px 0 0', lineHeight: 1.4 }}>
              Ulasan bertopik pemula justru berisi <strong>peringatan keras</strong> (90 hostile vs
              hanya 5 ramah).
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div
              style={{
                background: 'rgba(10, 11, 15, 0.55)',
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: '14px 18px',
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 800, color: AMBER }}>
                12,65%
              </div>
              <div style={{ fontSize: 20, color: MUTED, marginTop: 2 }}>
                Indeks Toksisitas (271 ulasan)
              </div>
            </div>
            <div
              style={{
                background: 'rgba(10, 11, 15, 0.55)',
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: '14px 18px',
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 800, color: '#FCA5A5' }}>
                6,78%
              </div>
              <div style={{ fontSize: 20, color: MUTED, marginTop: 2 }}>
                Jempol naik tapi mengeluh toxic
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          ...CARD_BASE,
          padding: '24px 34px',
          background: SURFACE_ALT,
          display: 'grid',
          gridTemplateColumns: '240px 1fr',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 20,
            fontWeight: 700,
            color: AMBER,
            letterSpacing: '0.08em',
          }}
        >
          PARADOKS UTAMA
        </div>
        <p style={{ fontSize: 26, lineHeight: 1.45, color: '#E2E8F0', margin: 0 }}>
          Rating biner Steam hanya menilai kualitas <em>gameplay</em>, bukan keramahan sosial.
          Pemain baru sering kapok karena intimidasi tim dan akun <em>smurf</em> — celah inilah yang
          diukur secara otomatis oleh <strong>SteamGuard</strong>.
        </p>
      </div>
    </div>
  </SlideShell>
);

const QuestionCard = ({ code, title, desc }: { code: string; title: string; desc: string }) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '24px 28px',
      display: 'grid',
      gridTemplateColumns: '76px 1fr',
      gap: 22,
      alignItems: 'start',
      height: '100%',
    }}
  >
    <div
      style={{
        fontFamily: MONO,
        fontSize: 26,
        fontWeight: 800,
        color: 'var(--osd-accent)',
        background: CRIMSON_SOFT,
        border: '1px solid rgba(229, 72, 77, 0.30)',
        borderRadius: 12,
        height: 58,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {code}
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--osd-text)', lineHeight: 1.25 }}>
        {title}
      </div>
      <div style={{ fontSize: 23, color: MUTED, lineHeight: 1.42 }}>{desc}</div>
    </div>
  </div>
);

const Slide03ProblemGoals: Page = () => (
  <SlideShell
    presenter="ORANG 1 · PEMBUKA"
    presenterColor="var(--osd-accent)"
    section="02 / RUMUSAN MASALAH, TUJUAN & MANFAAT"
    title="Tiga Pertanyaan Kunci untuk Menjawab Paradoks Komunitas Dota 2"
    evidence="Target terukur: Indeks Toksisitas, Beginner Barrier Score, dan Benchmark 3 Arsitektur"
    citation="Weld et al. (2021)"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.22fr 0.85fr',
        gap: 28,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: '#FCA5A5',
          }}
        >
          RUMUSAN MASALAH
        </div>
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(3, 1fr)', gap: 16, flex: 1 }}>
          <Steps>
            <Step>
              <QuestionCard
                code="RM1"
                title="Seberapa lebar celah rating Steam vs keluhan toksisitas?"
                desc="Mengukur kesenjangan antara jempol positif toko (71,58%) dengan peringatan untuk pemula dan perilaku toxic."
              />
            </Step>
            <Step>
              <QuestionCard
                code="RM2"
                title="Bagaimana membersihkan teks tahan negasi & slang bilingual?"
                desc="Merancang alur NLP untuk bahasa Inggris & Indonesia tanpa salah melabeli frasa sanggahan seperti “tidak toxic”."
              />
            </Step>
            <Step>
              <QuestionCard
                code="RM3"
                title="Model AI mana yang paling andal di antara tiga keluarga?"
                desc="Membandingkan akurasi, Macro F1, latensi, dan ukuran antara Naive Bayes, Bi-LSTM + Attention, dan DistilBERT."
              />
            </Step>
          </Steps>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: EMERALD,
          }}
        >
          TUJUAN &amp; MANFAAT
        </div>
        <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 18, flex: 1 }}>
          <Steps>
            <Step>
              <div
                style={{
                  ...CARD_BASE,
                  height: '100%',
                  padding: '26px 30px',
                  borderLeft: `4px solid ${SKY}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 19,
                    fontWeight: 700,
                    color: SKY,
                    letterSpacing: '0.1em',
                  }}
                >
                  TUJUAN PENELITIAN
                </span>
                <ul
                  style={{
                    margin: '12px 0 0',
                    paddingLeft: 26,
                    fontSize: 25,
                    lineHeight: 1.55,
                    color: '#E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <li>
                    Mengukur <strong>Indeks Toksisitas</strong> &amp;{' '}
                    <strong>Hambatan Pemula</strong> secara kuantitatif.
                  </li>
                  <li>Membangun pipeline NLP bilingual (EN &amp; ID) berbasis negasi.</li>
                  <li>Menguji 3 arsitektur AI secara adil dan menayangkannya di web.</li>
                </ul>
              </div>
            </Step>
            <Step>
              <div
                style={{
                  ...CARD_BASE,
                  height: '100%',
                  padding: '26px 30px',
                  borderLeft: `4px solid ${EMERALD}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 19,
                    fontWeight: 700,
                    color: EMERALD,
                    letterSpacing: '0.1em',
                  }}
                >
                  MANFAAT NYATA
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
                  <div
                    style={{
                      background: SURFACE_ALT,
                      borderRadius: 12,
                      padding: '14px 18px',
                      border: `1px solid ${BORDER}`,
                    }}
                  >
                    <div style={{ fontSize: 23, fontWeight: 700, color: 'var(--osd-text)' }}>
                      Bagi Calon Pemain Awam
                    </div>
                    <div style={{ fontSize: 21, color: MUTED, marginTop: 4 }}>
                      Panduan jujur sebelum mengunduh — tahu risiko komunitas sejak awal.
                    </div>
                  </div>
                  <div
                    style={{
                      background: SURFACE_ALT,
                      borderRadius: 12,
                      padding: '14px 18px',
                      border: `1px solid ${BORDER}`,
                    }}
                  >
                    <div style={{ fontSize: 23, fontWeight: 700, color: 'var(--osd-text)' }}>
                      Bagi Peneliti &amp; Moderator Game
                    </div>
                    <div style={{ fontSize: 21, color: MUTED, marginTop: 4 }}>
                      Rujukan komparasi model ringan vs Transformer pada teks slang game.
                    </div>
                  </div>
                </div>
              </div>
            </Step>
          </Steps>
        </div>
      </div>
    </div>
  </SlideShell>
);

const ScopeCard = ({
  num,
  label,
  headline,
  detail,
  color,
}: {
  num: string;
  label: string;
  headline: string;
  detail: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      height: '100%',
      padding: '26px 26px',
      borderTop: `3px solid ${color}`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 14,
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span
        style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color, letterSpacing: '0.08em' }}
      >
        {label}
      </span>
      <span style={{ fontFamily: MONO, fontSize: 18, color: SUBTLE }}>{num}</span>
    </div>
    <div style={{ fontSize: 27, fontWeight: 700, color: 'var(--osd-text)', lineHeight: 1.24 }}>
      {headline}
    </div>
    <p style={{ fontSize: 22, color: MUTED, lineHeight: 1.45, margin: 0 }}>{detail}</p>
  </div>
);

const PipelineNode = ({
  step,
  title,
  sub,
  color,
}: {
  step: string;
  title: string;
  sub: string;
  color: string;
}) => (
  <div
    style={{
      background: SURFACE_ALT,
      border: `1px solid ${BORDER}`,
      borderRadius: 12,
      padding: '18px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}
  >
    <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color }}>{step}</span>
    <span style={{ fontSize: 23, fontWeight: 700, color: 'var(--osd-text)', lineHeight: 1.2 }}>
      {title}
    </span>
    <span style={{ fontSize: 19, color: MUTED, lineHeight: 1.3 }}>{sub}</span>
  </div>
);

const Slide04ScopeRoadmap: Page = () => (
  <SlideShell
    presenter="ORANG 1 · PEMBUKA"
    presenterColor="var(--osd-accent)"
    section="03 / BATASAN MASALAH & PETA PROYEK"
    title="Empat Batasan Ruang Lingkup dan Alur Kerja End-to-End SteamGuard"
    evidence="Ruang lingkup terukur: AppID 570 · EN (1.809) & ID (334) · 3 Keluarga AI · Templat Gold 250 sampel"
    citation="Fokus analisis teks publik Steam"
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, flex: 1 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, flex: 1 }}>
        <Steps>
          <Step>
            <ScopeCard
              num="01"
              label="OBJEK DATA"
              headline="Ulasan Toko Steam AppID 570"
              detail="4.002 ulasan mentah disaring ke 2.143 bersih — bukan percakapan in-game chat langsung."
              color="var(--osd-accent)"
            />
          </Step>
          <Step>
            <ScopeCard
              num="02"
              label="BAHASA"
              headline="Bilingual Inggris & Indonesia"
              detail="Fokus 1.809 Inggris dan 334 Indonesia agar selaras kamus slang, negasi, serta tokenizer."
              color={SKY}
            />
          </Step>
          <Step>
            <ScopeCard
              num="03"
              label="METODE AI"
              headline="Tiga Keluarga Model + Ensemble"
              detail="TF-IDF Naive Bayes, sekuensial Bi-LSTM + Attention, dan Transformer DistilBERT."
              color={VIOLET}
            />
          </Step>
          <Step>
            <ScopeCard
              num="04"
              label="PELABELAN"
              headline="Weak Supervision + Uji Manual"
              detail="Lexicon-guided dengan jendela negasi 2-kata, dilengkapi templat validasi manual 250 sampel."
              color={EMERALD}
            />
          </Step>
        </Steps>
      </div>

      <div
        style={{
          ...CARD_BASE,
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: AMBER,
            }}
          >
            PETA PERJALANAN PROYEK (END-TO-END PIPELINE)
          </span>
          <span style={{ fontFamily: MONO, fontSize: 17, color: MUTED }}>
            STEAM JSON → PARQUET → MODEL ARTIFACTS → WEB
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
          <PipelineNode
            step="TAHAP 1"
            title="Steam Scraping"
            sub="4.002 ulasan via Ajax API"
            color={SKY}
          />
          <PipelineNode
            step="TAHAP 2"
            title="NLP & Negasi"
            sub="2.143 korpus bersih EN/ID"
            color={SKY}
          />
          <PipelineNode
            step="TAHAP 3"
            title="Multi-Aspek"
            sub="Toksisitas, Pemula, 4 Kuadran"
            color={AMBER}
          />
          <PipelineNode
            step="TAHAP 4"
            title="Adu 3 Model AI"
            sub="Train/Val/Test split seed=42"
            color={VIOLET}
          />
          <PipelineNode
            step="TAHAP 5"
            title="Web SteamGuard"
            sub="FastAPI + Next.js 16 Live"
            color={EMERALD}
          />
        </div>
      </div>
    </div>
  </SlideShell>
);

const ScraperStepRow = ({ num, title, detail }: { num: string; title: string; detail: string }) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '20px 24px',
      display: 'grid',
      gridTemplateColumns: '62px 1fr',
      gap: 18,
      alignItems: 'center',
      height: '100%',
    }}
  >
    <div
      style={{
        fontFamily: MONO,
        fontSize: 22,
        fontWeight: 800,
        color: SKY,
        background: SKY_SOFT,
        border: '1px solid rgba(56, 189, 248, 0.30)',
        borderRadius: 10,
        height: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {num}
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 25, fontWeight: 700, color: 'var(--osd-text)', lineHeight: 1.2 }}>
        {title}
      </div>
      <div style={{ fontSize: 21, color: MUTED, lineHeight: 1.38 }}>{detail}</div>
    </div>
  </div>
);

const Slide05Scraping: Page = () => (
  <SlideShell
    presenter="ORANG 2 · DATA & NLP"
    presenterColor={SKY}
    section="04 / AKUISISI DATA (STEAM_SCRAPER.PY)"
    title="Menambang 4.002 Ulasan Nyata lewat Jalur JSON Steam Tanpa Browser"
    evidence="Output mentah: data/raw/dota2_reviews_raw.json (4.002 ulasan unik + tautan bukti Steam)"
    citation="store.steampowered.com/ajaxappreviews/570"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.14fr 0.86fr',
        gap: 28,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div style={{ display: 'grid', gridTemplateRows: 'repeat(4, 1fr)', gap: 14 }}>
        <Steps>
          <Step>
            <ScraperStepRow
              num="01"
              title="Jalur Resmi JSON /ajaxappreviews/570"
              detail="Mengakses endpoint publik Steam langsung via requests.Session (filter recent & all) — cepat tanpa Selenium."
            />
          </Step>
          <Step>
            <ScraperStepRow
              num="02"
              title="Estafet Halaman Cursor per 100 Ulasan"
              detail="Tiap batch mengirim token cursor terbaru dan menyaring duplikat lewat seen_ids (recommendation_id)."
            />
          </Step>
          <Step>
            <ScraperStepRow
              num="03"
              title="Konversi Menit Bermain ke Jam"
              detail="Atribut playtime_forever dikonversi ke jam riil untuk membedakan pemula (<50j) hingga veteran (2.000j+)."
            />
          </Step>
          <Step>
            <ScraperStepRow
              num="04"
              title="Konstruksi Link Bukti Asli Steam"
              detail="Setiap ulasan menyimpan author_steamid dan permalink resmi steamcommunity.com agar dapat diaudit langsung."
            />
          </Step>
        </Steps>
      </div>

      <div
        style={{
          ...CARD_BASE,
          background: '#0D1017',
          borderColor: BORDER_STRONG,
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color: SKY }}>
            GET /ajaxappreviews/570?json=1
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 16,
              color: EMERALD,
              background: EMERALD_SOFT,
              padding: '4px 12px',
              borderRadius: 999,
            }}
          >
            200 OK · 100/BATCH
          </span>
        </div>

        <pre
          style={{
            margin: 0,
            fontFamily: MONO,
            fontSize: 20,
            lineHeight: 1.55,
            color: '#CBD5E1',
            background: 'rgba(255, 255, 255, 0.03)',
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: '20px 22px',
            whiteSpace: 'pre-wrap',
          }}
        >
          {`{
  "recommendation_id": "184920312",
  "language": "english",
  "voted_up": true,
  "playtime_forever_hours": 11686.4,
  "review_text": "worst game ever,
    ruined my life. would queue again",
  "review_url":
    "steamcommunity.com/profiles/.../570/"
}`}
        </pre>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div
            style={{
              background: SURFACE,
              border: `1px solid ${BORDER}`,
              borderRadius: 10,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 800, color: SKY }}>4.002</div>
            <div style={{ fontSize: 18, color: MUTED }}>Ulasan Mentah</div>
          </div>
          <div
            style={{
              background: SURFACE,
              border: `1px solid ${BORDER}`,
              borderRadius: 10,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 800, color: AMBER }}>100</div>
            <div style={{ fontSize: 18, color: MUTED }}>Ulasan / Cursor</div>
          </div>
          <div
            style={{
              background: SURFACE,
              border: `1px solid ${BORDER}`,
              borderRadius: 10,
              padding: '14px 16px',
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 800, color: EMERALD }}>
              100%
            </div>
            <div style={{ fontSize: 18, color: MUTED }}>Link Terverifikasi</div>
          </div>
        </div>
      </div>
    </div>
  </SlideShell>
);

const FunnelStage = ({
  badge,
  metric,
  label,
  color,
}: {
  badge: string;
  metric: string;
  label: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '20px 24px',
      borderTop: `3px solid ${color}`,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}
  >
    <span style={{ fontFamily: MONO, fontSize: 17, color, fontWeight: 700 }}>{badge}</span>
    <span
      style={{
        fontFamily: 'var(--osd-font-display)',
        fontSize: 40,
        fontWeight: 900,
        color: 'var(--osd-text)',
        lineHeight: 1.05,
      }}
    >
      {metric}
    </span>
    <span style={{ fontSize: 20, color: MUTED, lineHeight: 1.3 }}>{label}</span>
  </div>
);

const Slide06Preprocessing: Page = () => (
  <SlideShell
    presenter="ORANG 2 · DATA & NLP"
    presenterColor={SKY}
    section="05 / PEMBERSIHAN TEKS (PREPROCESS.PY)"
    title="Menyaring 4.002 Ulasan Kotor Menjadi 2.143 Korpus Bersih Tahan Negasi"
    evidence="Korpus final: 2.143 ulasan bersih (1.809 Inggris + 334 Indonesia) disimpan ke Parquet & CSV"
    citation="src/nlp/preprocess.py (word-boundary + 2-token negation)"
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
        <FunnelStage
          badge="INPUT MENTAH"
          metric="4.002"
          label="Seluruh bahasa & format Steam"
          color={MUTED}
        />
        <FunnelStage
          badge="REGEX CLEANER"
          metric="−BBCode"
          label="Hapus [b], URL, & ASCII copypasta"
          color={SKY}
        />
        <FunnelStage
          badge="FILTER BAHASA"
          metric="EN + ID"
          label="Buang bahasa luar cakupan & kosong"
          color={AMBER}
        />
        <FunnelStage
          badge="KORPUS BERSIH"
          metric="2.143"
          label="1.809 Inggris · 334 Indonesia"
          color={EMERALD}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, flex: 1 }}>
        <Steps>
          <Step>
            <div
              style={{
                ...CARD_BASE,
                height: '100%',
                padding: '26px 30px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 19,
                  fontWeight: 700,
                  color: SKY,
                  letterSpacing: '0.1em',
                }}
              >
                BEFORE VS AFTER PEMBERSIHAN
              </span>
              <div
                style={{
                  background: 'rgba(229, 72, 77, 0.08)',
                  border: '1px solid rgba(229, 72, 77, 0.28)',
                  borderRadius: 12,
                  padding: '16px 20px',
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 16, color: '#FCA5A5', marginBottom: 6 }}>
                  SEBELUM (MENTAH STEAM)
                </div>
                <div style={{ fontFamily: MONO, fontSize: 21, color: '#E2E8F0', lineHeight: 1.45 }}>
                  [h1]DOTA 2[/h1] ██▓▓ https://t.co/x9 — &quot;banyak smurf &amp; toxic!!!&quot;
                </div>
              </div>
              <div style={{ textAlign: 'center', fontFamily: MONO, fontSize: 18, color: MUTED }}>
                ↓ BBCODE_REGEX · URL_REGEX · ASCII STRIP ↓
              </div>
              <div
                style={{
                  background: 'rgba(52, 211, 153, 0.09)',
                  border: '1px solid rgba(52, 211, 153, 0.30)',
                  borderRadius: 12,
                  padding: '16px 20px',
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 16, color: EMERALD, marginBottom: 6 }}>
                  SESUDAH (CLEAN_TEXT)
                </div>
                <div style={{ fontFamily: MONO, fontSize: 21, color: '#F8FAFC', lineHeight: 1.45 }}>
                  dota 2 banyak smurf &amp; toxic!!!
                </div>
              </div>
            </div>
          </Step>

          <Step>
            <div
              style={{
                ...CARD_BASE,
                height: '100%',
                padding: '26px 30px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 19,
                  fontWeight: 700,
                  color: AMBER,
                  letterSpacing: '0.1em',
                }}
              >
                ATURAN PELINDUNG NEGASI (2-TOKEN WINDOW)
              </span>
              <p style={{ fontSize: 24, color: '#CBD5E1', lineHeight: 1.45, margin: 0 }}>
                Pencocokan kamus biasa sering salah menghukum kalimat sanggahan. Kami memeriksa 2
                kata sebelum kata kunci memakai daftar negasi bilingual (
                <code style={{ fontFamily: MONO, color: AMBER }}>
                  not, never, tidak, gak, bukan
                </code>
                ).
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    background: SURFACE_ALT,
                    border: `1px solid ${BORDER}`,
                    borderRadius: 12,
                    padding: '14px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <span style={{ fontSize: 22, color: '#E2E8F0' }}>
                    &quot;Komunitasnya <strong style={{ color: AMBER }}>tidak</strong>{' '}
                    <span style={{ textDecoration: 'line-through', color: MUTED }}>toxic</span>{' '}
                    kok&quot;
                  </span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 18,
                      fontWeight: 700,
                      color: EMERALD,
                      background: EMERALD_SOFT,
                      padding: '6px 12px',
                      borderRadius: 8,
                      flexShrink: 0,
                    }}
                  >
                    CIVIL (0)
                  </span>
                </div>
                <div
                  style={{
                    background: SURFACE_ALT,
                    border: `1px solid ${BORDER}`,
                    borderRadius: 12,
                    padding: '14px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <span style={{ fontSize: 22, color: '#E2E8F0' }}>
                    &quot;Banyak <strong style={{ color: 'var(--osd-accent)' }}>smurf</strong> &amp;
                    tim <strong style={{ color: 'var(--osd-accent)' }}>toxic</strong>&quot;
                  </span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 18,
                      fontWeight: 700,
                      color: '#FCA5A5',
                      background: CRIMSON_SOFT,
                      padding: '6px 12px',
                      borderRadius: 8,
                      flexShrink: 0,
                    }}
                  >
                    TOXIC (1)
                  </span>
                </div>
              </div>
            </div>
          </Step>
        </Steps>
      </div>
    </div>
  </SlideShell>
);

const Slide07WordCloud: Page = () => (
  <SlideShell
    presenter="ORANG 2 · DATA & NLP"
    presenterColor={SKY}
    section="06 / EKSPLORASI TEKS (WORD CLOUD)"
    title="Peta Kata Mengungkap Kontras Tajam antara Pujian Gameplay dan Keluhan Tim"
    evidence="Dibangkitkan langsung dari dota2_processed.parquet (2.143 total · 271 toxic · 1.872 civil)"
    citation="Stopwords EN/ID & tokenisasi ≥3 huruf"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.22fr 0.78fr',
        gap: 24,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div
        style={{
          ...CARD_BASE,
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          minHeight: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 19,
              fontWeight: 700,
              color: '#E2E8F0',
              letterSpacing: '0.08em',
            }}
          >
            WORD CLOUD UTAMA (2.143 ULASAN)
          </span>
          <div style={{ display: 'flex', gap: 16, fontFamily: MONO, fontSize: 16 }}>
            <span style={{ color: EMERALD }}>● Positif/Tim</span>
            <span style={{ color: '#F87171' }}>● Toxic/Keluhan</span>
            <span style={{ color: AMBER }}>● Sistem/MM</span>
          </div>
        </div>
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: '#0C0E14',
            borderRadius: 12,
            border: `1px solid ${BORDER}`,
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={wordcloudAll}
            alt="Word Cloud keseluruhan ulasan Dota 2"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 20, minHeight: 0 }}>
        <div
          style={{
            ...CARD_BASE,
            padding: '18px 22px',
            borderColor: 'rgba(229, 72, 77, 0.34)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            minHeight: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color: '#FCA5A5' }}>
              ULASAN KASAR / TOXIC (n = 271)
            </span>
            <span style={{ fontFamily: MONO, fontSize: 16, color: MUTED }}>
              toxic · smurf · report · trash
            </span>
          </div>
          <div
            style={{
              flex: 1,
              minHeight: 0,
              background: '#0C0E14',
              borderRadius: 10,
              border: `1px solid ${BORDER}`,
              padding: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={wordcloudToxic}
              alt="Word Cloud ulasan toxic Dota 2"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>

        <div
          style={{
            ...CARD_BASE,
            padding: '18px 22px',
            borderColor: 'rgba(52, 211, 153, 0.30)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            minHeight: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color: EMERALD }}>
              ULASAN RAMAH / CIVIL (n = 1.872)
            </span>
            <span style={{ fontFamily: MONO, fontSize: 16, color: MUTED }}>
              good · best · fun · friend
            </span>
          </div>
          <div
            style={{
              flex: 1,
              minHeight: 0,
              background: '#0C0E14',
              borderRadius: 10,
              border: `1px solid ${BORDER}`,
              padding: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={wordcloudCivil}
              alt="Word Cloud ulasan ramah Dota 2"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>
      </div>
    </div>
  </SlideShell>
);

const AxisCard = ({
  num,
  title,
  values,
  color,
}: {
  num: string;
  title: string;
  values: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '22px 24px',
      borderLeft: `4px solid ${color}`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: 6,
      height: '100%',
    }}
  >
    <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color }}>{num}</span>
    <span style={{ fontSize: 25, fontWeight: 700, color: 'var(--osd-text)', lineHeight: 1.2 }}>
      {title}
    </span>
    <span style={{ fontSize: 21, color: MUTED, lineHeight: 1.38 }}>{values}</span>
  </div>
);

const QuadrantCell = ({
  tag,
  title,
  count,
  pct,
  desc,
  color,
  highlight = false,
}: {
  tag: string;
  title: string;
  count: string;
  pct: string;
  desc: string;
  color: string;
  highlight?: boolean;
}) => (
  <div
    style={{
      ...CARD_BASE,
      height: '100%',
      padding: '24px 26px',
      borderColor: highlight ? 'rgba(251, 191, 36, 0.55)' : BORDER,
      background: highlight
        ? 'linear-gradient(150deg, rgba(251, 191, 36, 0.14) 0%, rgba(229, 72, 77, 0.12) 100%)'
        : SURFACE,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 10,
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color }}>{tag}</span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 17,
          fontWeight: 700,
          color: highlight ? '#0A0B0F' : color,
          background: highlight ? AMBER : 'rgba(255,255,255,0.06)',
          padding: '4px 10px',
          borderRadius: 8,
        }}
      >
        {pct}
      </span>
    </div>
    <div>
      <div
        style={{
          fontFamily: 'var(--osd-font-display)',
          fontSize: 48,
          fontWeight: 900,
          color: 'var(--osd-text)',
          lineHeight: 1.05,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {count}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color, marginTop: 4 }}>{title}</div>
    </div>
    <p style={{ fontSize: 20, color: '#CBD5E1', lineHeight: 1.38, margin: 0 }}>{desc}</p>
  </div>
);

const Slide08MultiAspect: Page = () => (
  <SlideShell
    presenter="ORANG 3 · TEMUAN KOMUNITAS"
    presenterColor={AMBER}
    section="07 / PEMETAAN MULTI-ASPEK & 4 KUADRAN"
    title="Satu Ulasan Dibedah ke Toksisitas, Sikap ke Pemula, dan 4 Kuadran Sentimen"
    evidence="Toxic-Positive Bias: 104 dari 1.534 ulasan jempol naik (6,78%) tetap mengeluhkan perilaku tim"
    citation="assign_lexicon_labels() · dota2_processed.parquet"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '0.80fr 1.20fr',
        gap: 28,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 18,
            fontWeight: 700,
            color: AMBER,
            letterSpacing: '0.1em',
          }}
        >
          3 SUDUT PANDANG PER ULASAN
        </span>
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(3, 1fr)', gap: 16, flex: 1 }}>
          <AxisCard
            num="SUDUT 01 · TOKSISITAS"
            title="Civil vs Toxic"
            values="1.872 Civil (87,35%) · 271 Toxic (12,65%) berdasarkan kamus slang & pelindung negasi."
            color="var(--osd-accent)"
          />
          <AxisCard
            num="SUDUT 02 · PEMULA"
            title="Ramah vs Permusuhan"
            values="90 Hostile (94,7%) vs 5 Welcoming (5,3%) dari 95 ulasan yang menyebut pemula."
            color={SKY}
          />
          <AxisCard
            num="SUDUT 03 · 4 KUADRAN"
            title="Silang Jempol × Toksisitas"
            values="Membongkar anomali ulasan yang memberi jempol naik tetapi mengutuk komunitasnya."
            color={AMBER}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 18,
            fontWeight: 700,
            color: '#E2E8F0',
            letterSpacing: '0.1em',
          }}
        >
          MATRIKS 4 KUADRAN SENTIMEN (n = 2.143)
        </span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: 18,
            flex: 1,
          }}
        >
          <Steps>
            <Step>
              <QuadrantCell
                tag="VOTED UP · CIVIL"
                title="Positif Murni"
                count="1.430"
                pct="66,73%"
                desc="Memuji kedalaman strategi, hero gratis, dan pengalaman main bersama teman."
                color={EMERALD}
              />
            </Step>
            <Step>
              <QuadrantCell
                tag="VOTED UP · TOXIC ★ TEMUAN KUNCI"
                title="Toxic-Positif (Bias)"
                count="104"
                pct="6,78% jempol naik"
                desc="Tetap merekomendasikan game, namun mengeluhkan toxic, smurf, dan stres mental."
                color={AMBER}
                highlight
              />
            </Step>
            <Step>
              <QuadrantCell
                tag="VOTED DOWN · CIVIL"
                title="Kritik Konstruktif"
                count="442"
                pct="20,63%"
                desc="Jempol turun tanpa makian — menyoroti patch, server, atau sistem matchmaking."
                color={SKY}
              />
            </Step>
            <Step>
              <QuadrantCell
                tag="VOTED DOWN · TOXIC"
                title="Toxic-Negatif"
                count="167"
                pct="7,79%"
                desc="Jempol turun penuh kemarahan — intimidasi tim, feeder, dan penolakan keras."
                color="var(--osd-accent)"
              />
            </Step>
          </Steps>
        </div>
      </div>
    </div>
  </SlideShell>
);

const QuoteProofCard = ({
  badge,
  hours,
  quote,
  source,
  color,
}: {
  badge: string;
  hours: string;
  quote: string;
  source: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '20px 24px',
      borderLeft: `4px solid ${color}`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 10,
      height: '100%',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color }}>{badge}</span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 16,
          color: '#E2E8F0',
          background: 'rgba(255,255,255,0.07)',
          padding: '3px 10px',
          borderRadius: 6,
        }}
      >
        {hours}
      </span>
    </div>
    <p style={{ fontSize: 22, color: '#F1F5F9', lineHeight: 1.4, margin: 0, fontStyle: 'italic' }}>
      &ldquo;{quote}&rdquo;
    </p>
    <div style={{ fontFamily: MONO, fontSize: 15, color: SUBTLE }}>{source}</div>
  </div>
);

const Slide09PlaytimeTrend: Page = () => (
  <SlideShell
    presenter="ORANG 3 · TEMUAN KOMUNITAS"
    presenterColor={AMBER}
    section="08 / JAM BERMAIN VS PAPARAN TOKSISITAS"
    title="Makin Lama Bermain, Risiko Keluhan Toksisitas Naik Lebih dari Dua Kali Lipat"
    evidence="Novice (<50j): 7,31% → Veteran (2.000j+): 16,25% (+2,22×) · Toxic-Positive naik 2,33% → 6,41%"
    citation="Lin et al. (2019)"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.14fr 0.86fr',
        gap: 28,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div
        style={{
          ...CARD_BASE,
          padding: '26px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              color: '#E2E8F0',
              letterSpacing: '0.08em',
            }}
          >
            TREN TOKSISITAS LINTAS JAM BERMAIN (n = 2.143)
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 17,
              fontWeight: 700,
              color: '#FCA5A5',
              background: CRIMSON_SOFT,
              padding: '5px 12px',
              borderRadius: 999,
            }}
          >
            2,22× LONJAKAN VETERAN
          </span>
        </div>

        <svg viewBox="0 0 860 460" style={{ width: '100%', flex: 1 }}>
          {/* Horizontal grid lines */}
          <line
            x1="72"
            y1="380"
            x2="830"
            y2="380"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.5"
          />
          <line
            x1="72"
            y1="295"
            x2="830"
            y2="295"
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="6 6"
          />
          <line
            x1="72"
            y1="210"
            x2="830"
            y2="210"
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="6 6"
          />
          <line
            x1="72"
            y1="125"
            x2="830"
            y2="125"
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="6 6"
          />
          <line
            x1="72"
            y1="40"
            x2="830"
            y2="40"
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="6 6"
          />

          {/* Y axis labels */}
          <text x="56" y="385" textAnchor="end" fill="#64748B" fontSize="18" fontFamily="monospace">
            0%
          </text>
          <text x="56" y="300" textAnchor="end" fill="#64748B" fontSize="18" fontFamily="monospace">
            5%
          </text>
          <text x="56" y="215" textAnchor="end" fill="#64748B" fontSize="18" fontFamily="monospace">
            10%
          </text>
          <text x="56" y="130" textAnchor="end" fill="#64748B" fontSize="18" fontFamily="monospace">
            15%
          </text>
          <text x="56" y="45" textAnchor="end" fill="#64748B" fontSize="18" fontFamily="monospace">
            20%
          </text>

          {/* Bars (scale: 1% = 17px, y = 380 - pct*17) */}
          {/* Novice: 7.31% -> h=124.3, y=255.7 */}
          <rect
            x="115"
            y="256"
            width="112"
            height="124"
            rx="10"
            fill="rgba(56, 189, 248, 0.35)"
            stroke="#38BDF8"
            strokeWidth="2"
          />
          <text
            x="171"
            y="240"
            textAnchor="middle"
            fill="#38BDF8"
            fontSize="24"
            fontWeight="800"
            fontFamily="monospace"
          >
            7,31%
          </text>

          {/* Intermediate: 11.44% -> h=194.5, y=185.5 */}
          <rect
            x="298"
            y="186"
            width="112"
            height="194"
            rx="10"
            fill="rgba(251, 191, 36, 0.30)"
            stroke="#FBBF24"
            strokeWidth="2"
          />
          <text
            x="354"
            y="170"
            textAnchor="middle"
            fill="#FBBF24"
            fontSize="24"
            fontWeight="800"
            fontFamily="monospace"
          >
            11,44%
          </text>

          {/* Advanced: 11.03% -> h=187.5, y=192.5 */}
          <rect
            x="481"
            y="193"
            width="112"
            height="187"
            rx="10"
            fill="rgba(251, 146, 60, 0.32)"
            stroke="#FB923C"
            strokeWidth="2"
          />
          <text
            x="537"
            y="177"
            textAnchor="middle"
            fill="#FB923C"
            fontSize="24"
            fontWeight="800"
            fontFamily="monospace"
          >
            11,03%
          </text>

          {/* Veteran: 16.25% -> h=276.25, y=103.75 */}
          <rect
            x="664"
            y="104"
            width="112"
            height="276"
            rx="10"
            fill="rgba(229, 72, 77, 0.48)"
            stroke="#E5484D"
            strokeWidth="2.5"
          />
          <text
            x="720"
            y="88"
            textAnchor="middle"
            fill="#FCA5A5"
            fontSize="26"
            fontWeight="900"
            fontFamily="monospace"
          >
            16,25%
          </text>

          {/* Toxic-Positive overlay trendline (2.33%, 4.12%, 4.45%, 6.41%) */}
          <polyline
            fill="none"
            stroke="#FBBF24"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="171,340 354,310 537,304 720,271"
          />
          <circle cx="171" cy="340" r="7" fill="#FBBF24" />
          <circle cx="354" cy="310" r="7" fill="#FBBF24" />
          <circle cx="537" cy="304" r="7" fill="#FBBF24" />
          <circle cx="720" cy="271" r="8" fill="#FBBF24" stroke="#0A0B0F" strokeWidth="2" />

          {/* X Axis Labels */}
          <text x="171" y="416" textAnchor="middle" fill="#E2E8F0" fontSize="20" fontWeight="700">
            Novice
          </text>
          <text
            x="171"
            y="442"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="17"
            fontFamily="monospace"
          >
            &lt;50j (n=301)
          </text>

          <text x="354" y="416" textAnchor="middle" fill="#E2E8F0" fontSize="20" fontWeight="700">
            Intermediate
          </text>
          <text
            x="354"
            y="442"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="17"
            fontFamily="monospace"
          >
            50–500j (n=437)
          </text>

          <text x="537" y="416" textAnchor="middle" fill="#E2E8F0" fontSize="20" fontWeight="700">
            Advanced
          </text>
          <text
            x="537"
            y="442"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="17"
            fontFamily="monospace"
          >
            500–2kj (n=562)
          </text>

          <text x="720" y="416" textAnchor="middle" fill="#FCA5A5" fontSize="20" fontWeight="800">
            Veteran
          </text>
          <text
            x="720"
            y="442"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="17"
            fontFamily="monospace"
          >
            2.000j+ (n=843)
          </text>
        </svg>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: `1px solid ${BORDER}`,
            paddingTop: 14,
            fontSize: 20,
            color: MUTED,
          }}
        >
          <span>■ Batang: Persentase Total Ulasan Toxic</span>
          <span style={{ color: AMBER }}>● Garis Kuning: Tren Toxic-Positive (2,33% → 6,41%)</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateRows: 'repeat(3, 1fr)', gap: 16 }}>
        <QuoteProofCard
          badge="PEMULA · HOSTILE"
          hours="1 JAM MAIN"
          quote="Played for 48 minutes. Got yelled at in 4 different languages, pinged 800 times, and reported by my own team."
          source="steamcommunity.com/profiles/76561198155748499/recommended/570/"
          color={SKY}
        />
        <QuoteProofCard
          badge="INDONESIA · TOXIC-POSITIVE"
          hours="2.585 JAM MAIN"
          quote="tolong banned permanen orang&quot; smurf , akun akun beli"
          source="Ulasan Bahasa Indonesia · Voted Up (Recommended) · AppID 570"
          color={AMBER}
        />
        <QuoteProofCard
          badge="VETERAN · TOXIC-POSITIVE"
          hours="11.686 JAM MAIN"
          quote="worst game ever, ruined my life. would queue again"
          source="steamcommunity.com/profiles/76561198199159083/recommended/570/"
          color="var(--osd-accent)"
        />
      </div>
    </div>
  </SlideShell>
);

const SarcasmCaseCard = ({
  hours,
  quote,
  lexiconVerdict,
  realMeaning,
}: {
  hours: string;
  quote: string;
  lexiconVerdict: string;
  realMeaning: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '20px 24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 12,
      height: '100%',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: EMERALD }}>
        VOTED UP · {hours}
      </span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 15,
          color: '#FCA5A5',
          background: CRIMSON_SOFT,
          padding: '4px 10px',
          borderRadius: 6,
        }}
      >
        KAMUS: {lexiconVerdict}
      </span>
    </div>
    <p
      style={{
        fontSize: 23,
        fontWeight: 600,
        color: '#F8FAFC',
        margin: 0,
        lineHeight: 1.35,
        fontStyle: 'italic',
      }}
    >
      &ldquo;{quote}&rdquo;
    </p>
    <div style={{ fontSize: 19, color: AMBER, lineHeight: 1.3 }}>→ Makna asli: {realMeaning}</div>
  </div>
);

const Slide10SarcasmTrap: Page = () => (
  <SlideShell
    presenter="ORANG 3 · TEMUAN KOMUNITAS"
    presenterColor={AMBER}
    section="09 / STUDI KASUS SARKASME & BATAS KAMUS"
    title="Saat Kamus Kata Biasa Kena Tipu Sindiran Halus Pemain Veteran"
    evidence="3 kasus nyata dari korpus (VOTED UP + tanpa kata makian eksplisit → lolos dari filter kamus)"
    citation="Weld et al. (2021)"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.16fr 0.84fr',
        gap: 28,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div style={{ display: 'grid', gridTemplateRows: 'repeat(3, 1fr)', gap: 16 }}>
        <SarcasmCaseCard
          hours="6.600 JAM"
          quote="Terrible, worst game ever... would recommend"
          lexiconVerdict="LOLOS (CIVIL)"
          realMeaning="Ironi klasik gamer — memuji lewat ejekan berlawanan."
        />
        <SarcasmCaseCard
          hours="758 JAM"
          quote="play this game if you want to destroy your mental health"
          lexiconVerdict="LOLOS (CIVIL)"
          realMeaning="Peringatan tekanan psikologis tanpa satu pun kata makian."
        />
        <SarcasmCaseCard
          hours="10.935 JAM"
          quote="This game robs you of your life, dont play it, i mean it"
          lexiconVerdict="LOLOS (CIVIL)"
          realMeaning="Kontradiksi ekstrem: jempol naik sambil melarang orang bermain."
        />
      </div>

      <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 20 }}>
        <Steps>
          <Step>
            <div
              style={{
                ...CARD_BASE,
                height: '100%',
                padding: '26px 30px',
                borderTop: '3px solid var(--osd-accent)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#FCA5A5',
                  letterSpacing: '0.08em',
                }}
              >
                KENAPA KAMUS &amp; HITUNG KATA GAGAL?
              </span>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 24,
                  fontSize: 23,
                  lineHeight: 1.5,
                  color: '#E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <li>
                  Hanya mengecek kemunculan kata kunci secara terpisah (<em>bag-of-words</em>).
                </li>
                <li>
                  Buta terhadap metafora (&ldquo;destroy mental health&rdquo;) dan humor gelap
                  gamer.
                </li>
                <li>Tak mampu menangkap ketegangan antara nada kalimat dan konteks komunitas.</li>
              </ul>
            </div>
          </Step>
          <Step>
            <div
              style={{
                ...CARD_BASE,
                height: '100%',
                padding: '26px 30px',
                borderTop: `3px solid ${VIOLET}`,
                background: `linear-gradient(150deg, ${SURFACE} 0%, rgba(167, 139, 250, 0.14) 100%)`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  color: VIOLET,
                  letterSpacing: '0.08em',
                }}
              >
                SOLUSI: MODEL PEMAHAM KONTEKS
              </span>
              <p style={{ fontSize: 24, color: '#F1F5F9', lineHeight: 1.48, margin: 0 }}>
                Sesuai rekomendasi <strong>Weld et al. (2021)</strong>, deteksi toksisitas di
                komunitas game membutuhkan model yang memahami <strong>urutan kalimat</strong> dan{' '}
                <strong>relasi konteks antar-kata</strong> — bukan sekadar daftar kata terlarang.
              </p>
              <div style={{ fontFamily: MONO, fontSize: 18, color: VIOLET }}>
                → Selanjutnya: Adu 3 Keluarga Arsitektur AI
              </div>
            </div>
          </Step>
        </Steps>
      </div>
    </div>
  </SlideShell>
);

const ModelArchCard = ({
  tier,
  analogy,
  name,
  feature,
  mechanism,
  tradeoff,
  color,
  diagram,
}: {
  tier: string;
  analogy: string;
  name: string;
  feature: string;
  mechanism: string;
  tradeoff: string;
  color: string;
  diagram: ReactNode;
}) => (
  <div
    style={{
      ...CARD_BASE,
      height: '100%',
      padding: '26px 28px',
      borderTop: `4px solid ${color}`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 16,
    }}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 16,
            fontWeight: 700,
            color,
            letterSpacing: '0.08em',
          }}
        >
          {tier}
        </span>
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--osd-text)', lineHeight: 1.18 }}>
        {name}
      </div>
      <div
        style={{
          fontSize: 20,
          fontWeight: 600,
          color,
          background: 'rgba(255,255,255,0.05)',
          border: `1px solid ${BORDER}`,
          borderRadius: 8,
          padding: '6px 12px',
          alignSelf: 'flex-start',
          marginTop: 2,
        }}
      >
        &ldquo;{analogy}&rdquo;
      </div>
    </div>

    <div
      style={{
        background: '#0D1017',
        border: `1px solid ${BORDER}`,
        borderRadius: 12,
        padding: '14px 16px',
        height: 150,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {diagram}
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 21, color: '#E2E8F0', lineHeight: 1.38 }}>
        <strong style={{ color }}>Ekstraksi:</strong> {feature}
      </div>
      <div style={{ fontSize: 21, color: '#CBD5E1', lineHeight: 1.38 }}>
        <strong style={{ color: '#E2E8F0' }}>Cara Kerja:</strong> {mechanism}
      </div>
      <div
        style={{
          fontSize: 20,
          color: MUTED,
          lineHeight: 1.35,
          borderTop: `1px solid ${BORDER}`,
          paddingTop: 10,
        }}
      >
        {tradeoff}
      </div>
    </div>
  </div>
);

const Slide11ThreeModels: Page = () => (
  <SlideShell
    presenter="ORANG 4 · ARSITEK AI"
    presenterColor={VIOLET}
    section="10 / ARSITEKTUR 3 KELUARGA MODEL"
    title="Tiga Cara Berbeda Mesin Membaca Ulasan: Kata, Urutan, hingga Konteks"
    evidence="Komparasi lintas generasi: Statistik TF-IDF · Deep Neural Sequence · Pretrained Transformer"
    citation="Zhou et al. (2016); Sanh et al. (2019)"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 24,
        flex: 1,
        minHeight: 0,
      }}
    >
      <Steps>
        <Step>
          <ModelArchCard
            tier="MODEL 01 · STATISTIK"
            name="Multinomial Naive Bayes"
            analogy="Si Penghitung Kata Cepat"
            feature="TF-IDF N-Gram (1–2), maks 6.000 fitur, sublinear TF."
            mechanism="Menghitung probabilitas independen tiap kata & pasangan kata (alpha = 0,3)."
            tradeoff="Ultra-cepat (0,001 ms) & mini (0,18 MB), tetapi buta terhadap urutan dan sindiran."
            color={SKY}
            diagram={
              <svg viewBox="0 0 360 110" style={{ width: '100%', height: '100%' }}>
                <rect
                  x="10"
                  y="18"
                  width="90"
                  height="28"
                  rx="6"
                  fill="rgba(56,189,248,0.18)"
                  stroke="#38BDF8"
                />
                <text
                  x="55"
                  y="37"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="14"
                  fontFamily="monospace"
                >
                  toxic: 0.82
                </text>
                <rect
                  x="10"
                  y="60"
                  width="90"
                  height="28"
                  rx="6"
                  fill="rgba(56,189,248,0.18)"
                  stroke="#38BDF8"
                />
                <text
                  x="55"
                  y="79"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="14"
                  fontFamily="monospace"
                >
                  smurf: 0.74
                </text>
                <line x1="104" y1="32" x2="178" y2="54" stroke="#64748B" strokeWidth="2" />
                <line x1="104" y1="74" x2="178" y2="54" stroke="#64748B" strokeWidth="2" />
                <rect
                  x="180"
                  y="30"
                  width="84"
                  height="48"
                  rx="10"
                  fill="#171C26"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <text
                  x="222"
                  y="59"
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontSize="15"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  P(y|x)
                </text>
                <line x1="264" y1="54" x2="296" y2="54" stroke="#38BDF8" strokeWidth="2" />
                <circle
                  cx="322"
                  cy="54"
                  r="22"
                  fill="rgba(56,189,248,0.22)"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <text
                  x="322"
                  y="59"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  0 / 1
                </text>
              </svg>
            }
          />
        </Step>
        <Step>
          <ModelArchCard
            tier="MODEL 02 · DEEP LEARNING"
            name="Bi-LSTM + Attention"
            analogy="Si Pembaca Urutan Dua Arah"
            feature="Integer sequence padding 120 token + Embedding 64-dim."
            mechanism="Membaca kalimat maju-mundur (64×2) lalu memberi bobot Attention pada kata kunci."
            tradeoff="Menangkap pola urutan & hemat memori (2,05 MB), namun kosakata terbatas korpus latih."
            color={AMBER}
            diagram={
              <svg viewBox="0 0 360 110" style={{ width: '100%', height: '100%' }}>
                <rect x="14" y="68" width="58" height="28" rx="6" fill="#171C26" stroke="#94A3B8" />
                <text
                  x="43"
                  y="86"
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="13"
                  fontFamily="monospace"
                >
                  tidak
                </text>
                <rect
                  x="92"
                  y="68"
                  width="58"
                  height="28"
                  rx="6"
                  fill="rgba(251,191,36,0.22)"
                  stroke="#FBBF24"
                  strokeWidth="2"
                />
                <text
                  x="121"
                  y="86"
                  textAnchor="middle"
                  fill="#FBBF24"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  toxic
                </text>
                <rect
                  x="170"
                  y="68"
                  width="58"
                  height="28"
                  rx="6"
                  fill="#171C26"
                  stroke="#94A3B8"
                />
                <text
                  x="199"
                  y="86"
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="13"
                  fontFamily="monospace"
                >
                  kok
                </text>
                <line x1="72" y1="82" x2="92" y2="82" stroke="#FBBF24" strokeWidth="2" />
                <line x1="150" y1="82" x2="170" y2="82" stroke="#FBBF24" strokeWidth="2" />
                <rect
                  x="64"
                  y="14"
                  width="114"
                  height="32"
                  rx="8"
                  fill="rgba(251,191,36,0.18)"
                  stroke="#FBBF24"
                  strokeWidth="2"
                />
                <text
                  x="121"
                  y="35"
                  textAnchor="middle"
                  fill="#FBBF24"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  ATTENTION
                </text>
                <line x1="43" y1="68" x2="105" y2="46" stroke="#64748B" strokeWidth="1.5" />
                <line x1="121" y1="68" x2="121" y2="46" stroke="#FBBF24" strokeWidth="2.5" />
                <line x1="199" y1="68" x2="137" y2="46" stroke="#64748B" strokeWidth="1.5" />
                <line x1="178" y1="30" x2="296" y2="54" stroke="#FBBF24" strokeWidth="2" />
                <circle
                  cx="322"
                  cy="54"
                  r="22"
                  fill="rgba(251,191,36,0.22)"
                  stroke="#FBBF24"
                  strokeWidth="2"
                />
                <text
                  x="322"
                  y="59"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  0 / 1
                </text>
              </svg>
            }
          />
        </Step>
        <Step>
          <ModelArchCard
            tier="MODEL 03 · TRANSFORMER (SOTA)"
            name="DistilBERT Fine-Tuned"
            analogy="Si Pemaham Konteks & Sindiran"
            feature="Sub-word WordPiece tokenizer + 6 lapis Multi-Head Self-Attention."
            mechanism="Menghubungkan setiap kata dengan seluruh kalimat sekaligus berbekal pra-latih besar."
            tradeoff="Paling peka terhadap sarkasme & konteks, namun bobot terbesar (256,1 MB · 3,41 ms)."
            color={VIOLET}
            diagram={
              <svg viewBox="0 0 360 110" style={{ width: '100%', height: '100%' }}>
                <rect
                  x="14"
                  y="70"
                  width="54"
                  height="26"
                  rx="6"
                  fill="rgba(167,139,250,0.16)"
                  stroke="#A78BFA"
                />
                <text
                  x="41"
                  y="88"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="12"
                  fontFamily="monospace"
                >
                  ruined
                </text>
                <rect
                  x="82"
                  y="70"
                  width="54"
                  height="26"
                  rx="6"
                  fill="rgba(167,139,250,0.16)"
                  stroke="#A78BFA"
                />
                <text
                  x="109"
                  y="88"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="12"
                  fontFamily="monospace"
                >
                  life
                </text>
                <rect
                  x="150"
                  y="70"
                  width="66"
                  height="26"
                  rx="6"
                  fill="rgba(167,139,250,0.28)"
                  stroke="#A78BFA"
                  strokeWidth="2"
                />
                <text
                  x="183"
                  y="88"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  queue+
                </text>
                <path
                  d="M41,70 C41,22 183,22 183,70"
                  fill="none"
                  stroke="#A78BFA"
                  strokeWidth="2"
                />
                <path
                  d="M41,70 C41,38 109,38 109,70"
                  fill="none"
                  stroke="rgba(167,139,250,0.55)"
                  strokeWidth="1.5"
                />
                <path
                  d="M109,70 C109,38 183,38 183,70"
                  fill="none"
                  stroke="rgba(167,139,250,0.55)"
                  strokeWidth="1.5"
                />
                <text
                  x="112"
                  y="22"
                  textAnchor="middle"
                  fill="#A78BFA"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  SELF-ATTENTION 6× LAYERS
                </text>
                <line x1="218" y1="54" x2="296" y2="54" stroke="#A78BFA" strokeWidth="2" />
                <circle
                  cx="322"
                  cy="54"
                  r="22"
                  fill="rgba(167,139,250,0.25)"
                  stroke="#A78BFA"
                  strokeWidth="2"
                />
                <text
                  x="322"
                  y="59"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  0 / 1
                </text>
              </svg>
            }
          />
        </Step>
      </Steps>
    </div>
  </SlideShell>
);

const GuardrailRow = ({
  badge,
  title,
  desc,
  color,
}: {
  badge: string;
  title: string;
  desc: string;
  color: string;
}) => (
  <div
    style={{
      background: SURFACE_ALT,
      border: `1px solid ${BORDER}`,
      borderLeft: `4px solid ${color}`,
      borderRadius: 12,
      padding: '16px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color }}>{badge}</span>
      <span style={{ fontSize: 23, fontWeight: 700, color: 'var(--osd-text)' }}>{title}</span>
    </div>
    <span style={{ fontSize: 20, color: MUTED, lineHeight: 1.38 }}>{desc}</span>
  </div>
);

const Slide12FairBenchmark: Page = () => (
  <SlideShell
    presenter="ORANG 4 · ARSITEK AI"
    presenterColor={VIOLET}
    section="11 / PROTOKOL PENGUJIAN ADIL (FAIR BENCHMARK)"
    title="Pembagian Ketat dan Bobot Kelas Seimbang Mencegah Model Menebak Aman"
    evidence="Split stratified seed=42: 1.456 Latih / 258 Validasi / 429 Uji Murni · Class Weights [0,572 ; 3,957]"
    citation="src/models/train_and_benchmark.py"
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
      <div
        style={{
          ...CARD_BASE,
          padding: '24px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              color: VIOLET,
              letterSpacing: '0.1em',
            }}
          >
            PEMBAGIAN DATA STRATIFIED (TOTAL = 2.143 · SEED = 42)
          </span>
          <span style={{ fontFamily: MONO, fontSize: 17, color: MUTED }}>
            PROPORSI TOXIC TETAP 12,65% DI TIAP BAGIAN
          </span>
        </div>
        <div style={{ height: 56, borderRadius: 12, overflow: 'hidden', display: 'flex', gap: 4 }}>
          <div
            style={{
              width: '68%',
              background: 'rgba(56, 189, 248, 0.25)',
              border: `1.5px solid ${SKY}`,
              borderRadius: '10px 4px 4px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: MONO,
              fontSize: 21,
              fontWeight: 700,
              color: '#E0F2FE',
            }}
          >
            TRAIN · 1.456 (68%)
          </div>
          <div
            style={{
              width: '12%',
              background: 'rgba(251, 191, 36, 0.25)',
              border: `1.5px solid ${AMBER}`,
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: MONO,
              fontSize: 19,
              fontWeight: 700,
              color: '#FEF3C7',
            }}
          >
            VAL · 258
          </div>
          <div
            style={{
              width: '20%',
              background: 'rgba(167, 139, 250, 0.30)',
              border: `1.5px solid ${VIOLET}`,
              borderRadius: '4px 10px 10px 4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: MONO,
              fontSize: 20,
              fontWeight: 800,
              color: '#F3E8FF',
            }}
          >
            TEST · 429 (20%)
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, flex: 1 }}>
        <div
          style={{
            ...CARD_BASE,
            padding: '26px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              color: '#FCA5A5',
              letterSpacing: '0.1em',
            }}
          >
            ATASI KETIMPANGAN KELAS (RASIO 7 : 1)
          </span>
          <p style={{ fontSize: 23, color: '#CBD5E1', lineHeight: 1.45, margin: 0 }}>
            Karena <strong>87,35%</strong> ulasan bersifat Civil, model malas yang selalu menebak
            &ldquo;Civil&rdquo; pun bisa meraih akurasi 87%. Kami menerapkan{' '}
            <strong>Balanced Class Weights</strong> pada fungsi loss:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div
              style={{
                background: SURFACE_ALT,
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: '18px 20px',
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 16, color: EMERALD }}>
                KELAS 0 · CIVIL (87,35%)
              </div>
              <div
                style={{
                  fontFamily: 'var(--osd-font-display)',
                  fontSize: 48,
                  fontWeight: 900,
                  color: EMERALD,
                  marginTop: 4,
                }}
              >
                0,572×
              </div>
              <div style={{ fontSize: 18, color: MUTED }}>Bobot penalti standar</div>
            </div>
            <div
              style={{
                background: CRIMSON_SOFT,
                border: '1px solid rgba(229, 72, 77, 0.40)',
                borderRadius: 12,
                padding: '18px 20px',
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 16, color: '#FCA5A5' }}>
                KELAS 1 · TOXIC (12,65%)
              </div>
              <div
                style={{
                  fontFamily: 'var(--osd-font-display)',
                  fontSize: 48,
                  fontWeight: 900,
                  color: 'var(--osd-accent)',
                  marginTop: 4,
                }}
              >
                3,957×
              </div>
              <div style={{ fontSize: 18, color: '#FCA5A5' }}>6,9× penalti jika lolos!</div>
            </div>
          </div>
        </div>

        <div
          style={{
            ...CARD_BASE,
            padding: '26px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              color: EMERALD,
              letterSpacing: '0.1em',
            }}
          >
            TIGA PENJAGA OBJEKTIVITAS BENCHMARK
          </span>
          <GuardrailRow
            badge="01"
            title="Held-out Test Murni (n = 429)"
            desc="Ketiga model diuji pada 429 ulasan identik yang tidak pernah dilihat selama pelatihan."
            color={SKY}
          />
          <GuardrailRow
            badge="02"
            title="Validation Checkpointing"
            desc="Bi-LSTM dan DistilBERT menyimpan bobot terbaik berdasarkan Macro F1 validasi (bukan epoch terakhir)."
            color={AMBER}
          />
          <GuardrailRow
            badge="03"
            title="Macro F1 Sebagai Hakim Utama"
            desc="Menilai keseimbangan Precision & Recall kedua kelas secara setara, bukan tertipu Akurasi semata."
            color={EMERALD}
          />
        </div>
      </div>
    </div>
  </SlideShell>
);

const ConfusionMini = ({
  name,
  tn,
  fp,
  fn,
  tp,
  color,
  highlight = false,
}: {
  name: string;
  tn: number;
  fp: number;
  fn: number;
  tp: number;
  color: string;
  highlight?: boolean;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '16px 20px',
      borderColor: highlight ? 'rgba(52, 211, 153, 0.45)' : BORDER,
      background: highlight
        ? 'linear-gradient(145deg, #12151C 0%, rgba(52, 211, 153, 0.10) 100%)'
        : SURFACE,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 10,
      height: '100%',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 21, fontWeight: 700, color }}>{name}</span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 16,
          fontWeight: 700,
          color: fn <= 10 ? EMERALD : '#FCA5A5',
          background: fn <= 10 ? EMERALD_SOFT : CRIMSON_SOFT,
          padding: '4px 10px',
          borderRadius: 6,
        }}
      >
        TOXIC LOLOS (FN): {fn}
      </span>
    </div>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '110px 1fr 1fr',
        gap: 8,
        alignItems: 'center',
        fontFamily: MONO,
      }}
    >
      <div />
      <div style={{ fontSize: 14, color: SUBTLE, textAlign: 'center' }}>PRED CIVIL</div>
      <div style={{ fontSize: 14, color: SUBTLE, textAlign: 'center' }}>PRED TOXIC</div>

      <div style={{ fontSize: 14, color: MUTED }}>ASLI CIVIL</div>
      <div
        style={{
          background: 'rgba(52,211,153,0.16)',
          borderRadius: 8,
          padding: '8px 0',
          textAlign: 'center',
          fontSize: 21,
          fontWeight: 800,
          color: EMERALD,
        }}
      >
        {tn}
      </div>
      <div
        style={{
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 8,
          padding: '8px 0',
          textAlign: 'center',
          fontSize: 21,
          fontWeight: 700,
          color: MUTED,
        }}
      >
        {fp}
      </div>

      <div style={{ fontSize: 14, color: MUTED }}>ASLI TOXIC</div>
      <div
        style={{
          background:
            fn > 25
              ? 'rgba(229,72,77,0.28)'
              : fn > 15
                ? 'rgba(251,191,36,0.20)'
                : 'rgba(52,211,153,0.14)',
          border: fn > 25 ? '1px solid rgba(229,72,77,0.55)' : 'none',
          borderRadius: 8,
          padding: '8px 0',
          textAlign: 'center',
          fontSize: 21,
          fontWeight: 900,
          color: fn > 25 ? '#FCA5A5' : fn > 15 ? AMBER : EMERALD,
        }}
      >
        {fn}
      </div>
      <div
        style={{
          background: 'rgba(167,139,250,0.22)',
          borderRadius: 8,
          padding: '8px 0',
          textAlign: 'center',
          fontSize: 21,
          fontWeight: 800,
          color: '#E9D5FF',
        }}
      >
        {tp}
      </div>
    </div>
  </div>
);

const MetricBarRow = ({
  label,
  f1,
  pct,
  color,
}: {
  label: string;
  f1: string;
  pct: string;
  color: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '210px 1fr 90px',
      gap: 16,
      alignItems: 'center',
    }}
  >
    <span style={{ fontSize: 21, fontWeight: 600, color: '#E2E8F0' }}>{label}</span>
    <div
      style={{
        height: 22,
        borderRadius: 999,
        background: 'rgba(255,255,255,0.07)',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: pct, height: '100%', background: color, borderRadius: 999 }} />
    </div>
    <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 800, color, textAlign: 'right' }}>
      {f1}
    </span>
  </div>
);

const Slide13BenchmarkResults: Page = () => (
  <SlideShell
    presenter="ORANG 4 · ARSITEK AI"
    presenterColor={VIOLET}
    section="12 / HASIL EVALUASI & BEDAH CONFUSION MATRIX"
    title="DistilBERT Unggul di Macro F1 0,8786 dan Menekan Toxic Lolos dari 41 ke 9"
    evidence="Held-out Test (n = 429: 375 Civil, 54 Toxic) · DistilBERT Recall 0,8967 · Bi-LSTM 2,05 MB · NB 0,001 ms"
    citation="models/benchmark_results.json"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.16fr 0.84fr',
        gap: 26,
        flex: 1,
        minHeight: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div
          style={{
            ...CARD_BASE,
            padding: '22px 26px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 17,
              fontWeight: 700,
              color: VIOLET,
              letterSpacing: '0.1em',
            }}
          >
            TABEL KOMPARASI PERFORMA (TEST n = 429)
          </span>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 21 }}>
            <thead>
              <tr
                style={{
                  borderBottom: `1px solid ${BORDER_STRONG}`,
                  color: MUTED,
                  fontFamily: MONO,
                  fontSize: 16,
                }}
              >
                <th style={{ textAlign: 'left', padding: '8px 0' }}>MODEL</th>
                <th style={{ textAlign: 'right', padding: '8px 8px' }}>AKURASI</th>
                <th style={{ textAlign: 'right', padding: '8px 8px' }}>MACRO F1</th>
                <th style={{ textAlign: 'right', padding: '8px 8px' }}>LATENSI</th>
                <th style={{ textAlign: 'right', padding: '8px 0' }}>UKURAN</th>
              </tr>
            </thead>
            <tbody style={{ fontFamily: MONO, fontVariantNumeric: 'tabular-nums' }}>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                <td
                  style={{
                    padding: '14px 0',
                    fontFamily: 'var(--osd-font-body)',
                    fontWeight: 600,
                    color: SKY,
                  }}
                >
                  Naive Bayes
                </td>
                <td style={{ textAlign: 'right', padding: '14px 8px', color: '#E2E8F0' }}>
                  90,44%
                </td>
                <td
                  style={{ textAlign: 'right', padding: '14px 8px', color: SKY, fontWeight: 700 }}
                >
                  0,6681
                </td>
                <td
                  style={{
                    textAlign: 'right',
                    padding: '14px 8px',
                    color: EMERALD,
                    fontWeight: 700,
                  }}
                >
                  0,001 ms
                </td>
                <td style={{ textAlign: 'right', padding: '14px 0', color: MUTED }}>0,184 MB</td>
              </tr>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                <td
                  style={{
                    padding: '14px 0',
                    fontFamily: 'var(--osd-font-body)',
                    fontWeight: 600,
                    color: AMBER,
                  }}
                >
                  Bi-LSTM + Attn
                </td>
                <td style={{ textAlign: 'right', padding: '14px 8px', color: '#E2E8F0' }}>
                  90,68%
                </td>
                <td
                  style={{ textAlign: 'right', padding: '14px 8px', color: AMBER, fontWeight: 700 }}
                >
                  0,7847
                </td>
                <td style={{ textAlign: 'right', padding: '14px 8px', color: '#E2E8F0' }}>
                  0,509 ms
                </td>
                <td
                  style={{ textAlign: 'right', padding: '14px 0', color: AMBER, fontWeight: 700 }}
                >
                  2,049 MB
                </td>
              </tr>
              <tr style={{ background: 'rgba(52, 211, 153, 0.08)' }}>
                <td
                  style={{
                    padding: '14px 8px',
                    fontFamily: 'var(--osd-font-body)',
                    fontWeight: 800,
                    color: EMERALD,
                  }}
                >
                  DistilBERT ★
                </td>
                <td
                  style={{
                    textAlign: 'right',
                    padding: '14px 8px',
                    color: EMERALD,
                    fontWeight: 800,
                  }}
                >
                  94,41%
                </td>
                <td
                  style={{
                    textAlign: 'right',
                    padding: '14px 8px',
                    color: EMERALD,
                    fontWeight: 900,
                  }}
                >
                  0,8786
                </td>
                <td style={{ textAlign: 'right', padding: '14px 8px', color: '#E2E8F0' }}>
                  3,411 ms
                </td>
                <td style={{ textAlign: 'right', padding: '14px 8px', color: '#FCA5A5' }}>
                  256,1 MB
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          style={{
            ...CARD_BASE,
            padding: '22px 26px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 17,
              fontWeight: 700,
              color: '#E2E8F0',
              letterSpacing: '0.1em',
            }}
          >
            GRAFIK MACRO F1 (HAKIM UTAMA)
          </span>
          <MetricBarRow label="Naive Bayes" f1="0,6681" pct="66.8%" color={SKY} />
          <MetricBarRow label="Bi-LSTM + Attn" f1="0,7847" pct="78.5%" color={AMBER} />
          <MetricBarRow label="DistilBERT" f1="0,8786" pct="87.9%" color={EMERALD} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, flex: 1 }}>
          <div style={{ ...CARD_BASE, padding: '16px 18px', borderTop: `3px solid ${EMERALD}` }}>
            <div style={{ fontFamily: MONO, fontSize: 15, color: EMERALD, fontWeight: 700 }}>
              JUARA AKURASI
            </div>
            <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)', marginTop: 4 }}>
              DistilBERT
            </div>
            <div style={{ fontSize: 17, color: MUTED, marginTop: 2 }}>
              Deteksi 45 dari 54 ulasan toxic
            </div>
          </div>
          <div style={{ ...CARD_BASE, padding: '16px 18px', borderTop: `3px solid ${AMBER}` }}>
            <div style={{ fontFamily: MONO, fontSize: 15, color: AMBER, fontWeight: 700 }}>
              JUARA EFISIENSI
            </div>
            <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)', marginTop: 4 }}>
              Bi-LSTM 2,05 MB
            </div>
            <div style={{ fontSize: 17, color: MUTED, marginTop: 2 }}>
              125× lebih kecil dari DistilBERT
            </div>
          </div>
          <div style={{ ...CARD_BASE, padding: '16px 18px', borderTop: `3px solid ${SKY}` }}>
            <div style={{ fontFamily: MONO, fontSize: 15, color: SKY, fontWeight: 700 }}>
              JUARA KECEPATAN
            </div>
            <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)', marginTop: 4 }}>
              NB 0,001 ms
            </div>
            <div style={{ fontSize: 17, color: MUTED, marginTop: 2 }}>
              Instan untuk filter awal skala besar
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateRows: 'repeat(3, 1fr)', gap: 14, minHeight: 0 }}>
        <Steps>
          <Step>
            <ConfusionMini
              name="1. Naive Bayes (TF-IDF)"
              tn={375}
              fp={0}
              fn={41}
              tp={13}
              color={SKY}
            />
          </Step>
          <Step>
            <ConfusionMini
              name="2. Bi-LSTM + Attention"
              tn={356}
              fp={19}
              fn={21}
              tp={33}
              color={AMBER}
            />
          </Step>
          <Step>
            <ConfusionMini
              name="3. DistilBERT (SOTA)"
              tn={360}
              fp={15}
              fn={9}
              tp={45}
              color={EMERALD}
              highlight
            />
          </Step>
        </Steps>
      </div>
    </div>
  </SlideShell>
);

const ArchLayerBox = ({
  badge,
  title,
  items,
  color,
}: {
  badge: string;
  title: string;
  items: string;
  color: string;
}) => (
  <div
    style={{
      background: SURFACE_ALT,
      border: `1px solid ${BORDER}`,
      borderTop: `3px solid ${color}`,
      borderRadius: 12,
      padding: '18px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}
  >
    <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color }}>{badge}</span>
    <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--osd-text)' }}>{title}</span>
    <span style={{ fontFamily: MONO, fontSize: 17, color: MUTED, lineHeight: 1.38 }}>{items}</span>
  </div>
);

const WebFeatureCard = ({
  num,
  title,
  desc,
  tag,
  color,
}: {
  num: string;
  title: string;
  desc: string;
  tag: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '22px 26px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 10,
      height: '100%',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color }}>{num}</span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 15,
          color: MUTED,
          background: 'rgba(255,255,255,0.05)',
          padding: '4px 10px',
          borderRadius: 6,
        }}
      >
        {tag}
      </span>
    </div>
    <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--osd-text)', lineHeight: 1.2 }}>
      {title}
    </div>
    <p style={{ fontSize: 21, color: MUTED, lineHeight: 1.42, margin: 0 }}>{desc}</p>
  </div>
);

const Slide14WebArchitecture: Page = () => (
  <SlideShell
    presenter="ORANG 5 · IMPLEMENTASI & PENUTUP"
    presenterColor={EMERALD}
    section="13 / IMPLEMENTASI SISTEM WEB STEAMGUARD"
    title="Dari Kode Python Menjadi Website Interaktif FastAPI + Next.js 16"
    evidence="Arsitektur terpisah: FastAPI v1.2 + Pydantic v2 + Parquet → Next.js 16.4 + Tailwind CSS v4"
    citation="src/api/main.py · frontend/src/app/page.tsx"
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
      <div
        style={{
          ...CARD_BASE,
          padding: '22px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 17,
              fontWeight: 700,
              color: EMERALD,
              letterSpacing: '0.1em',
            }}
          >
            ARSITEKTUR DEPLOYMENT END-TO-END
          </span>
          <span style={{ fontFamily: MONO, fontSize: 16, color: MUTED }}>
            IN-MEMORY MODEL CACHE · JSON CONTRACT
          </span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 42px 1fr 42px 1fr',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <ArchLayerBox
            badge="01 · DATA & ARTIFACTS"
            title="Parquet + 3 Model AI"
            items="dota2_processed.parquet · .joblib · .pt · safetensors"
            color={SKY}
          />
          <div style={{ textAlign: 'center', fontFamily: MONO, fontSize: 28, color: SUBTLE }}>
            →
          </div>
          <ArchLayerBox
            badge="02 · BACKEND SERVICE"
            title="FastAPI + Pydantic v2"
            items="/api/v1/overview · /reviews · /benchmark · /predict"
            color={AMBER}
          />
          <div style={{ textAlign: 'center', fontFamily: MONO, fontSize: 28, color: SUBTLE }}>
            →
          </div>
          <ArchLayerBox
            badge="03 · WEB INTERFACE"
            title="Next.js 16 + Tailwind v4"
            items="Editorial Telemetry Bento Grid · Real-time Inference"
            color={EMERALD}
          />
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 18,
          flex: 1,
        }}
      >
        <WebFeatureCard
          num="MODUL 01"
          title="Ringkasan Awam & Indeks Komunitas"
          desc="Menyajikan Community Toxicity Index (12,65%), Beginner Barrier (94,7/100), dan grafik Playtime Horizon dalam satu layar."
          tag="EXECUTIVE VIEW"
          color={SKY}
        />
        <WebFeatureCard
          num="MODUL 02"
          title="Peta Kata (Word Cloud) Terintegrasi"
          desc="Menampilkan visualisasi kata dominan keseluruhan serta kontras kosakata kasar vs ramah selaras temuan sidang."
          tag="NLP EXPLORER"
          color={AMBER}
        />
        <WebFeatureCard
          num="MODUL 03"
          title="Arsip Bukti 2.143 Ulasan + Unduh Dataset"
          desc="Pencarian paginasi per kuadran & jam bermain lengkap dengan permalink resmi Steam serta tombol ekspor CSV/Parquet."
          tag="PROOF ARCHIVE"
          color={VIOLET}
        />
        <WebFeatureCard
          num="MODUL 04"
          title="Live Simulator Uji Ulasan (4-Engine)"
          desc="Pengguna mengetik ulasan kustom untuk diuji langsung oleh Naive Bayes, Bi-LSTM, DistilBERT, atau Soft-Voting Ensemble."
          tag="LIVE INFERENCE"
          color={EMERALD}
        />
      </div>
    </div>
  </SlideShell>
);

const ConclusionAnswer = ({ code, text }: { code: string; text: string }) => (
  <div
    style={{
      background: SURFACE_ALT,
      border: `1px solid ${BORDER}`,
      borderRadius: 12,
      padding: '16px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}
  >
    <span style={{ fontFamily: MONO, fontSize: 16, fontWeight: 700, color: EMERALD }}>{code}</span>
    <span style={{ fontSize: 21, color: '#E2E8F0', lineHeight: 1.4 }}>{text}</span>
  </div>
);

const Slide15Conclusion: Page = () => (
  <SlideShell
    presenter="ORANG 5 · IMPLEMENTASI & PENUTUP"
    presenterColor={EMERALD}
    section="14 / KESIMPULAN, KETERBATASAN & SARAN"
    title="Menjawab Tuntas Tiga Rumusan Masalah dan Memetakan Riset Lanjutan"
    evidence="Seluruh target terukur terpenuhi · Skrip validasi manual tersedia: src/models/gold_standard.py"
    citation="Evaluasi objektif & roadmap pengembangan"
  >
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.22fr 0.89fr 0.89fr',
        gap: 22,
        flex: 1,
        minHeight: 0,
      }}
    >
      <Steps>
        <Step>
          <div
            style={{
              ...CARD_BASE,
              height: '100%',
              padding: '24px 26px',
              borderTop: `4px solid ${EMERALD}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 700,
                color: EMERALD,
                letterSpacing: '0.1em',
              }}
            >
              01 · KESIMPULAN (JAWABAN RM1–RM3)
            </span>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                flex: 1,
                justifyContent: 'space-between',
              }}
            >
              <ConclusionAnswer
                code="JAWABAN RM1 · CELAH RATING"
                text="Rating 71,58% positif menyembunyikan 94,7% peringatan pemula, 12,65% toksisitas, 6,78% Toxic-Positive, serta lonjakan 2,22× pada veteran."
              />
              <ConclusionAnswer
                code="JAWABAN RM2 · NLP BILINGUAL"
                text="Pipeline regex + filter EN/ID + pelindung negasi 2-kata menyaring 4.002 ulasan menjadi 2.143 korpus bersih tanpa salah hukum kalimat sanggahan."
              />
              <ConclusionAnswer
                code="JAWABAN RM3 · ADU 3 MODEL"
                text="DistilBERT juara Macro F1 (0,8786 · Akurasi 94,41% · FN turun 41→9); Bi-LSTM hemat ukuran (2,05 MB); Naive Bayes tercepat (0,001 ms)."
              />
            </div>
          </div>
        </Step>

        <Step>
          <div
            style={{
              ...CARD_BASE,
              height: '100%',
              padding: '24px 26px',
              borderTop: `4px solid ${AMBER}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 700,
                color: AMBER,
                letterSpacing: '0.1em',
              }}
            >
              02 · KETERBATASAN
            </span>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                flex: 1,
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  background: SURFACE_ALT,
                  borderRadius: 12,
                  padding: '16px 18px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)' }}>
                  Sarkasme Berlapis
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                  Pelabelan awal berbasis kamus (<em>weak supervision</em>) masih dapat terkecoh
                  ironi ekstrem tanpa kata kunci.
                </div>
              </div>
              <div
                style={{
                  background: SURFACE_ALT,
                  borderRadius: 12,
                  padding: '16px 18px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)' }}>
                  Ukuran Model Transformer
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                  Bobot DistilBERT sebesar 256,1 MB memerlukan memori dan waktu inferensi lebih
                  tinggi (3,41 ms) dibanding Bi-LSTM.
                </div>
              </div>
              <div
                style={{
                  background: SURFACE_ALT,
                  borderRadius: 12,
                  padding: '16px 18px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)' }}>
                  Sumber Teks Toko
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                  Data bersumber dari ulasan publik Steam, belum mencakup log chat atau komunikasi
                  suara <em>in-game</em>.
                </div>
              </div>
            </div>
          </div>
        </Step>

        <Step>
          <div
            style={{
              ...CARD_BASE,
              height: '100%',
              padding: '24px 26px',
              borderTop: `4px solid ${SKY}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 700,
                color: SKY,
                letterSpacing: '0.1em',
              }}
            >
              03 · SARAN LANJUT
            </span>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                flex: 1,
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  background: SURFACE_ALT,
                  borderRadius: 12,
                  padding: '16px 18px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)' }}>
                  Uji Manual &amp; Cohen&apos;s Kappa
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                  Menuntaskan anotasi 250 sampel blind-test oleh 2 penilai manusia via{' '}
                  <code style={{ fontFamily: MONO, color: SKY }}>gold_standard.py</code>.
                </div>
              </div>
              <div
                style={{
                  background: SURFACE_ALT,
                  borderRadius: 12,
                  padding: '16px 18px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)' }}>
                  Kompresi ONNX / INT8
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                  Mengkuantisasi DistilBERT agar ukurannya menyusut signifikan tanpa mengorbankan
                  Macro F1.
                </div>
              </div>
              <div
                style={{
                  background: SURFACE_ALT,
                  borderRadius: 12,
                  padding: '16px 18px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--osd-text)' }}>
                  Ekspansi Lintas Game
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 4, lineHeight: 1.4 }}>
                  Memperluas indeks pembanding ke judul kompetitif lain seperti CS2, Valorant, atau
                  League of Legends.
                </div>
              </div>
            </div>
          </div>
        </Step>
      </Steps>
    </div>
  </SlideShell>
);

const ReferenceRow = ({
  num,
  authors,
  title,
  venue,
  focus,
  color,
}: {
  num: string;
  authors: string;
  title: string;
  venue: string;
  focus: string;
  color: string;
}) => (
  <div
    style={{
      ...CARD_BASE,
      padding: '15px 24px',
      display: 'grid',
      gridTemplateColumns: '56px 1fr 270px',
      gap: 20,
      alignItems: 'center',
    }}
  >
    <span
      style={{
        fontFamily: MONO,
        fontSize: 19,
        fontWeight: 800,
        color,
        background: 'rgba(255,255,255,0.05)',
        border: `1px solid ${BORDER}`,
        borderRadius: 8,
        height: 44,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {num}
    </span>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
      <div
        style={{
          fontSize: 21,
          fontWeight: 700,
          color: '#F8FAFC',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {authors} — <span style={{ fontWeight: 500, color: '#CBD5E1' }}>{title}</span>
      </div>
      <div style={{ fontSize: 18, color: MUTED }}>{venue}</div>
    </div>
    <div
      style={{
        fontFamily: MONO,
        fontSize: 15,
        fontWeight: 700,
        color,
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid ${BORDER}`,
        borderRadius: 8,
        padding: '7px 12px',
        textAlign: 'center',
      }}
    >
      {focus}
    </div>
  </div>
);

const Slide16ReferencesClosing: Page = () => (
  <SlideShell
    presenter="ORANG 5 · IMPLEMENTASI & PENUTUP"
    presenterColor={EMERALD}
    section="15 / DAFTAR PUSTAKA & PENUTUP"
    title="Landasan Ilmiah Penelitian dan Terima Kasih"
    evidence="5 Rujukan Ilmiah Terverifikasi · Kode, Dataset Parquet & Dashboard Web Siap Didemokan"
    citation="SteamGuard Dota 2 Team"
  >
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 20,
        flex: 1,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <ReferenceRow
          num="[1]"
          authors="Lin, D., Bezemer, C.-P., Zou, Y., & Hassan, A. E. (2019)"
          title="An empirical study of game reviews on the Steam platform"
          venue="Empirical Software Engineering, 24(1), 170–207 · DOI: 10.1007/s10664-018-9627-4"
          focus="RATING & PLAYTIME STEAM"
          color={SKY}
        />
        <ReferenceRow
          num="[2]"
          authors="Weld, H., Huang, G., Lee, J., Zhang, T., Wang, K., Guo, X., Long, S., Poon, J., & Han, C. (2021)"
          title="CONDA: A Contextual Dual-Annotated Dataset for In-Game Toxicity Understanding and Detection"
          venue="Findings of ACL-IJCNLP 2021, 2406–2416 · arXiv:2106.06213"
          focus="KONTEKS & SARKASME GAME"
          color={AMBER}
        />
        <ReferenceRow
          num="[3]"
          authors="Wijkstra, M., Rogers, K., Mandryk, R. L., Veltkamp, R. C., & Frommel, J. (2024)"
          title="How To Tame a Toxic Player? A Systematic Literature Review on Intervention Systems for Toxicity in Online Video Games"
          venue="Proceedings of the ACM on Human-Computer Interaction, 8(CHI PLAY), 1–32"
          focus="TOKSISITAS & PEMULA"
          color="var(--osd-accent)"
        />
        <ReferenceRow
          num="[4]"
          authors="Zhou, P., Shi, W., Tian, J., Qi, Z., Li, B., Hao, H., & Xu, B. (2016)"
          title="Attention-Based Bidirectional Long Short-Term Memory Networks for Relation Classification"
          venue="Proceedings of ACL 2016 (Volume 2: Short Papers), 207–212"
          focus="ARSITEKTUR BI-LSTM + ATTN"
          color={VIOLET}
        />
        <ReferenceRow
          num="[5]"
          authors="Sanh, V., Debut, L., Chaumond, J., & Wolf, T. (2019)"
          title="DistilBERT, a distilled version of BERT: smaller, faster, cheaper and lighter"
          venue="NeurIPS EMC² Workshop 2019 · arXiv:1910.01108"
          focus="ARSITEKTUR DISTILBERT"
          color={EMERALD}
        />
      </div>

      <div
        style={{
          ...CARD_BASE,
          padding: '22px 32px',
          borderColor: 'rgba(52, 211, 153, 0.36)',
          background:
            'linear-gradient(125deg, rgba(18, 21, 28, 0.96) 0%, rgba(52, 211, 153, 0.12) 60%, rgba(229, 72, 77, 0.12) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 28,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div
            style={{
              fontFamily: 'var(--osd-font-display)',
              fontSize: 34,
              fontWeight: 900,
              color: 'var(--osd-text)',
            }}
          >
            Terima Kasih · Sesi Tanya Jawab &amp; Demo Langsung
          </div>
          <div style={{ fontSize: 21, color: MUTED }}>
            Seluruh angka di slide, repositori, dan Dashboard Web SteamGuard 100% tersinkronisasi
            dari 2.143 ulasan nyata Dota 2.
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 6,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              color: EMERALD,
              background: EMERALD_SOFT,
              border: '1px solid rgba(52, 211, 153, 0.35)',
              padding: '6px 14px',
              borderRadius: 8,
            }}
          >
            datamining-teambased
          </span>
          <span style={{ fontFamily: MONO, fontSize: 16, color: SUBTLE }}>
            FastAPI :8000 · Next.js :3000
          </span>
        </div>
      </div>
    </div>
  </SlideShell>
);

export const meta: SlideMeta = {
  title: 'SteamGuard — Analisis Sentimen & Toksisitas Dota 2',
  createdAt: '2026-12-07T02:19:02.348Z',
};

export const notes: (string | undefined)[] = [
  `[ORANG 1 — PEMBUKA | ~45 detik]
Selamat pagi/siang Bapak/Ibu dosen penguji dan rekan-rekan sekalian.
Hari ini tim kami yang terdiri dari 5 orang akan mempresentasikan SteamGuard — sebuah proyek Data Mining dan Sentiment Intelligence untuk membongkar sisi gelap komunitas Dota 2 di balik rating positif toko Steam.

Secara singkat, kami menambang 4.002 ulasan nyata, menyaringnya menjadi 2.143 ulasan bersih berbahasa Inggris dan Indonesia, menemukan bahwa 94,7% ulasan soal pemula justru berisi peringatan keras, lalu mengadu tiga keluarga model AI hingga mencapai Macro F1 0,8786.

Presentasi ini kami rangkai seperti alur cerita dari latar belakang sampai demo website. Mari kita mulai dari paradoks pertama.`,
  `[ORANG 1 — LATAR BELAKANG | ~60 detik]
Bayangkan seseorang yang penasaran ingin mencoba Dota 2. Hal pertama yang dilihat di halaman toko Steam adalah angka hijau di sisi kiri: 71,58% ulasan memberi jempol naik. Kesannya, game ini sangat ramah dan aman untuk dicoba.

Namun begitu kami membedah isi teks ulasannya, muncul paradoks di sisi kanan: dari 95 ulasan yang secara spesifik membahas pengalaman pemula, 90 di antaranya — atau 94,7% — justru berisi peringatan keras agar pemula berhati-hati atau tidak usah main sama sekali karena intimidasi tim dan serbuan akun smurf.

Temuan ini selaras dengan studi empiris Lin et al. (2019) tentang ketimpangan sentimen ulasan Steam serta kajian toksisitas game daring oleh Wijkstra et al. (2024). Rating jempol biner gagal menceritakan kesehatan komunitas — di situlah SteamGuard hadir.`,
  `[ORANG 1 — RUMUSAN MASALAH, TUJUAN & MANFAAT | ~60 detik]
Dari paradoks tadi, kami mengerucutkan proyek ini menjadi tiga pertanyaan utama yang akan kami jawab tuntas hingga akhir presentasi:
Pertama, seberapa besar celah antara jempol positif Steam dan keluhan toksisitas maupun hambatan pemula?
Kedua, bagaimana membangun alur pembersihan teks yang tahan terhadap kata sanggahan dan bahasa gaul Inggris–Indonesia?
Ketiga, di antara model statistik Naive Bayes, deep learning Bi-LSTM + Attention, dan Transformer DistilBERT, mana yang paling andal?

Tujuannya jelas dan terukur: menghasilkan skor indeks objektif, pipeline NLP bilingual, dan benchmark model yang dipublikasikan sebagai web interaktif. Manfaatnya ganda — memberi gambaran jujur bagi pemain awam, sekaligus menjadi rujukan teknis moderasi teks game seperti yang dibahas Weld et al. (2021).`,
  `[ORANG 1 — BATASAN MASALAH & OPERAN KE ORANG 2 | ~60 detik]
Agar penelitian ini fokus, objektif, dan tidak melebar, kami menetapkan empat batasan ruang lingkup yang tegas:
Pertama, objek data kami adalah ulasan publik toko Steam Dota 2 AppID 570 — bukan log chat di dalam pertandingan.
Kedua, kami memfokuskan bahasa Inggris (1.809 ulasan) dan Indonesia (334 ulasan) agar kamus slang dan tokenizer bekerja presisi.
Ketiga, metode dibatasi pada tiga keluarga arsitektur AI untuk perbandingan lintas generasi: statistik TF-IDF, sekuensial Bi-LSTM, dan Transformer DistilBERT.
Keempat, pelabelan menggunakan lexicon-guided weak supervision dengan pelindung negasi, dilengkapi skrip gold_standard.py untuk uji manual 250 sampel.

Di bagian bawah terlihat peta perjalanan proyek dari awal sampai menjadi website publik. Untuk membedah bagaimana 4.002 data mentah ini ditambang dan dibersihkan, saya serahkan kepada rekan saya, Orang 2.`,
  `[ORANG 2 — SCRAPING DATA STEAM | ~60 detik]
Terima kasih Orang 1. Sekarang saya jelaskan bagaimana kami mengumpulkan bahan baku datanya secara sah dan terstruktur lewat skrip steam_scraper.py.

Alih-alih membuka browser satu per satu, kami memanfaatkan jalur JSON resmi milik Steam di /ajaxappreviews/570. Skrip berjalan seperti estafet menggunakan token cursor — tiap tarikan mengambil 100 ulasan sekaligus sambil menyaring duplikat berdasarkan recommendation_id hingga terkumpul 4.002 ulasan mentah.

Yang menarik, bukan hanya teks ulasannya yang kami simpan. Kami juga mengonversi total menit main menjadi jam bermain nyata, serta otomatis membentuk tautan permalink Steam resmi per penulis agar setiap kutipan di riset ini bisa dibuktikan keasliannya.`,
  `[ORANG 2 — PREPROCESSING & ATURAN NEGASI | ~60 detik]
Data mentah dari Steam terkenal berantakan — penuh tag BBCode seperti [h1], tautan acak, sampai gambar ASCII art copypasta.

Melalui preprocess.py, kami menjalankan corong penyaringan bertahap di bagian atas: dari 4.002 ulasan mentah, kami bersihkan noise formatnya, lalu menyaring ketat hanya ulasan berbahasa Inggris (1.809) dan Indonesia (334) sesuai Batasan Masalah sehingga tersisa 2.143 ulasan bersih berkualitas tinggi.

Satu detail penting untuk menjawab Rumusan Masalah kedua ada di kanan: aturan pelindung negasi dua kata. Jika pemain menulis "komunitasnya tidak toxic kok", jendela negasi mendeteksi kata "tidak" sebelum "toxic" sehingga ulasan tidak salah dicap kasar. Sekarang mari lihat kata apa saja yang paling mendominasi korpus ini.`,
  `[ORANG 2 — WORD CLOUD & OPERAN KE ORANG 3 | ~60 detik]
Begitu 2.143 ulasan bersih dipetakan menjadi Word Cloud langsung dari dataset kami, pola ceritanya langsung terlihat dalam sekejap.

Di panel kiri, kata-kata pujian seperti "good", "best", "fun", dan "team" hidup berdampingan ketat dengan keluhan keras seperti "toxic", "smurf", "report", "matchmaking", dan "life".

Saat kami pisahkan di sisi kanan, kontrasnya makin tajam: kelompok ulasan kasar di kanan atas didominasi keluhan sosial — "toxic", "smurf", "report", "trash", dan "behavior" — sedangkan kelompok ramah di kanan bawah menyoroti keseruan bermain bersama teman dan kedalaman strategi MOBA.

Nah, bagaimana kita memetakan fenomena campuran pujian dan keluhan ini ke dalam 4 kuadran serta mendeteksi jebakan sarkasme? Selanjutnya akan dibedah oleh rekan saya, Orang 3.`,
  `[ORANG 3 — PEMETAAN 3 SUDUT PANDANG & 4 KUADRAN | ~60 detik]
Terima kasih Orang 2. Agar tidak terjebak pada skor positif-negatif yang terlalu dangkal, kami membedah setiap ulasan lewat tiga sudut pandang sekaligus: status toksisitas, sikap terhadap pemula, dan persilangan 4 kuadran sentimen.

Perhatikan matriks 4 kuadran di sebelah kanan. Selain Positif Murni sebesar 66,73% dan Kritik Konstruktif 20,63%, kami menemukan fenomena yang kami sebut "Toxic-Positive Bias" di kuadran kanan atas.

Ada 104 ulasan — atau 6,78% dari seluruh ulasan berjempol naik — yang tetap mengklik tombol Recommended, tetapi isi teksnya terang-terangan mengeluhkan perilaku tim yang kasar, smurf, dan stres mental. Inilah bukti nyata mengapa rating toko Steam terasa menipu bagi pemain baru.`,
  `[ORANG 3 — JAM BERMAIN VS TOKSISITAS | ~60 detik]
Pertanyaan menarik berikutnya: apakah yang paling sering mengeluh itu hanya pemain baru yang kaget, atau justru pemain lama?

Grafik batang di kiri menunjukkan jawaban yang sangat tegas dan konsisten dengan temuan Lin et al. (2019). Pada pemain pemula di bawah 50 jam, tingkat keluhan toksisitas berada di 7,31%. Angka ini terus menanjak hingga mencapai 16,25% pada kelompok veteran dengan jam bermain di atas 2.000 jam — melonjak lebih dari dua kali lipat! Garis kuning di bawahnya juga menunjukkan pola "love-hate" Toxic-Positive yang ikut menanjak hingga 6,41%.

Di kanan kami tampilkan tiga kutipan asli bertautan Steam: mulai dari pemula 48 menit yang langsung dimarahi dalam 4 bahasa, pemain Indonesia 2.585 jam yang mengeluhkan smurf, hingga veteran 11.686 jam yang menulis "worst game ever, ruined my life. would queue again" — sambil tetap memberi jempol naik!`,
  `[ORANG 3 — JEBAKAN SARKASME & OPERAN KE ORANG 4 | ~60 detik]
Temuan paling menantang di dataset kami adalah gaya bahasa khas gamer Dota 2 yang penuh sarkasme dan ironi.

Lihat tiga contoh nyata di sebelah kiri — semuanya memberi jempol naik, dan semuanya lolos dari pelabelan kamus karena tidak mengandung kata makian eksplisit. Ada veteran 6.600 jam yang menulis "Terrible, worst game ever... would recommend", ada pula yang menyindir "play this game if you want to destroy your mental health".

Di sinilah batas pendekatan berbasis kamus terlihat jelas: mesin penghitung kata biasa hanya melihat kata satu per satu tanpa memahami konteks atau sindiran. Sebagaimana dicatat Weld et al. (2021), moderasi teks komunitas game memerlukan model yang paham urutan dan konteks kalimat.

Bagaimana kami mengadu tiga keluarga model AI untuk memecahkan tantangan ini? Saya serahkan kepada rekan saya, Orang 4.`,
  `[ORANG 4 — TIGA ARSITEKTUR MODEL AI | ~65 detik]
Terima kasih Orang 3. Untuk menjawab Rumusan Masalah ketiga, kami mengadu tiga keluarga model AI yang punya cara membaca teks sangat berbeda.

Pertama, Multinomial Naive Bayes — kami juluki "Si Penghitung Kata Cepat". Ia mengubah teks menjadi bobot TF-IDF 1–2 gram lalu menghitung peluang tiap kata. Ekstrem cepat di 0,001 milidetik, tapi tidak tahu urutan kata.

Kedua, Bi-LSTM dengan Attention — "Si Pembaca Urutan Dua Arah" mengacu pada Zhou et al. (2016). Model membaca kalimat dari depan dan belakang dengan panjang 120 token, lalu lapisan Attention menyorot kata yang paling menentukan makna, sambil tetap sangat hemat ukuran di 2,05 MB.

Ketiga, DistilBERT Fine-Tuned — "Si Pemaham Konteks dan Sindiran" dari Sanh et al. (2019). Berkat mekanisme Self-Attention 6 lapis dan tokenisasi WordPiece, ia menghubungkan seluruh kata sekaligus sehingga jauh lebih peka terhadap sarkasme.

Tapi bagaimana kami memastikan adu performa ketiga model ini benar-benar adil? Mari kita lihat desain pengujiannya.`,
  `[ORANG 4 — PENGUJIAN ADIL / FAIR BENCHMARK | ~55 detik]
Sebelum melihat pemenangnya, kami pastikan dulu medan tandingnya seratus persen adil dan reproduktif.

Pertama, 2.143 ulasan bersih dibagi secara stratified dengan seed 42: 1.456 untuk latih, 258 untuk validasi pemilihan bobot terbaik, dan 429 ulasan sebagai Held-out Test murni yang tidak pernah disentuh saat training.

Kedua, perhatikan masalah ketimpangan kelas di kiri bawah: kelas Civil mendominasi 87,35% sementara Toxic hanya 12,65%. Kalau dibiarkan, model malas yang selalu menebak "aman" tetap terlihat punya akurasi 87%! Karena itu kami menerapkan Balanced Class Weights [0,572 ; 3,957] — artinya jika model meloloskan satu ulasan kasar, hukumannya hampir 7 kali lebih berat — dan kami menjadikan Macro F1 sebagai hakim utama.`,
  `[ORANG 4 — HASIL ADU PERFORMA & OPERAN KE ORANG 5 | ~70 detik]
Inilah hasil pengujian murni di 429 data uji.

Di tabel kiri terlihat DistilBERT unggul telak dengan Akurasi 94,41% dan Macro F1 0,8786 — melompat lebih dari 21 poin dibanding baseline Naive Bayes di 0,6681.

Yang paling krusial untuk moderasi komunitas ada di tiga Confusion Matrix sebelah kanan, khususnya kotak kiri-bawah yaitu ulasan Toxic yang lolos tak terdeteksi (False Negative):
Naive Bayes melewatkan 41 dari 54 ulasan kasar karena terlalu sering menebak aman.
Bi-LSTM memangkasnya separuh menjadi 21 dengan ukuran super hemat 2,05 MB.
DistilBERT menekannya drastis hingga hanya 9 yang lolos, menangkap 45 dari 54 ulasan kasar dengan Macro Recall 0,8967.

Masing-masing punya keunggulan sendiri — DistilBERT di akurasi, Bi-LSTM di efisiensi memori, dan Naive Bayes di kecepatan 0,001 ms. Bagaimana seluruh model dan data ini kami kemas menjadi website SteamGuard yang bisa diuji langsung? Saya serahkan kepada rekan terakhir kami, Orang 5.`,
  `[ORANG 5 — ARSITEKTUR & FITUR WEBSITE STEAMGUARD | ~60 detik]
Terima kasih Orang 4. Seluruh hasil data mining dan ketiga model AI tidak kami biarkan berhenti di terminal Python — kami wujudkan menjadi platform web SteamGuard yang siap digunakan publik.

Di bagian atas terlihat arsitekturnya: dataset Parquet dan seluruh bobot model dimuat ke memori oleh backend FastAPI bervalidasi Pydantic v2, lalu disajikan melalui REST API ke antarmuka Next.js 16 dan Tailwind CSS v4 bergaya Editorial Telemetry.

Ada empat modul utama yang tersedia di website: Ringkasan Awam berisi Indeks Toksisitas dan Hambatan Pemula, tampilan Word Cloud, Arsip Bukti 2.143 ulasan bertautan Steam lengkap dengan tombol unduh CSV dan Parquet, serta Live Simulator 4-Engine tempat audiens bisa menguji kalimat sendiri memakai Naive Bayes, Bi-LSTM, DistilBERT, hingga Soft-Voting Ensemble.`,
  `[ORANG 5 — KESIMPULAN, KETERBATASAN & SARAN | ~65 detik]
Sebagai penutup substansi, slide ini menjawab langsung ketiga Rumusan Masalah yang dibuka Orang 1 tadi.

Pertama, terbukti ada celah lebar di balik rating 71,58% positif Steam: 94,7% ulasan pemula berisi peringatan keras, 6,78% jempol naik bersifat Toxic-Positive, dan keluhan veteran naik 2,22 kali lipat.
Kedua, pipeline bilingual Inggris–Indonesia dengan pelindung negasi 2-kata berhasil menyaring 4.002 ulasan menjadi 2.143 korpus bersih yang akurat.
Ketiga, DistilBERT menjadi juara akurasi dan Macro F1 di 0,8786 serta menekan lolosnya ulasan kasar dari 41 menjadi 9, sementara Bi-LSTM unggul di efisiensi ukuran dan Naive Bayes di kecepatan.

Secara objektif, kami mengakui keterbatasan pada sarkasme berlapis di tahap weak supervision dan bobot DistilBERT 256 MB. Karena itu, kami sudah menyiapkan skrip gold_standard.py untuk uji kesepakatan manusia Cohen's Kappa pada 250 sampel, kuantisasi ONNX, serta perluasan lintas game kompetitif.`,
  `[ORANG 5 — DAFTAR PUSTAKA & PENUTUP | ~35 detik]
Sebagai penutup, berikut lima landasan ilmiah utama yang menopang proyek SteamGuard — mulai dari studi empiris ulasan Steam oleh Lin et al. (2019), dataset toksisitas kontekstual game CONDA oleh Weld et al. (2021), tinjauan sistematis toksisitas game oleh Wijkstra et al. (2024), hingga fondasi arsitektur Bi-LSTM Attention (Zhou et al., 2016) dan DistilBERT (Sanh et al., 2019).

Demikian presentasi dari tim kami. Kami siap memasuki sesi tanya jawab sekaligus mendemokan langsung website SteamGuard. Terima kasih atas perhatian Bapak/Ibu dosen penguji dan rekan-rekan sekalian.`,
];

export default [
  Slide01Cover,
  Slide02Background,
  Slide03ProblemGoals,
  Slide04ScopeRoadmap,
  Slide05Scraping,
  Slide06Preprocessing,
  Slide07WordCloud,
  Slide08MultiAspect,
  Slide09PlaytimeTrend,
  Slide10SarcasmTrap,
  Slide11ThreeModels,
  Slide12FairBenchmark,
  Slide13BenchmarkResults,
  Slide14WebArchitecture,
  Slide15Conclusion,
  Slide16ReferencesClosing,
] satisfies Page[];
