# Estplast — Design Rules

Source of truth for visual decisions on this site. Distilled from
`src/styles.css` and the patterns used in `src/components/SiteLayout.tsx` and
the route files under `src/routes/`. **Tokens always win over ad‑hoc values.**
If a new design need can't be expressed with the tokens and utilities below,
extend `src/styles.css` first, then use it — never inline raw colors, fonts, or
keyframes in components.

---

## 1. Brand voice (visual)

Editorial / industrial / Swiss‑poster feel:

- Dark forest green accent on warm off‑white paper.
- Oversized display type, uppercase, ultra‑tight tracking.
- Hard **2px borders** as the primary separator language (not shadows).
- Dashed diagonal textures for hero/feature backgrounds.
- A marquee accent band reinforcing the industrial tone.

Not allowed: SaaS‑style soft rounding, soft drop shadows on cards, glassy
gradients, neon. Shadows are reserved for floating UI (menus / popovers).

---

## 2. Color tokens

Defined in `src/styles.css` under `:root` and `.dark`, mapped to Tailwind via
`@theme inline`. **Components must only use the semantic Tailwind classes
below — never hex/oklch values, never `dark:` color variants.**

### Light theme (`:root`)

| Token                      | Value                       | Use                                |
| -------------------------- | --------------------------- | ---------------------------------- |
| `--paper` / `--background` | `oklch(0.97 0.005 85)`      | Page background (warm off‑white)   |
| `--ink` / `--foreground`   | `oklch(0.16 0.01 150)`      | Body text                          |
| `--card`                   | `oklch(0.99 0.003 85)`      | Card surface                       |
| `--muted`                  | `oklch(0.93 0.012 150)`     | Soft surface, photo placeholders   |
| `--muted-foreground`       | `oklch(0.38 0.015 150)`     | Secondary text                     |
| `--border`                 | `oklch(0.85 0.015 150)`     | Default border                     |
| `--brand` / `--accent`     | `oklch(0.36 0.09 150)`      | Forest green — buttons, links, bars |
| `--brand-soft`             | `oklch(0.88 0.05 150)`      | Pale green tint surface            |

### Dark theme (`.dark`)

Dark forest background, brighter accent for contrast:

| Token              | Value                  |
| ------------------ | ---------------------- |
| `--background`     | `oklch(0.22 0.05 150)` |
| `--foreground`     | `oklch(0.98 0.005 85)` |
| `--card`           | `oklch(0.27 0.05 150)` |
| `--muted`          | `oklch(0.3 0.04 150)`  |
| `--border`         | `oklch(1 0 0 / 18%)`   |
| `--brand`          | `oklch(0.7 0.13 150)`  |
| `--accent`         | `oklch(0.78 0.14 150)` |

### Tailwind classes to use

`bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`,
`bg-muted`, `text-muted-foreground`, `border-border`, `bg-accent`,
`text-accent-foreground`, `bg-brand`, `bg-brand-soft`, `bg-primary` (alias of
accent), `text-primary-foreground`.

**Rule:** any new color → add the variable to `:root` *and* `.dark`, map it
under `@theme inline` as `--color-x: var(--x)`, then use `bg-x` / `text-x`.

---

## 3. Typography

### Families (declared in `@theme inline`)

- `--font-display` → **Archivo Black** — all `h1–h4`, hero numerals, logo.
- `--font-sans` → **Inter** — body text, UI, buttons.
- `--font-serif` → **Instrument Serif** — reserved for future editorial
  pull‑quotes. Currently unused; keep available, don't repurpose.

Body uses ligatures `ss01, cv11` and weight 450; `strong` / `b` is 700.

### Base size

```css
html { font-size: 17px; }
@media (min-width: 768px) { html { font-size: 18px; } }
```

### Headings (auto via base layer)

```
font-family: var(--font-display);
font-weight: 900;
letter-spacing: -0.025em;
line-height: 0.98;
```

Uppercase is **not** applied in CSS — add the `uppercase` class per use site
so that body H‑tags inside articles can opt out.

### Scale in use

| Element             | Classes                                              |
| ------------------- | ---------------------------------------------------- |
| Hero title          | `font-display text-6xl md:text-8xl uppercase`        |
| Section title (XL)  | `font-display text-5xl md:text-6xl uppercase`        |
| Section title (M)   | `font-display text-4xl md:text-6xl uppercase`        |
| Card title          | `font-display text-2xl md:text-3xl uppercase`        |
| Body lede           | `text-lg md:text-xl text-foreground/85`              |
| Body                | `text-base text-foreground/80` or `text-muted-foreground` |
| Eyebrow / kicker    | `text-xs font-bold uppercase tracking-[0.2em] text-accent` |

Eyebrow pattern often pairs with a 32px accent bar:
```tsx
<span className="h-1.5 w-8 bg-accent" />
```

---

## 4. Layout & spacing

- **Container:** always `container-editorial` (defined as `max-w-80rem`,
  `px-6`, centered). Do **not** reintroduce Tailwind's `container`.
- **Section vertical rhythm:**
  - Standard: `py-16 md:py-20`
  - Hero / feature: `py-20 md:py-28`
- **Section breaks:** `border-b border-border` (soft) or
  `border-b-2 border-border` (hard). Hard 2px is the default between major
  sections.
- **Grids:**
  - Hero: 12‑col on `md+` with 7/5 or 5/7 splits.
  - Card decks: `grid-cols-2 md:grid-cols-3` or `md:grid-cols-4`,
    `gap-6`–`gap-8`.
