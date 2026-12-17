# Nexcode Design System

## Visual Direction

Nexcode is a focused developer workspace supporting both Dark Mode (default) and Light Mode, built with thin structural borders, quiet typography, and a single restrained cyan accent. Its machined macOS-inspired IDE framing and permanently dark code surfaces prioritize code readability, clear execution verdicts, and distraction-free problem solving over marketing flair.

## Reference Sites

| Reference Site | What to Borrow | What to Leave Behind |
| :--- | :--- | :--- |
| **Linear** | Low-contrast surfaces separated by `1px` borders instead of heavy drop shadows, disciplined spacing, and restrained single-accent highlighting. | Complex 3D perspective product illustrations and multi-layered ambient glows. |
| **Vercel** | High-contrast display typography with tight letter spacing, strict alignment to a visible structural grid, and subtle masked dot-grid backgrounds in bookend sections. | Pure `#000000` black backgrounds and monochrome-only accents. |
| **Supabase** | Plainspoken developer copy, code-first product previews that look like real tools, and clear visual distinction between interactive workspaces and marketing chrome. | Multi-color gradient badges and large ecosystem integration walls. |

## Theme System & DaisyUI Isolation

Nexcode uses a custom theme attribute on `<html>` rather than DaisyUI's built-in theming so existing DaisyUI-styled routes remain unaffected and landing/app tokens stay deterministic:

- **Theme Attribute:** `data-nexcode-theme="dark"` (default) or `data-nexcode-theme="light"` on `document.documentElement` (`<html>`).
- **Persistence:** Stored in `localStorage` under the key `nexcode-theme`.
- **FOUC Prevention:** An inline `<script>` in `index.html` (`<head>`, before React mounts) reads `localStorage.getItem('nexcode-theme')`, defaults to `'dark'`, and sets `data-nexcode-theme` immediately to prevent a flash of the wrong theme on reload.
- **React Hook:** `src/hooks/useTheme.js` exposes `{ theme, toggleTheme }`, syncing state with `document.documentElement.setAttribute('data-nexcode-theme', theme)` and `localStorage`.
- **DaisyUI Isolation Rule:** **NEVER** set or toggle DaisyUI's `data-theme="light"` or `data-theme="dark"` on `<html>`. DaisyUI listens to `data-theme` and injects its own default background, shadow, and radius overrides.

## Color Tokens

Define all tokens inside Tailwind CSS v4 `@theme` (dark defaults) and `[data-nexcode-theme="dark"]` / `[data-nexcode-theme="light"]` in `src/index.css` so utility classes (`bg-bg`, `bg-surface`, `text-text`, `text-accent`, `text-accent-fg`, etc.) adapt automatically across themes.

| Token Name | CSS Variable | Dark Mode | Light Mode | Usage Rules |
| :--- | :--- | :--- | :--- | :--- |
| Background | `--color-bg` | `#09111b` | `#f6f8fa` | Root page canvas and sticky header backdrop. Never use pure `#000000` or harsh `#ffffff` for the page canvas. |
| Surface | `--color-surface` | `#0f1926` | `#ffffff` | Primary cards, accordion panels, table containers, and IDE toolbars. |
| Elevated Surface | `--color-surface-elevated` | `#162334` | `#eef2f6` | Hover states on cards, active segmented tabs, table headers, modals, and skeletons. |
| Border | `--color-border` | `#1e2e42` | `#d8e0ea` | Default `1px solid` hairline dividers, card edges, and input outlines. |
| Border Hover | `--color-border-hover` | `#2d435e` | `#b8c5d6` | Interactive container borders on hover or active focus. |
| Text | `--color-text` | `#f2f1ec` | `#0f172a` | Primary headings and high-emphasis body copy. |
| Muted Text | `--color-text-muted` | `#94a3b8` | `#475569` | Secondary descriptions, metadata, table headers, and inactive tabs. |
| Subtle Text | `--color-text-subtle` | `#64748b` | `#64748b` | Disabled states, decorative code line numbers, and muted status indicators. |
| Accent | `--color-accent` | `#2ac7df` | `#0b7485` | Single brand accent for primary CTAs, focus rings, active tab indicators, and key inline links. |
| Accent Hover | `--color-accent-hover` | `#47d4ea` | `#085e6c` | Primary CTA hover fill. |
| Accent Foreground | `--color-accent-fg` | `#09111b` | `#ffffff` | Text/icon color placed on `--color-accent` fills to preserve WCAG AA contrast in both themes. |
| Success | `--color-success` | `#34d399` | `#0f8a5f` | Semantic only: `Accepted` verdicts, passed test cases, and `Easy` difficulty labels. |
| Warning | `--color-warning` | `#f5b841` | `#b4690e` | Semantic only: `Time Limit Exceeded`, `Medium` difficulty labels, and "in progress" status badges. |
| Danger | `--color-danger` | `#f26d6d` | `#c83333` | Semantic only: `Wrong Answer`, `Runtime Error`, `Hard` difficulty labels, and form validation errors. |

