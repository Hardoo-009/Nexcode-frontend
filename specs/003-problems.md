# Problems Page Refactor Specification (`/problems`)

## 1. Overview and Goal

Refactor the existing authenticated `/problems` page so it feels like the same product as the Nexcode landing, login, and signup pages while fixing severe dark-on-dark contrast regressions, legacy `LeetCode` branding, and low visual density.

This is an **in-place refactor of a working, backend-connected page**, not a rebuild from scratch. All problems displayed on this page come dynamically from the live Node.js + Express 5 + MongoDB backend (created via the Admin Dashboard or Postman). Every existing backend endpoint, response field, solved-problem matching rule, filter behavior, admin role check, auth guard, logout flow, and route to the individual problem page must remain intact.

---

## 2. Audit of Current Problems Page (Screenshot + Confirmed System Context)

### Visual Audit (From Current Screenshot)

- **Legacy brand name:** The top-left navbar displays `LeetCode` instead of `Nexcode`.
- **Minimal navigation bar:** The top bar currently renders only `LeetCode` on the left and the logged-in user's name (`Souhardya`) on the right. There is no `Problems` navigation item and no Light/Dark theme toggle.
- **Severe contrast failure from DaisyUI clash:** Legacy DaisyUI classes (`bg-base-*`, `select-bordered`, `card`, `badge-*`) conflict with the updated `DESIGN.md` CSS tokens, making dropdown text (`All Problems`, `All Difficulties`, `All Tags`) and problem titles (`Two Sum`, `Two Sum(returning the index of the elements)`, `Add Two Numbers`, `Find the Larger Number`) nearly unreadable against the dark background.
- **Unlabeled, unstyled filters:** Three raw `<select>` controls sit at the top with no visible labels, no clear active-filter highlight, no title search, and no one-click reset action.
- **Low-density stacked cards on desktop:** Problems render as oversized full-width vertical cards instead of a compact developer table. Difficulty (`easy`) and tag (`array`) badges use loud solid DaisyUI pills, and the `Solved` pill has poor green-on-green contrast.

### Confirmed Working System Behavior (Must Be Preserved)

- **Live backend data:** All problems are fetched dynamically from the live backend via the shared Axios client (nothing is hardcoded or mocked).
- **No backend pagination:** Pagination is not implemented in the backend yet. Render all fetched problems client-side without inventing pagination controls.
- **Solved status tracking:** Fetches the authenticated user's solved problems from the backend and matches solved status against the fetched problem list.
- **Existing filters:** Filters problems client-side by status, difficulty, and tag.
- **Role-gated Admin access inside the user menu:** Clicking the user's name in the top-right opens a dropdown menu containing an **Admin** link (navigating to the admin dashboard) and **Log out**. The **Admin** button is strictly visible only when an admin user is logged in and hidden for normal users.
- **Extensible user menu architecture:** The top-right user dropdown will hold additional navigation links in the future (for example, profile or submissions later). Structure the dropdown menu cleanly so future items can be added easily, while rendering only working actions today (`Admin` for admins, `Log out` for everyone).
- **Problem navigation:** Clicking any problem navigates to the individual problem page (Monaco editor workspace, to be redesigned in a separate future task).

### Exact Code Details to Verify in Step 1 Audit

Before modifying any file, inspect the repository and record these exact existing values so nothing is guessed or broken:

1. **Exact file paths:** Component path for `/problems`, any shared navbar file, Axios client path, and Redux auth slice/store path.
2. **Exact API endpoints and response fields:** Exact URLs and HTTP methods for fetching all problems and solved problems, plus exact field names on each problem object (assumed `_id`, `title`, `difficulty`, `tags`).
3. **Exact admin role check and admin route:** Confirm the exact condition used to detect an admin (for example, `user?.role === 'admin'`) and the exact admin route path (for example, `/admin`).
4. **`tags` data type:** Verify whether `problem.tags` is a single string (`"array"`), comma-separated string, or string array (`["array"]`), and support the exact existing type cleanly.
5. **Status filter options:** Verify the exact existing options in the first dropdown (`All Problems`, `Solved`, and whether `Unsolved` exists) and preserve them.
6. **Individual problem route:** Confirm the exact route pattern (for example, `/problem/:problemId` vs `/problems/:id`) and keep it unchanged.
7. **Existing loading/error state:** Check how the existing Axios fetch handles loading and errors so the new skeleton and error panel plug cleanly into the existing fetch function.

---

## 3. Visual Rules From `DESIGN.md`

Use `DESIGN.md` as the single source of truth:

- **Theme System:** Support both Dark Mode (default, `data-nexcode-theme="dark"`) and Light Mode (`data-nexcode-theme="light"`) using the existing CSS variables in `src/index.css` and `src/hooks/useTheme.js`. NEVER toggle DaisyUI's `data-theme`. Remove legacy DaisyUI classes (`bg-base-100`, `bg-base-200`, `card`, `select-bordered`, `badge-success`, `badge-info`, `dropdown-content` DaisyUI overrides if they break tokens) from `/problems`.
- **Colors:**
  - Dark Mode: `#09111b` canvas, `#0f1926` table/card surfaces, `#162334` hover/header surfaces, `#1e2e42` `1px` borders, `#f2f1ec` primary text, `#94a3b8` muted text, `#2ac7df` single accent (`#09111b` text on solid accent fills).
  - Light Mode: `#f6f8fa` canvas, `#ffffff` table/card/input surfaces, `#eef2f6` hover/header surfaces, `#d8e0ea` `1px` borders, `#0f172a` primary text, `#475569` muted text, `#0b7485` single accent (`#ffffff` text on solid accent fills).
  - Semantic tokens strictly for status and difficulty: `--color-success` (`easy`, `Solved`), `--color-warning` (`medium`), `--color-danger` (`hard`, error banner).
- **Typography:** `Space Grotesk` for the wordmark and page `H1`; `Inter` for labels, controls, problem titles, menu items, and body copy; `JetBrains Mono` (`tabular-nums`) for table column headers, solved/total counts, difficulty badges, and tag chips.
- **Surfaces and Depth:** `1px solid var(--color-border)` hairlines, `6px` radius on inputs/selects/buttons/menu items, `8px` radius on the table container, dropdown panel, and mobile cards, `4px` radius on badges and tag chips, and a subtle `1px` top inner highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.06)`) on dark-mode bordered containers.
- **Motion:** `150ms ease-out` for hover, focus, and dropdown transitions. Disable skeleton pulse and transitions under `prefers-reduced-motion: reduce`.
- **Forbidden on `/problems`:** No dot-grid background, no marketing hero, no macOS window traffic-light dots (reserved strictly for code/IDE frames), no gradients, no glassmorphism, no generic KPI dashboard cards, and no invented metrics (no acceptance rates, company tags, streaks, or contests).

---

## 4. Layout Specification (Desktop, Tablet, Mobile)

### 1. Shared Authenticated Page Shell (`AppNavbar`)

Built once under `src/components/app/AppNavbar.jsx` so both `/problems` and the upcoming individual problem page share the exact same shell (accepts an optional `fullWidth` boolean prop so the problem editor can span full width later while `/problems` stays inside `max-w-[1160px]`).

- **Height & Surface:** `64px` sticky at `top: 0`, `var(--color-bg)` background (`95%` opacity), `1px solid var(--color-border)` bottom border.
- **Left Group:**
  - `Nexcode` wordmark (`Space Grotesk` `600`, `18px`, cyan square mark matching landing and auth pages) linking to `/problems`.
  - `Problems` navigation link (`Inter` `14px` `500`) with an active accent indicator when on `/problems`.
- **Right Group:**
  - Light/Dark theme toggle button (`Sun` / `Moon` from `lucide-react`, wired to `useTheme`, clear `aria-label`).
  - **Extensible User Menu Dropdown:**
    - Trigger `<button type="button">` showing the logged-in user's name (`user.firstName`, e.g., `Souhardya`) plus a compact `ChevronDown` icon (`14px`) that rotates `180deg` when open.
    - Clicking or pressing `Enter`/`Space` opens a crisp bordered panel (`min-w-[200px]`, `var(--color-surface-elevated)` in dark mode / `#ffffff` in light mode, `1px solid var(--color-border)`, `8px` radius, subtle elevation shadow) with `Escape` and click-outside dismissal.
    - **Menu Structure (designed cleanly so future links drop right in):**
      1. Quiet account header block showing the user's name (and a subtle monospace `Admin` tag only if the user is an admin).
      2. Navigation section (`role="menu"`):
         - **Admin Dashboard** (`Shield` or `LayoutDashboard` `15px` icon + `Admin`, linking to the exact existing admin route) rendered **ONLY when the logged-in user passes the existing admin check**. Hidden completely for normal users.
         - _(Future user routes will append directly into this navigation group later; do not render any disabled or placeholder links now.)_
      3. `1px solid var(--color-border)` horizontal divider.
      4. **Log out** (`LogOut` `15px` icon + `Log out`, styled cleanly with subtle danger hover tone) wired to the exact existing Redux logout dispatch.

### 2. Compact Page Header