- **Radius:** `--radius: 0.25rem`. Use `rounded-sm` for buttons and cards.
  `rounded-full` only for pill eyebrows / status dots. Never `rounded-2xl`
  or larger.

---

## 5. Borders & surfaces

- Default divider: `border-border` (1px).
- Strong block edge: `border-2 border-border`.
- Card: `rounded-sm border-2 border-border bg-card`.
- Backgrounds:
  - Page: `bg-background`.
  - Alt / muted band: `bg-muted/40`.
  - Accent band (marquee, top contacts): `bg-accent text-accent-foreground`.
- Textures: utilities `dashed-bg` and `dashed-bg-strong` produce a diagonal
  dashed wash from `--brand`. Apply as an absolutely positioned overlay:
  ```tsx
  <section className="relative">
    <div className="absolute inset-0 dashed-bg opacity-50" />
    <div className="container-editorial relative ...">...</div>
  </section>
  ```
  Never use the dashed utility as the only background of a content block.

---

## 6. Components & patterns

### Primary button
```
inline-flex items-center rounded-sm bg-accent
px-7 py-4 text-base font-bold uppercase tracking-wide
text-accent-foreground transition-opacity hover:opacity-90
```
Small variant: `px-5 py-3 text-sm`.

### Secondary button
```
inline-flex items-center rounded-sm border-2 border-foreground
px-7 py-4 text-base font-bold uppercase tracking-wide
hover:bg-foreground hover:text-background
```

### Inline link CTA
```
text-accent underline decoration-2 underline-offset-4
font-bold uppercase tracking-wide
```
Conventionally ends with ` →`.

### Card
```
group relative flex flex-col overflow-hidden
rounded-sm border-2 border-border bg-card
transition-transform hover:-translate-y-1 hover:border-accent
```

### Eyebrow pill
```
inline-flex items-center gap-2 rounded-full
border border-accent/30 bg-accent/10
px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent
```
With a leading `<span className="h-2 w-2 rounded-full bg-accent" />`.

### Marquee band
Wrap content in `bg-accent text-accent-foreground`, inner track uses the
`marquee-track` utility (28s linear infinite). Triplicate the content to
avoid visible loop seams.

### Header
Sticky, `bg-background/90 backdrop-blur`, `border-b border-border`, container
min‑height `4.5rem`. Logo uses `font-display text-xl tracking-tight` with the
period in `text-accent`.

### Footer
`mt-24 border-t-2 border-border bg-muted/40`, 4‑column grid on `md+`,
`py-14`. Section labels use the eyebrow pattern in `text-foreground/70`.

---

## 7. Animations

Defined in `src/styles.css`:

- `fade-up` + `.fade-up-delay-1/2/3` — entrance for hero stacks. Duration
  0.8s, `ease-out`, `both`.
- `marquee` — used by `.marquee-track`, 28s linear infinite.

Rules:

- Don't introduce ad‑hoc `@keyframes` in components — extend `styles.css`.
- Respect `prefers-reduced-motion`; gate any new looping or large‑distance
  motion behind the media query.
- Hover micro‑motion is allowed inline (`transition-transform`,
  `hover:-translate-y-1`, `group-hover:scale-105`).

---

## 8. Dark mode

- Class‑based: the `dark` class is toggled on `<html>` by `useTheme`
  (`src/lib/theme.tsx`).
- Every new semantic color **must** declare both a `:root` and a `.dark`
  value. The tokens flip — components stay the same.
- Don't add `dark:` Tailwind variants for colors that already have tokens.
  Use `dark:` only for one‑off structural tweaks (e.g. opacity, blend mode).

---

## 9. Iconography & imagery

- **Icons:** `lucide-react` only (via shadcn components). Match icon size to
  surrounding line height — typically 16 / 20 / 24px.
- **Photography:**
  - Product cards: `aspect-[4/3] overflow-hidden bg-muted`, image
    `object-cover loading="lazy"`.
  - Hover zoom: `transition-transform duration-500 group-hover:scale-105`.
  - Always provide meaningful `alt` text (decorative imagery → `alt=""`).

---

## 10. Accessibility

- Keep visible focus outlines on every interactive element. Don't strip
  `outline` without providing a replacement focus ring.
- Verify token combinations meet WCAG AA in both themes — accent text on
  background ≥ 4.5:1 for body text, ≥ 3:1 for large headings.
- Icon‑only buttons require `aria-label` and ideally `title` (see
  `ThemeToggle` and `HamburgerMenu`).
- Toggle states announce via `aria-pressed` / `aria-expanded`.

---

## 11. Do / Don't

**Do**
- Use semantic Tailwind tokens (`bg-background`, `text-accent`, …).
- Use `container-editorial` for every page section.
- Use `font-display` + `uppercase` for headings.
- Use 2px borders to separate major sections and frame cards.
- Add new colors / fonts / keyframes to `src/styles.css` first.

**Don't**
- Hardcode hex or `oklch(...)` in components.
- Recreate a `tailwind.config.js` (this project is Tailwind v4, CSS‑first).
- Use `rounded-2xl` / `rounded-3xl` or pillowy shadows on content cards.
- Use CSS `@import` for Google Fonts (load via `<link>` in `__root.tsx`).
- Use linear/radial gradients as section backgrounds — use the dashed
  utilities instead.
- Duplicate dark‑mode color logic with `dark:` variants when a token exists.