### Accent, Selection, and Dark Code Surface Rules

- **Single Chromatic Accent:** `--color-accent` is the only non-semantic chromatic color on the page. Never apply gradients to buttons, headings, or card borders.
- **Primary Button Contrast:** Always pair `bg-accent` with `text-accent-fg` (`#09111b` in dark mode, `#ffffff` in light mode).
- **Custom Text Selection (`::selection`):** Dark mode uses `rgba(42, 199, 223, 0.25)` with `var(--color-text)`; Light mode uses `rgba(11, 116, 133, 0.18)` with `var(--color-text)`.
- **Intentional Dark Code Surfaces:** Code editors, Monaco containers, and IDE preview frames (e.g., `HeroCodePreview` and the code editor pane inside `InteractiveDemoSection`) stay permanently dark (`#0f1926` surface, `#1e2e42` border, `#0b1420` filename/status bar, and light syntax colors) via `data-nexcode-theme="dark"` even when the page is in Light Mode, paired with an elevated light-mode shadow (`0 18px 40px rgba(15, 23, 42, 0.14)` via `.nexcode-code-window`).

## Typography Scale & Numeric Polish

Load `Space Grotesk` (display), `Inter` (body), and `JetBrains Mono` (labels and code) via Google Fonts with `display=swap`.

| Role | Font Family | Desktop Size | Mobile Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Display | `Space Grotesk`, sans-serif | `56px` (`3.5rem`) | `36px` (`2.25rem`) | `600` | `1.08` | `-0.03em` | Hero H1 only. |
| Heading 1 (Section) | `Space Grotesk`, sans-serif | `36px` (`2.25rem`) | `28px` (`1.75rem`) | `600` | `1.15` | `-0.025em` | Major section H2 titles. |
| Heading 2 (Card / Step) | `Space Grotesk`, sans-serif | `20px` (`1.25rem`) | `18px` (`1.125rem`) | `600` | `1.3` | `-0.015em` | Feature cards, demo panels, and step titles. |
| Body Large | `Inter`, sans-serif | `18px` (`1.125rem`) | `16px` (`1rem`) | `400` | `1.6` | `0` | Hero subheadline and section lead paragraphs. |
| Body | `Inter`, sans-serif | `15px` (`0.9375rem`) | `15px` (`0.9375rem`) | `400` | `1.6` | `0` | Standard prose, FAQ answers, and feature copy. |
| Label | `JetBrains Mono`, monospace | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `500` | `1.4` | `0.06em` | Uppercase section eyebrows, status badges, step indices, and table headers. |
| Code | `JetBrains Mono`, monospace | `13px` (`0.8125rem`) | `12px` (`0.75rem`) | `400` | `1.65` | `0` | Interactive demo editor, test case inputs/outputs, and verdict telemetry. |

- **Tabular Numerals (`tabular-nums`):** Apply `tabular-nums` to all code line numbers, test case counters (`3 / 3`), simulated runtime/memory readouts, and numeric table columns so digits never jitter horizontally during state updates.

## Spacing Scale and Layout Widths

Use a strict `4px` base spacing grid.