- Placed directly below `AppNavbar` inside the `1160px` container (`pt-8 pb-6`). No marketing hero or decorative banners.
- **Left:** `H1` `Problems` (`Space Grotesk` `28px` mobile / `32px` desktop, `600`) + one concise supporting sentence (`Inter` `15px`, muted).
- **Right:** Compact `JetBrains Mono` (`tabular-nums`) count pill derived purely from fetched backend data:
  - Default: `{solvedCount} / {totalCount} solved`
  - When filters narrow the list: `Showing {filteredCount} of {totalCount}` alongside the solved count.

### 3. Filter Bar

- Clean toolbar directly above the problem list (`pb-5`), replacing raw DaisyUI selects with high-contrast `DESIGN.md` inputs and selects.
- **Controls:**
  1. **Search by title (optional client-side filter over already-fetched problems; zero new API calls):** Text input with `Search` icon and clear `X` button when non-empty.
  2. **Status select:** Visible `<label htmlFor="filter-status">Status</label>`, preserving existing filter options (for example, `All problems`, `Solved`, plus `Unsolved` if already supported or cleanly derived from existing solved state).
  3. **Difficulty select:** Visible `<label htmlFor="filter-difficulty">Difficulty</label>`, preserving exact existing values (`All difficulties`, `easy`, `medium`, `hard`).
  4. **Tag select:** Visible `<label htmlFor="filter-tag">Tag</label>`, preserving exact existing tag options (`All tags` + existing tags).
  5. **Reset filters button:** Compact secondary/ghost button (`Reset filters`) shown whenever any filter differs from its default or search has text. Any active filter control displays a subtle accent border highlight so applied filters are immediately obvious.
- **Responsive Filter Layout:**
  - **Desktop (`1280px`):** Single aligned row (`flex items-end gap-3`), Search flexes up to `320px`, selects sit neatly beside it (`min-w-[152px]`), `Reset filters` sits at the end.
  - **Tablet (`768px`):** Clean 2-row layout (Search on top or left, 3 selects evenly aligned in a grid).
  - **Mobile (`375px`):** Full-width Search on top, clean 2-column or stacked selects below with comfortable `42px-44px` height, full-width `Reset filters` when active. Zero horizontal scroll.

### 4. Problem List (Responsive Presentation)

#### Desktop (`>= 1024px`, Verified at `1280px`): 4-Column Semantic Table

- Wrapped in a bordered container (`var(--color-surface)`, `1px solid var(--color-border)`, `8px` radius, `overflow-hidden`).
- Semantic `<table>`:
  - `<thead>`: `var(--color-surface-elevated)`, `12px` `JetBrains Mono` uppercase `var(--color-text-muted)`, `40px` height.
  - `<tbody>`: `52px` minimum row height, `1px solid var(--color-border)` horizontal dividers only (no vertical grid lines), `150ms` row hover to `var(--color-surface-elevated)`.
- **Columns:**
  1. **Status (`w-20`):** Solved displays `CheckCircle2` (`16px`, `--color-success`) with `sr-only` text `Solved`; unsolved displays a quiet muted `Circle` (`15px`, muted border color) with `sr-only` text `Not solved`.
  2. **Title (flexible):** Main clickable `<Link>` to the exact existing individual problem page route (`Inter` `15px` `500`, `var(--color-text)`, shifts to `var(--color-accent)` on hover, clear `:focus-visible` ring). Wraps cleanly on long titles without overflowing.
  3. **Difficulty (`w-36`):** Lowercase `DifficultyBadge` (`easy`, `medium`, `hard`) with `12%` semantic background tint, `25%` border tint, semantic text, and a compact non-color-only visual level marker (for example, 1/2/3 micro bars) next to the text.
  4. **Tags (`w-56`):** Compact neutral monospace chips (`4px` radius, `var(--color-surface-elevated)` fill, `1px solid var(--color-border)`, `12px` `JetBrains Mono`, `var(--color-text-muted)`). Safely renders whether `problem.tags` is a single string or an array.

#### Tablet (`768px - 1023px`, Verified at `768px`): 3-Column Reduced Table

- Semantic `<table>` reduced to **3 columns** to avoid horizontal scrolling:
  1. **Status (`w-16`)**
  2. **Problem (flexible):** Clickable title `<Link>` on line 1, compact tag chip(s) directly below on line 2 (`mt-1.5`).
  3. **Difficulty (`w-32`):** Lowercase `DifficultyBadge`.

#### Mobile (`< 768px`, Verified at `375px`): Stacked Cards

