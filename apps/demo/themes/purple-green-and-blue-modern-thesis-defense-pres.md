---
name: Modern Thesis Defense
description: Soft lavender editorial canvas with crisp charcoal-framed white cards, two-tone purple display titles, and pastel mint/blue/rose/butter accents.
mode: light
---

# Modern Thesis Defense

Extracted from `Purple Green and Blue Modern Thesis Defense Presentation.pptx` (10 slides, 16:9).

## Palette

| Role        | Value     | Notes                                                  |
| ----------- | --------- | ------------------------------------------------------ |
| bg          | `#F4EDFC` | outer soft lavender page canvas                        |
| surface     | `#FFFFFF` | primary inner slide card                               |
| surfaceTint | `#F0E6F9` | secondary lavender panels, table headers, soft blocks  |
| text        | `#424141` | primary charcoal ink & 2px crisp structural borders    |
| accent      | `#7363A8` | primary violet-purple (headline line 1, section badge) |
| muted       | `#6E6A7C` | secondary captions, metadata chrome, footnotes         |
| mint        | `#85D0B6` | pastel mint green callout / metric accent              |
| periwinkle  | `#BBC8FF` | pastel blue callout / pill accent                      |
| rose        | `#F0C0DA` | pastel rose pink highlight / tag accent                |
| butter      | `#FEF5A8` | pastel yellow highlight / callout accent               |

## Typography

- Display font: `"Plus Jakarta Sans", "Aileron", system-ui, sans-serif` — weight 700–800 for headlines (Plus Jakarta Sans is the closest Google Fonts neo-grotesque match for Canva's Aileron).
- Body font: `"DM Sans", system-ui, sans-serif` — weight 400–700 (exact match to source template).
- Webfont import: `https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap`
- Type-scale overrides:
  - Hero title: 120 px (two-tone split: line 1 `#7363A8` bold, line 2 `#424141` medium/bold)
  - Section title: 76 px (two-tone split)
  - Body text: 28 px (`line-height: 1.5`)
  - Metadata / caption: 20 px

## Layout

- Canvas: 1920 × 1080 with `#F4EDFC` outer margin (`48px` padding).
- Inner card: `#FFFFFF` container with `2px solid #424141`, `border-radius: 28px`, internal padding `56px 72px`.
- Top metadata bar: 3-column academic header (`Department` · `Date` · `Institution`) separated by a subtle `#424141` hairline.
- Alignment: left-aligned editorial grid; 2-column asymmetric splits (`1.05fr 1fr`) for narrative + cards, 3-column grid for KPI findings, and inverted dark (`#424141`) vs light (`#FFFFFF`) split for Conclusion & Recommendations.
- Extracted media assets (39 files) live in `assets/pptx-import/purple-green-and-blue-modern-thesis-defense-pres/` for optional illustrative use in real decks; the theme itself is pure CSS/SVG geometry so it remains self-contained and resolution-independent.

## Fixed components

These are paste-ready. Copy them verbatim into a slide that uses this theme.

### Title

```tsx
const Title = ({
  accent,
  rest,
  size = 84,
}: {
  accent: React.ReactNode;
  rest?: React.ReactNode;
  size?: number;
}) => (
  <h1
    style={{
      fontFamily: '"Plus Jakarta Sans", "Aileron", system-ui, sans-serif',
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
```

### SectionBadge

```tsx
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
      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      fontSize: 26,
      fontWeight: 800,
      flexShrink: 0,
    }}
  >
    {number}
  </div>
);
```

### Eyebrow

```tsx
const Eyebrow = ({
  children,
  bg = '#F0E6F9',
}: {
  children: React.ReactNode;
  bg?: string;
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '8px 20px',
      borderRadius: 999,
      background: bg,
      border: '1.5px solid #424141',
      fontFamily: '"DM Sans", system-ui, sans-serif',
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
```

### Footer

Pull the page number from `useSlidePageNumber()` — never hardcode `pageNum` / `total` props.

```tsx
import { useSlidePageNumber } from '@open-slide/core';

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
        fontFamily: '"DM Sans", system-ui, sans-serif',
        fontSize: 20,
        fontWeight: 500,
        color: '#6E6A7C',
      }}
    >
      <span>{label}</span>
      <span style={{ fontWeight: 700, color: '#424141' }}>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};
```

## Motion

- Philosophy: subtle — crisp academic deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`) with short staggered rises (`60ms`–`90ms` steps) and animated metric bars; never bouncy or distracting during a defense Q&A.
- Reusable keyframes:

```css
@keyframes td-rise {
  from {
    opacity: 0;
    transform: translateY(22px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes td-pop {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes td-bar {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Aesthetic

A bright, neo-editorial academic aesthetic built for modern thesis defenses and research briefings. Every slide sits inside a crisp `#424141`-bordered white sheet floating over a soft `#F4EDFC` lavender mat, anchored by two-tone `#7363A8` + `#424141` display headlines and structured pastel accents (`#85D0B6` mint, `#BBC8FF` periwinkle, `#F0C0DA` rose, `#FEF5A8` butter). Avoid drop-shadow muddiness, neon dark-mode gradients, or unframed floating text — keep all cards crisp, flat, and cleanly bordered.

## Example usage

```tsx
const Cover: Page = () => (
  <div
    style={{
      width: '100%',
      height: '100%',
      background: '#F4EDFC',
      padding: 48,
      boxSizing: 'border-box',
      fontFamily: '"DM Sans", system-ui, sans-serif',
      color: '#424141',
    }}
  >
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#FFFFFF',
        border: '2px solid #424141',
        borderRadius: 28,
        padding: '48px 72px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 600 }}>
        <span>Computer Science</span>
        <span>March 2030</span>
        <span>Giggling University</span>
      </div>
      <div>
        <Eyebrow bg="#FEF5A8">Thesis Defense</Eyebrow>
        <div style={{ marginTop: 28 }}>
          <Title accent="Thesis Defense" rest="Presentation" size={124} />
        </div>
        <p style={{ fontSize: 32, color: '#6E6A7C', maxWidth: 960, marginTop: 24 }}>
          Research, innovation, and future solutions
        </p>
      </div>
      <Footer />
    </div>
  </div>
);
```