| Token | Value | Usage |
| :--- | :--- | :--- |
| `space-1` | `4px` | Icon-to-text micro gaps, inline badge padding. |
| `space-2` | `8px` | Compact vertical gaps, input internal vertical rhythm. |
| `space-3` | `12px` | Button horizontal padding rhythm, tight list spacing. |
| `space-4` | `16px` | Default gap between form controls and compact cards. |
| `space-6` | `24px` | Internal card padding (`p-6`), grid gutters on desktop. |
| `space-8` | `32px` | Spacing between section header and section body. |
| `space-12` | `48px` | Subsection separation and mobile section vertical padding. |
| `space-20` | `80px` | Tablet section vertical padding. |
| `space-24` | `96px` | Desktop section vertical padding (`py-24`). |

## Surface Depth, Borders, and Textures

- **Page Container:** `1160px` max width (`720px` narrow reading column for FAQ and Final CTA), centered with `20px` side padding on mobile and `32px` on tablet/desktop.
- **Scroll-Reactive Navigation Bar:** `64px` sticky at `top: 0` on `bg-bg/95` (no heavy blur). Keep the `1px` bottom border `border-transparent` when `window.scrollY < 12` so the header melts into the hero canvas, and fade in `border-border` over `150ms` once scrolled past `12px` (or when the mobile drawer is open).
- **Architectural Section Hairlines:** Separate major landing sections with a subtle `1px` horizontal top divider (`border-t border-border/60`).
- **Bookended Dot Grid (`.bg-dot-grid`):** `24px x 24px` radial dots (`1px` radius) with a radial CSS `mask-image` fading from `100%` at center-top to `0%` at `70%` radius. Uses `rgba(148, 163, 184, 0.16)` in Dark Mode and `rgba(15, 23, 42, 0.12)` in Light Mode. Place behind `#hero` and `#final-cta` only — never tile behind middle content sections or dense app pages.
- **Dark-Mode Card Top Highlight (`.nexcode-card-highlight`):** Apply `inset 0 1px 0 rgba(255, 255, 255, 0.06)` on dark-mode cards and IDE windows (`none` in Light Mode) for crisp edge separation.
- **Static Dark-Mode IDE Backlight (`.nexcode-code-backlight`):** Place a subtle, static, `pointer-events-none` radial backlight (`rgba(42, 199, 223, 0.06)` fading to `transparent`) behind key dark-mode IDE frames (`HeroCodePreview` and `#demo`) in Dark Mode only (`display: none` in Light Mode). Never animate or intensify into a neon glow.

### Border Radius and Shadow Rules

| Element | Border Radius | Border Rule | Shadow Rule |
| :--- | :--- | :--- | :--- |
| Primary / Secondary Buttons | `6px` | `1px solid` on secondary/ghost; none on solid accent fill. | None. |
| Inputs & Selects | `6px` | `1px solid var(--color-border)`; `var(--color-accent)` on focus. | None. |
| Badges & `<kbd>` Keycaps | `4px` | `1px solid` tinted at `25%` for badges; `border-b-2` bottom lip for `<kbd>`. | None. |
| Standard Cards | `8px` | `1px solid var(--color-border)`; shifts to `var(--color-border-hover)` on interactive hover. | `.nexcode-card-highlight` in Dark Mode; none in Light Mode. |
| IDE & Code Windows (`.nexcode-code-window`) | `10px` | `1px solid #1e2e42` (dark code surface). | Dark: `0 20px 50px rgba(0, 0, 0, 0.45)`. Light: `0 18px 40px rgba(15, 23, 42, 0.14)`. |
| Modals | `10px` | `1px solid var(--color-border-hover)`. | `0 24px 60px rgba(0, 0, 0, 0.6)`. |

## Motion Rules

Motion confirms state changes and guides reading flow without drawing attention to itself.