- Hide the `<table>` (`hidden md:block`) and render a semantic `<ul>` of stacked cards (`md:hidden flex flex-col gap-3`).
- Each card (`var(--color-surface)`, `1px solid var(--color-border)`, `8px` radius, `p-4`):
  - **Top row:** Clickable title `<Link>` (`Inter` `15px` `500`) on the left + compact solved indicator (`Solved` badge or icon + label) on the right (`shrink-0`).
  - **Bottom row (`mt-3 flex flex-wrap items-center gap-2`):** Lowercase `DifficultyBadge` + compact tag chip(s).
- Zero horizontal scroll at `375px`.

---

## 5. Exact Copy

### Navigation Shell (`AppNavbar`)

> Brand wordmark: Nexcode
> Primary nav link: Problems
> User menu admin link (admin users only): Admin
> User menu logout button: Log out
> Theme toggle aria-labels: Switch to light mode | Switch to dark mode

### Page Header

> Heading (H1): Problems
> Supporting line: Filter by difficulty or topic, open a problem, and run your solution on Judge0 CE.
> Solved count summary: {solvedCount} / {totalCount} solved
> Filtered count summary: Showing {filteredCount} of {totalCount}

### Filter Bar

> Search label: Search
> Search placeholder: Search problems by title...
> Status label: Status
> Status default option: All problems
> Difficulty label: Difficulty
> Difficulty default option: All difficulties
> Tag label: Tag
> Tag default option: All tags
> Reset CTA: Reset filters

### Table Headers

> Desktop: Status | Title | Difficulty | Tags
> Tablet: Status | Problem | Difficulty

### Status & Difficulty Labels

> Solved label: Solved
> Unsolved accessible label: Not solved
> Difficulty badges (exact lowercase): easy | medium | hard

### Empty and Error States

> Filtered empty heading: No problems match these filters.
> Filtered empty body: Try broadening your difficulty, tag, or search selection.
> Filtered empty CTA: Reset filters
> Zero-data empty heading: No problems available yet.
> Zero-data empty body: Problems created in the admin suite will appear here.
> Error heading: Unable to load problems.
> Error body (fallback): Check your connection and try again.
> Error CTA: Try again

---

## 6. Component Structure and Reuse

### Reuse Existing Code & Tokens

- `src/index.css` (`data-nexcode-theme` Dark and Light tokens, `:focus-visible`, `tabular-nums`, `prefers-reduced-motion`).
- `src/hooks/useTheme.js` (persisted `nexcode-theme` Dark/Light toggle).
- Existing shared primitives from `src/components/landing/` (`Container`, `Button`, `Badge`) where their props fit cleanly without creating a parallel design system.
- Existing shared Axios client, Redux auth slice (`user`, `logout` thunk), and route guards.

### New / Refactored Components

