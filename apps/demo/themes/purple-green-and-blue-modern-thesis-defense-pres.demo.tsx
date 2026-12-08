import {
  type DesignSystem,
  type Page,
  useIsActivePage,
  useSlidePageNumber,
} from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';

export const design: DesignSystem = {
  palette: { bg: '#F4EDFC', text: '#424141', accent: '#7363A8' },
  fonts: {
    display: '"Plus Jakarta Sans", "Aileron", system-ui, sans-serif',
    body: '"DM Sans", system-ui, sans-serif',
  },
  typeScale: { hero: 120, body: 28 },
  radius: 28,
};

const SURFACE = '#FFFFFF';
const TINT = '#F0E6F9';
const MUTED = '#6E6A7C';
const MINT = '#85D0B6';
const PERIWINKLE = '#BBC8FF';
const ROSE = '#F0C0DA';
const BUTTER = '#FEF5A8';

const THEME_ID = 'theme-modern-thesis-defense';
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
const FONT_LINK_ID = `osd-webfont-${THEME_ID}`;
const STYLE_ID = `osd-styles-${THEME_ID}`;

const KEYFRAMES = `
@keyframes td-rise {
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes td-pop {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes td-bar {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
@media (prefers-reduced-motion: reduce) {
  .td-anim { animation: none !important; }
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
  if (style.textContent !== KEYFRAMES) style.textContent = KEYFRAMES;
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const riseStyle = (active: boolean, delayMs = 0): CSSProperties =>
  active
    ? {
        animation: `td-rise 520ms ${EASE} ${delayMs}ms both`,
      }
    : {};

const popStyle = (active: boolean, delayMs = 0): CSSProperties =>
  active
    ? {
        animation: `td-pop 460ms ${EASE} ${delayMs}ms both`,
      }
    : {};

const Title = ({
  accent,
  rest,
  size = 84,
}: {
  accent: ReactNode;
  rest?: ReactNode;
  size?: number;
}) => (
  <h1
    style={{
      fontFamily: 'var(--osd-font-display, "Plus Jakarta Sans", "Aileron", system-ui, sans-serif)',
      fontSize: size,
      fontWeight: 800,
      lineHeight: 1.04,
      letterSpacing: '-0.03em',
      margin: 0,
      color: 'var(--osd-text, #424141)',
    }}
  >
    <span style={{ color: 'var(--osd-accent, #7363A8)', display: 'block' }}>{accent}</span>
    {rest ? <span style={{ display: 'block', fontWeight: 600 }}>{rest}</span> : null}
  </h1>
);

const SectionBadge = ({ number }: { number: string }) => (
  <div
    style={{
      width: 72,
      height: 72,
      borderRadius: '50%',
      background: 'var(--osd-accent, #7363A8)',
      color: '#FEFEFE',
      border: '3px solid #FEFEFE',
      boxShadow: '0 0 0 2px #7363A8',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--osd-font-display, "Plus Jakarta Sans", system-ui, sans-serif)',
      fontSize: 26,
      fontWeight: 800,
      flexShrink: 0,
    }}
  >
    {number}
  </div>
);

const Eyebrow = ({ children, bg = TINT }: { children: ReactNode; bg?: string }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '8px 20px',
      borderRadius: 999,
      background: bg,
      border: '1.5px solid #424141',
      fontFamily: 'var(--osd-font-body, "DM Sans", system-ui, sans-serif)',
      fontSize: 20,
      fontWeight: 700,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      color: '#424141',
    }}
  >
    {children}
  </div>
);

const Footer = ({ label = 'THESIS DEFENSE · COMPUTER SCIENCE' }: { label?: string }) => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 20,
        borderTop: '1.5px solid rgba(66, 65, 65, 0.2)',
        fontFamily: 'var(--osd-font-body, "DM Sans", system-ui, sans-serif)',
        fontSize: 20,
        fontWeight: 500,
        color: MUTED,
      }}
    >
      <span>{label}</span>
      <span style={{ fontWeight: 700, color: 'var(--osd-text, #424141)' }}>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

const Frame = ({
  children,
  badge,
  hideFooter = false,
}: {
  children: ReactNode;
  badge?: string;
  hideFooter?: boolean;
}) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      background: 'var(--osd-bg, #F4EDFC)',
      padding: 44,
      boxSizing: 'border-box',
      fontFamily: 'var(--osd-font-body, "DM Sans", system-ui, sans-serif)',
      color: 'var(--osd-text, #424141)',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    {/* Soft lavender mat geometry */}
    <div
      aria-hidden
      style={{
        position: 'absolute',
        top: -90,
        right: -70,
        width: 360,
        height: 360,
        borderRadius: '50%',
        background: TINT,
        pointerEvents: 'none',
      }}
    />
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: SURFACE,
        border: '2px solid #424141',
        borderRadius: 'var(--osd-radius, 28px)',
        padding: '40px 68px 36px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      {/* Top academic chrome bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 20,
          borderBottom: '1.5px solid rgba(66, 65, 65, 0.18)',
          fontSize: 21,
          fontWeight: 600,
          letterSpacing: '0.01em',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: 'var(--osd-accent, #7363A8)',
              display: 'inline-block',
            }}
          />
          <span>Computer Science</span>
        </div>
        <span style={{ color: MUTED }}>March 2030</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span>Giggling University</span>
          {badge ? <SectionBadge number={badge} /> : null}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {children}
      </div>

      {!hideFooter ? <Footer /> : null}
    </div>
  </div>
);

const Cover: Page = () => {
  const active = useIsActivePage();
  return (
    <Frame hideFooter>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.25fr 0.75fr',
          gap: 64,
          alignItems: 'center',
          height: '100%',
          padding: '24px 0',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div className="td-anim" style={riseStyle(active, 40)}>
            <Eyebrow bg={BUTTER}>Academic Defense · 2030</Eyebrow>
          </div>
          <div className="td-anim" style={riseStyle(active, 110)}>
            <Title accent="Thesis Defense" rest="Presentation" size={120} />
          </div>
          <p
            className="td-anim"
            style={{
              ...riseStyle(active, 180),
              fontSize: 32,
              lineHeight: 1.45,
              color: MUTED,
              margin: 0,
              maxWidth: 820,
            }}
          >
            Research, innovation, and future solutions for structured digital learning adoption.
          </p>

          <div
            className="td-anim"
            style={{
              ...riseStyle(active, 250),
              display: 'flex',
              gap: 48,
              marginTop: 20,
              paddingTop: 28,
              borderTop: '1.5px solid rgba(66, 65, 65, 0.2)',
            }}
          >
            <div>
              <div style={{ fontSize: 18, color: MUTED, fontWeight: 600 }}>Prepared by</div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>Shawn Garcia</div>
            </div>
            <div>
              <div style={{ fontSize: 18, color: MUTED, fontWeight: 600 }}>Website</div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
                www.reallygreatsite.com
              </div>
            </div>
          </div>
        </div>

        {/* Playful pastel geometric composition */}
        <div
          className="td-anim"
          style={{
            ...popStyle(active, 160),
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            height: 560,
          }}
        >
          <div
            style={{
              background: 'var(--osd-accent, #7363A8)',
              borderRadius: '28px 28px 28px 120px',
              border: '2px solid #424141',
              padding: 32,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              color: '#FFFFFF',
            }}
          >
            <span style={{ fontSize: 20, opacity: 0.85, fontWeight: 600 }}>CHAPTERS</span>
            <span style={{ fontSize: 78, fontWeight: 800, lineHeight: 1 }}>08</span>
          </div>
          <div
            style={{
              background: PERIWINKLE,
              borderRadius: '120px 28px 28px 28px',
              border: '2px solid #424141',
              padding: 32,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 700 }}>Quantitative</span>
            <span style={{ fontSize: 18, color: '#424141', opacity: 0.8 }}>Survey · N = 120</span>
          </div>
          <div
            style={{
              background: ROSE,
              borderRadius: '28px 120px 28px 28px',
              border: '2px solid #424141',
              padding: 32,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 700 }}>OUTCOME</span>
            <span style={{ fontSize: 56, fontWeight: 800, lineHeight: 1 }}>+42%</span>
          </div>
          <div
            style={{
              background: MINT,
              borderRadius: '28px 28px 120px 28px',
              border: '2px solid #424141',
              padding: 32,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 700 }}>SATISFACTION</span>
            <span style={{ fontSize: 56, fontWeight: 800, lineHeight: 1 }}>88%</span>
          </div>
        </div>
      </div>
    </Frame>
  );
};

const BackgroundIssues: Page = () => {
  const active = useIsActivePage();
  const issues = [
    {
      num: '01',
      title: 'Rapid digital transformation',
      body: 'Institutions adopt tools faster than pedagogy and governance can adapt.',
      bg: MINT,
    },
    {
      num: '02',
      title: 'Changing learning behavior',
      body: 'Students expect asynchronous, mobile-first interaction loops.',
      bg: BUTTER,
    },
    {
      num: '03',
      title: 'Technology integration challenges',
      body: 'Fragmented platforms create friction and measurable learning gaps.',
      bg: PERIWINKLE,
    },
  ];

  return (
    <Frame badge="01">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '0.95fr 1.05fr',
          gap: 64,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="td-anim" style={riseStyle(active, 40)}>
            <Eyebrow bg={ROSE}>Why this study matters</Eyebrow>
          </div>
          <div className="td-anim" style={riseStyle(active, 100)}>
            <Title accent="Research" rest="Background" size={88} />
          </div>
          <p
            className="td-anim"
            style={{
              ...riseStyle(active, 160),
              fontSize: 27,
              lineHeight: 1.55,
              color: MUTED,
              margin: 0,
            }}
          >
            Digital transformation reshapes academic delivery, yet inconsistent onboarding and lack
            of a unified digital strategy leave measurable gaps between tool availability and actual
            student performance.
          </p>
          <div
            className="td-anim"
            style={{
              ...riseStyle(active, 220),
              padding: '22px 26px',
              background: TINT,
              borderRadius: 20,
              border: '1.5px solid #424141',
              fontSize: 23,
              fontWeight: 600,
            }}
          >
            Key focus: bridging institutional policy, structured training, and measurable learning
            outcomes.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.04em', color: MUTED }}>
            KEY ISSUES
          </div>
          {issues.map((item, idx) => (
            <div
              key={item.num}
              className="td-anim"
              style={{
                ...riseStyle(active, 120 + idx * 90),
                display: 'flex',
                alignItems: 'flex-start',
                gap: 24,
                padding: '26px 30px',
                borderRadius: 22,
                background: item.bg,
                border: '2px solid #424141',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: SURFACE,
                  border: '1.5px solid #424141',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {item.num}
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2 }}>{item.title}</div>
                <div style={{ fontSize: 22, lineHeight: 1.45, marginTop: 8, opacity: 0.85 }}>
                  {item.body}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
};

const MethodologyTable: Page = () => {
  const active = useIsActivePage();
  const rows = [
    { method: 'Approach', desc: 'Quantitative descriptive & inferential design', tag: MINT },
    {
      method: 'Data collection',
      desc: 'Structured Likert-scale questionnaire survey',
      tag: PERIWINKLE,
    },
    { method: 'Sample size', desc: '120 respondents across 4 undergraduate cohorts', tag: BUTTER },
    { method: 'Analysis', desc: 'Statistical regression & reliability validation', tag: ROSE },
  ];

  return (
    <Frame badge="05">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="td-anim" style={riseStyle(active, 40)}>
            <Title accent="Research" rest="Methodology" size={82} />
          </div>
          <div className="td-anim" style={riseStyle(active, 100)}>
            <Eyebrow bg={TINT}>Research Design</Eyebrow>
          </div>
        </div>

        <div
          className="td-anim"
          style={{
            ...riseStyle(active, 140),
            border: '2px solid #424141',
            borderRadius: 24,
            overflow: 'hidden',
            background: SURFACE,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '360px 1fr',
              background: TINT,
              borderBottom: '2px solid #424141',
              padding: '22px 36px',
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            <span>Method</span>
            <span>Description</span>
          </div>
          {rows.map((row, idx) => (
            <div
              key={row.method}
              className="td-anim"
              style={{
                ...riseStyle(active, 180 + idx * 70),
                display: 'grid',
                gridTemplateColumns: '360px 1fr',
                alignItems: 'center',
                padding: '26px 36px',
                borderBottom: idx < rows.length - 1 ? '1.5px solid rgba(66, 65, 65, 0.2)' : 'none',
                fontSize: 26,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 700 }}>
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 6,
                    background: row.tag,
                    border: '1.5px solid #424141',
                    display: 'inline-block',
                  }}
                />
                {row.method}
              </div>
              <div style={{ color: '#424141' }}>{row.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
};

const FindingsMetrics: Page = () => {
  const active = useIsActivePage();
  const metrics = [
    {
      label: 'Performance improvement',
      value: '35%',
      pct: 35,
      bg: MINT,
      note: 'Post-intervention assessment gain across core lab modules',
    },
    {
      label: 'Engagement increase',
      value: '42%',
      pct: 42,
      bg: PERIWINKLE,
      note: 'Weekly active participation in interactive study checkpoints',
    },
    {
      label: 'Satisfaction level',
      value: '88%',
      pct: 88,
      bg: BUTTER,
      note: 'Respondents rating structured digital workflow positive or very positive',
    },
  ];

  return (
    <Frame badge="06">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="td-anim" style={riseStyle(active, 40)}>
            <Title accent="Findings" rest="& Analysis" size={82} />
          </div>
          <div className="td-anim" style={riseStyle(active, 100)}>
            <Eyebrow bg={ROSE}>Research Results · N = 120</Eyebrow>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
          {metrics.map((m, idx) => (
            <div
              key={m.label}
              className="td-anim"
              style={{
                ...popStyle(active, 140 + idx * 90),
                background: m.bg,
                border: '2px solid #424141',
                borderRadius: 24,
                padding: '36px 32px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 380,
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.25 }}>{m.label}</div>
              <div>
                <div
                  style={{
                    fontFamily:
                      'var(--osd-font-display, "Plus Jakarta Sans", system-ui, sans-serif)',
                    fontSize: 104,
                    fontWeight: 800,
                    lineHeight: 1,
                    letterSpacing: '-0.04em',
                    color: '#424141',
                  }}
                >
                  {m.value}
                </div>
                <div
                  style={{
                    height: 14,
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.7)',
                    border: '1.5px solid #424141',
                    marginTop: 20,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="td-anim"
                    style={{
                      width: `${m.pct}%`,
                      height: '100%',
                      background: 'var(--osd-accent, #7363A8)',
                      transformOrigin: 'left center',
                      animation: active
                        ? `td-bar 720ms ${EASE} ${260 + idx * 90}ms both`
                        : undefined,
                    }}
                  />
                </div>
                <p style={{ fontSize: 21, lineHeight: 1.45, margin: '20px 0 0', opacity: 0.88 }}>
                  {m.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
};

const ConclusionSplit: Page = () => {
  const active = useIsActivePage();
  return (
    <Frame badge="08">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div className="td-anim" style={riseStyle(active, 40)}>
          <Title accent="Conclusion &" rest="Recommendation" size={78} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
          {/* Inverted dark charcoal Conclusion card */}
          <div
            className="td-anim"
            style={{
              ...riseStyle(active, 120),
              background: '#424141',
              color: '#FFFFFF',
              border: '2px solid #424141',
              borderRadius: 24,
              padding: '38px 40px',
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                alignSelf: 'flex-start',
                padding: '6px 18px',
                borderRadius: 999,
                background: MINT,
                color: '#424141',
                fontSize: 19,
                fontWeight: 800,
                textTransform: 'uppercase',
              }}
            >
              Conclusion
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: 26,
                fontSize: 27,
                lineHeight: 1.55,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <li>Digital transformation positively affects measurable student performance.</li>
              <li>Strategic adoption paired with onboarding improves outcomes by +35%.</li>
              <li>Structured implementation is essential to sustain long-term engagement.</li>
            </ul>
          </div>

          {/* Crisp white Recommendations card */}
          <div
            className="td-anim"
            style={{
              ...riseStyle(active, 200),
              background: SURFACE,
              color: '#424141',
              border: '2px solid #424141',
              borderRadius: 24,
              padding: '38px 40px',
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                alignSelf: 'flex-start',
                padding: '6px 18px',
                borderRadius: 999,
                background: BUTTER,
                border: '1.5px solid #424141',
                color: '#424141',
                fontSize: 19,
                fontWeight: 800,
                textTransform: 'uppercase',
              }}
            >
              Recommendations
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: 26,
                fontSize: 27,
                lineHeight: 1.55,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <li>Establish a clear institutional digital policy with annual checkpoints.</li>
              <li>Run continuous training programs for faculty and teaching assistants.</li>
              <li>Publish a phased technology integration roadmap across departments.</li>
            </ul>
          </div>
        </div>
      </div>
    </Frame>
  );
};

const Closing: Page = () => {
  const active = useIsActivePage();
  return (
    <Frame hideFooter>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 28,
        }}
      >
        <div className="td-anim" style={riseStyle(active, 40)}>
          <Eyebrow bg={MINT}>Q&amp;A Session</Eyebrow>
        </div>
        <div className="td-anim" style={riseStyle(active, 110)}>
          <Title accent="Thank You" rest="For your Attention" size={116} />
        </div>
        <p
          className="td-anim"
          style={{
            ...riseStyle(active, 180),
            fontSize: 30,
            color: MUTED,
            margin: 0,
            maxWidth: 780,
          }}
        >
          I appreciate your time and welcome any questions from the defense committee.
        </p>

        <div
          className="td-anim"
          style={{
            ...riseStyle(active, 250),
            display: 'flex',
            gap: 24,
            marginTop: 24,
          }}
        >
          {[
            { label: 'Prepared by', value: 'Shawn Garcia', bg: TINT },
            { label: 'Email', value: 'hello@reallygreatsite.com', bg: ROSE },
            { label: 'Website', value: 'www.reallygreatsite.com', bg: PERIWINKLE },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: '18px 28px',
                borderRadius: 18,
                background: item.bg,
                border: '1.5px solid #424141',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, opacity: 0.7 }}>{item.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
};

export default [
  Cover,
  BackgroundIssues,
  MethodologyTable,
  FindingsMetrics,
  ConclusionSplit,
  Closing,
];