| Motion Type | Duration | Easing | Allowed Properties |
| :--- | :--- | :--- | :--- |
| Theme, Hover & Focus Transitions | `150ms` | `ease-out` | `background-color`, `border-color`, `color`, `opacity`. |
| Tab Switch & Demo State Update | `200ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | `opacity`, `transform` (`translateY(4px)` to `0`). |
| Section Scroll Reveals | `350ms` (range `300ms-400ms`) | `cubic-bezier(0.16, 1, 0.3, 1)` | `opacity` (`0` to `1`) and `transform` (`translateY(12px)` to `0`). Trigger once via `IntersectionObserver` at `15%` visibility. |
| Accordion Expand / Collapse | `200ms` | `ease-out` | `grid-template-rows` (`0fr` to `1fr`), `opacity`. |

### Purposeful Previews vs. Forbidden Animations

- **Permitted Purposeful Previews:** Controlled, self-contained code execution previews (such as `HeroCodePreview`) are allowed when they maintain a fixed container height (`min-h-[312px]`, zero layout jump), clean up all timers on unmount, and render the complete final `Accepted` state statically under `@media (prefers-reduced-motion: reduce)`.
- **Forbidden Animations:**
  - Page scroll hijacking or parallax layers.
  - Decorative idle loops (floating badges, pulsing ambient glows, bouncing arrows, or auto-rotating carousels).
  - Layout dimension shifts on hover (button scaling, card zooming, or shifting neighbor elements).
  - Typography size/weight changes or animated background gradients.

## Component Rules

| Component | Structure & Styling Rules |
| :--- | :--- |
| **Buttons** | Height `40px` (`md`), `44px` (`lg`), or `32px` (`sm`), `6px` radius, `14px` (`12px` for `sm`) `Inter` medium (`500`). **Primary:** `bg-accent text-accent-fg hover:bg-accent-hover`. **Secondary:** `bg-surface text-text border-border hover:bg-surface-elevated hover:border-border-hover`. **Ghost:** `bg-transparent text-text-muted hover:text-text hover:bg-surface-elevated`. |
| **Theme Toggle Button** | Compact `40px x 40px` (`h-10 w-10`) `6px`-radius surface button (`border-border bg-surface text-text-muted hover:text-text hover:bg-surface-elevated`) rendering `Sun` in Dark Mode and `Moon` in Light Mode with explicit `aria-label` (`Switch to light mode` / `Switch to dark mode`) and `:focus-visible` ring. |
| **Inputs** | Height `40px`, `bg-bg` fill inside `bg-surface` containers, `1px solid var(--color-border)`, `6px` radius, `14px` `Inter` text. Placeholder `var(--color-text-subtle)`. Focus ring: `1px solid var(--color-accent)` plus `2px` outer outline. |
| **Cards** | `bg-surface`, `1px solid var(--color-border)`, `8px` radius, `24px` padding, `.nexcode-card-highlight` in Dark Mode. Optional top `JetBrains Mono` label above card title. |
| **Badges** | `4px` radius, `12px` `JetBrains Mono`, `2px 8px` padding. Uses `12%` semantic background tint (`bg-accent/12`, `bg-success/12`, `bg-warning/12`, `bg-danger/12`), `25%` border tint, and `100%` semantic foreground color. |
| **macOS Window Chrome** | `38px-40px` top bar with three `10px` traffic-light dots resting at `#475569` and transitioning (`150ms ease-out`) to `#ff5f56`, `#ffbd2e`, and `#27c93f` on `group-hover`. **Strictly restricted to code/IDE frames — NEVER place traffic-light dots on standard cards or modals.** |
| **Segmented Controls** | `6px`-radius `bg-bg` container with `1px solid var(--color-border)` and `2px` padding (`p-0.5`). Each option uses `4px` radius, `JetBrains Mono` `12px`, `aria-pressed`, and `bg-surface-elevated text-accent` when active. |
| **`<kbd>` Keycap Badges** | Desktop-only (`hidden lg:inline-flex`) `4px`-radius `JetBrains Mono` `10px` hint with `1px` border and `2px` bottom keycap lip (`border-b-2`), paired with a scoped `onKeyDown` shortcut listener. |
| **Code Line Highlights** | Highlight AI-referenced lines with `rgba(42, 199, 223, 0.12)` background tint and a `2px solid #2ac7df` left border (`border-transparent` on non-highlighted lines to prevent horizontal shift). |
| **Tabs** | Horizontal bar with `1px solid var(--color-border)` bottom border. Active tab uses `var(--color-text)` and a `2px` `var(--color-accent)` bottom indicator line. Inactive tabs use `var(--color-text-muted)`. |
| **Tables** | `bg-surface` container with `1px solid var(--color-border)` outer border and horizontal row dividers only (no vertical cell borders). Header row uses `12px` `JetBrains Mono` uppercase `var(--color-text-muted)` on `bg-surface-elevated`. |
| **Modals** | `bg-surface-elevated`, `1px solid var(--color-border-hover)`, `10px` radius, `24px` padding. Backdrop is `rgba(9, 17, 27, 0.8)` without heavy glass blur. Always include an explicit close button (`Esc` key supported) and focus trap. |
| **Skeletons** | `.nexcode-skeleton` (`var(--color-surface-elevated)`) matching final content height and border radius, with a subtle `1.5s` opacity pulse between `0.5` and `0.85` (disabled under reduced motion). |