| Component Path                                   | Responsibility                                                                                                                                                                                                 |
| :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/app/AppNavbar.jsx`               | Shared authenticated top bar (`Nexcode`, active `Problems` link, `useTheme` toggle, extensible user menu with role-gated `Admin` link and `Log out`). Reusable by `/problems` and the individual problem page. |
| `src/components/problems/DifficultyBadge.jsx`    | Lowercase `easy`, `medium`, `hard` pill with semantic color tokens and a non-color-only visual level indicator.                                                                                                |
| `src/components/problems/ProblemFilters.jsx`     | Labeled Search, Status, Difficulty, and Tag controls with active states and `Reset filters`.                                                                                                                   |
| `src/components/problems/ProblemTable.jsx`       | Desktop 4-column and Tablet 3-column semantic table.                                                                                                                                                           |
| `src/components/problems/ProblemCardList.jsx`    | Mobile `< 768px` stacked problem cards.                                                                                                                                                                        |
| `src/components/problems/ProblemsSkeleton.jsx`   | Layout-matched loading skeletons for table rows and mobile cards.                                                                                                                                              |
| `src/components/problems/ProblemsStatePanel.jsx` | Inline bordered empty states (`Reset filters`) and error state (`role="alert"`, `Try again`).                                                                                                                  |
| Existing Problems Page (refactored in place)     | Retains live backend Axios fetches, solved-problem matching, filter state, and problem navigation; composes the components above inside `AppNavbar`.                                                           |

---

## 7. Data, API Calls, States, and Edge Cases

### Unchanged Backend Contract

- Preserve exact existing Axios endpoints, HTTP methods, `withCredentials` cookie behavior, and response field names for all problems and solved problems.
- Keep all problems rendered client-side (confirmed no backend pagination).
- Keep exact existing solved-problem matching logic (may memoize with `useMemo` / `Set` over the same ID field without changing behavior).
- Keep exact existing route target when clicking a problem.

### States and Edge Cases

| State / Edge Case                   | Required Behavior                                                                                                                                                                         |
| :---------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Loading**                         | Render `ProblemsSkeleton` (6 desktop/tablet skeleton rows matching column widths; 5 mobile skeleton cards). Keep `AppNavbar` and page header mounted; do not flash a full-screen spinner. |
| **Success**                         | Render live fetched problems in `ProblemTable` (`>= 768px`) and `ProblemCardList` (`< 768px`) with real solved/total counts.                                                              |
| **Empty (Filters Active)**          | Render `ProblemsStatePanel` with "No problems match these filters." and `Reset filters` button restoring all filters and search to default.                                               |
| **Empty (Backend Has 0 Problems)**  | Render "No problems available yet." with no reset button.                                                                                                                                 |
| **Error (Problems Fetch Failed)**   | Render inline `ProblemsStatePanel` (`role="alert"`, `--color-danger` styling) with a `Try again` button that re-invokes the existing fetch function. Never substitute mock data.          |
| **Partial Solved-Fetch Failure**    | If all problems load but the solved-problems call fails, still render the problem list cleanly instead of blocking the page.                                                              |
| **Admin vs. Normal User Menu**      | Admin users see `Admin` inside the top-right user dropdown; normal users never see `Admin` in the DOM.                                                                                    |
| **Long / Duplicate Problem Titles** | Long titles wrap cleanly without shifting columns. Always key list items by `problem._id`, never `problem.title`.                                                                         |
| **Tag & Difficulty Normalization**  | Support `problem.tags` cleanly whether string or array. Normalize difficulty matching case-insensitively so badges always render lowercase (`easy`, `medium`, `hard`).                    |

---

## 8. Accessibility Requirements

- **Visible Labels:** Every filter (`Search`, `Status`, `Difficulty`, `Tag`) uses a visible `<label htmlFor="...">` paired with a matching `id`.
- **Keyboard Navigation:** Problem titles render as native focusable `<Link>` elements (never rely on mouse-only `onClick` on `<tr>` or `<div>`). User dropdown supports `Tab`, `Enter`/`Space`, `Escape` to close, and `aria-expanded` / `aria-haspopup="menu"`.
- **Focus States:** All interactive elements show the global `:focus-visible` `2px solid var(--color-accent)` outline with `2px` offset.
- **Contrast:** All text, placeholders, `<select>` `<option>` popups, badges, and borders satisfy WCAG 2.1 AA in both Dark Mode (`data-nexcode-theme="dark"`) and Light Mode (`data-nexcode-theme="light"`).
- **No Color-Only Indicators:** Difficulty badges combine lowercase text (`easy`, `medium`, `hard`) with a subtle geometric level marker; solved status combines a check icon with accessible `Solved` text.

---

## 9. Must-Not-Change Preservation Checklist

1. Do NOT change any backend endpoint URL, HTTP method, Axios credentials config, or response field name.
2. Do NOT add mock problems or hardcoded fallback data.
3. Do NOT replace Axios / existing data-fetching logic with React Query, SWR, or a new library.
4. Do NOT add server-side pagination UI or API query parameters (backend pagination is not built yet).
5. Do NOT invent acceptance rates, company tags, contest info, leaderboards, or streaks.
6. Do NOT show the `Admin` link to non-admin users or add fake/unbuilt links to the user dropdown.
7. Do NOT alter the existing auth guard, logout behavior, or route path to the individual problem page.
8. Do NOT create a parallel design system or use DaisyUI's `data-theme`.
9. Do NOT install new npm dependencies without explicit approval.

---

## 10. Definition of Done

- [ ] Top navbar displays `Nexcode` (zero occurrences of `LeetCode`), active `Problems` link, `useTheme` toggle, and an extensible user menu dropdown with role-gated `Admin` (admins only) and working `Log out`.
- [ ] All dark-on-dark contrast bugs from legacy DaisyUI classes are gone in both Dark Mode and Light Mode.
- [ ] Filter bar includes visible labels, active-filter styling, optional client-side title search, and working `Reset filters`.
- [ ] Desktop (`1280px`) renders the 4-column semantic table, Tablet (`768px`) renders the 3-column table, and Mobile (`375px`) renders stacked cards with zero horizontal scrolling.
- [ ] Difficulty badges render lowercase values (`easy`, `medium`, `hard`) with non-color-only indicators.
- [ ] Loading skeletons, filtered empty state, zero-data empty state, and inline error panel with `Try again` all work cleanly against live backend fetches.
- [ ] Clicking any problem opens the exact existing individual problem page; solved indicators match live backend data.
- [ ] `npm run lint` and `npm run build` pass with zero errors, and `git diff` confirms zero API endpoint or data-field changes.