## Accessibility Requirements

- **Color Contrast:** Maintain WCAG 2.1 AA minimum ratios everywhere (`4.5:1` for body text, `3:1` for large headings and UI borders/controls).
- **Focus States:** Never remove browser focus rings. Style `:focus-visible` globally with `outline: 2px solid var(--color-accent); outline-offset: 2px;`.
- **Reduced Motion:** Wrap scroll reveals, simulated typing/streaming animations, theme transitions, and skeleton pulses in `@media (prefers-reduced-motion: reduce)` so elements render immediately at `opacity: 1` with `transform: none` and instant state transitions.
- **Keyboard & Screen Reader Semantics:** Use one `<h1>` per page, logical heading order (`h1` to `h2` to `h3`), `<header>`, `<nav>`, `<main>`, and `<footer>` landmarks, a "Skip to main content" link, `aria-expanded` and `aria-controls` on FAQ accordions, `aria-pressed` on segmented controls, and `aria-live="polite"` on interactive demo verdict and AI hint output regions.

## Forbidden Patterns

- No purple, violet, or multi-stop neon gradients anywhere on the site.
- No glassmorphism (`backdrop-filter: blur()`) or translucent frosted cards.
- No fake company logo bars ("Trusted by engineers at..."), invented user counts, or fabricated student testimonials.
- No abstract 3D blobs, isometric illustrations, or stock photos in place of real code/UI frames.
- No DaisyUI `data-theme` attribute toggling or unstyled DaisyUI shadows/pill radii leaking into Nexcode surfaces.
- No marketing hype terms or unverified benchmark claims.

## Multi-Page App Guidance

When building or refactoring `/login`, `/signup`, `/problems`, `/problem/:problemId`, submission history, and `/admin*` pages:

1. **Reuse Tokens & `useTheme`:** Use the exact CSS variables (`bg-bg`, `bg-surface`, `bg-surface-elevated`, `border-border`, `text-text`, `text-text-muted`, `text-accent`, `text-accent-fg`) and `useTheme` hook instead of DaisyUI `bg-base-*` or `btn-primary` defaults, and never set `data-theme` on `<html>`.
2. **Keep Monaco & Code Panes Permanently Dark:** Wrap Monaco editor containers, code diff viewers, and submission code snapshots in `data-nexcode-theme="dark"` so code syntax remains crisp in both Light and Dark Mode.
3. **Use `tabular-nums` in Dense Tables:** Apply `tabular-nums` to problem IDs, acceptance rates, submission runtimes, memory usage, and timestamps across `/problems`, submission history, and admin tables.
4. **No Marketing Chrome on App Routes:** Do not add `.bg-dot-grid`, marketing hero copy, or promotional sections to authenticated workspace or auth pages; keep those routes focused on utility and speed.
5. **Preserve Navigation & Focus Discipline:** Share the `Nexcode` wordmark, `ThemeToggle` button, `:focus-visible` ring, and `1px` structural borders so transitioning from `/` to `/problems` and `/problem/:problemId` feels like one cohesive product.
