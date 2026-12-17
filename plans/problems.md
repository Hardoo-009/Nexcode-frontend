# Problems Page Refactor Implementation Plan (`/problems`)

Paths assume the standalone frontend workspace root (`src/...`, `DESIGN.md`, `specs/003-problems.md`). Execute strictly in order so `/problems` stays runnable and connected to the live backend after every step.

---

## Step 1: Read-Only Codebase Audit (No File Edits)

- **What to build / do:** Read `AGENTS.md` (if present), `DESIGN.md`, `specs/003-problems.md`, and `plans/problems.md`. Inspect the existing problems page, `src/App.jsx`, any existing navbar/header used on `/problems`, the shared Axios client, the Redux auth slice/logout thunk, and `src/index.css`. Summarize:
  1. Exact file paths for the problems page, existing navbar, Axios client, and Redux auth slice.
  2. Exact backend endpoints, HTTP methods, and response field names used for fetching all problems and solved problems (including the exact data type of `problem.tags` and exact status/difficulty filter values).
  3. Exact admin role check condition (for example, `user?.role === 'admin'`), exact admin dashboard route path, and exact individual problem route path.
  4. Which legacy DaisyUI classes are causing the dark-on-dark contrast failure.
- **Files likely affected:** None (read-only audit).
- **Verification step:** Run `git status` and present the audit summary for user confirmation before making any edits.
- **Dependencies:** Landing page, auth pages, and synced `DESIGN.md` completed.

---

## Step 2: Shared Authenticated Shell (`AppNavbar`) and `DifficultyBadge`

- **What to build:**
  - Create `src/components/app/AppNavbar.jsx` using `DESIGN.md` tokens (`data-nexcode-theme` Dark + Light support) and `src/hooks/useTheme.js`:
    - Left: `Nexcode` wordmark (replacing `LeetCode`) linking to `/problems`, plus active `Problems` link.
    - Right: `Sun`/`Moon` theme toggle + extensible user dropdown menu triggered by the user's name (`user.firstName`, e.g., `Souhardya`), supporting `Escape` and click-outside dismissal, structured cleanly for future links while rendering only working items today: role-gated `Admin` link (strictly visible only when the existing admin check passes) + divider + `Log out` wired to the existing Redux logout thunk.
    - Include an optional `fullWidth` prop so the individual problem workspace can reuse `AppNavbar` later.
  - Create `src/components/problems/DifficultyBadge.jsx` rendering lowercase `easy`, `medium`, `hard` with semantic color tokens and a compact non-color-only level marker.
  - Mount `AppNavbar` in the existing problems page in place of the legacy `LeetCode` header.
- **Files likely affected:**
  - `src/components/app/AppNavbar.jsx` (new)
  - `src/components/problems/DifficultyBadge.jsx` (new)
  - Existing problems page file (swap navbar only)
- **Verification step:** Run `npm run build`. In the browser, confirm `Nexcode` branding, active `Problems` link, Light/Dark toggle, user dropdown opening/closing cleanly (`Click`, `Enter`, `Escape`), `Admin` routing to the admin dashboard when logged in as admin (and hidden if non-admin), and working `Log out`.
- **Dependencies:** Step 1.

---

## Step 3: Compact Page Header and Accessible Filter Bar

- **What to build:**
  - Add the compact `Problems` header (`H1`, supporting line, and real `tabular-nums` solved/total count derived from live fetched data) to the existing problems page.
  - Create `src/components/problems/ProblemFilters.jsx` with visible `<label htmlFor>` pairings, high-contrast `DESIGN.md`-styled `<select>` controls (including legible `<option>` colors in both Dark and Light modes), active-filter visual highlight, `Reset filters` button when any filter is active, and optional client-side title search filtering strictly over the already-fetched problems array (zero new API calls).
  - Wire `ProblemFilters` into the existing problems page without altering existing filter state values or filtering semantics.
- **Files likely affected:**
  - `src/components/problems/ProblemFilters.jsx` (new)
  - Existing problems page file
- **Verification step:** Run `npm run build`. Verify Status, Difficulty, Tag, Title search, and `Reset filters` in both Dark and Light modes; confirm zero new network requests fire during filtering and all dropdown labels/options are clearly legible.
- **Dependencies:** Step 1, Step 2.

---

## Step 4: Dense Desktop/Tablet Table and Mobile Stacked Card List

- **What to build:**
  - Create `src/components/problems/ProblemTable.jsx` rendering a semantic `<table>`:
    - Desktop (`>= 1024px`): 4 columns (`Status`, `Title`, `Difficulty`, `Tags`), `52px` rows, horizontal hairline dividers, `150ms` hover state.
    - Tablet (`768px - 1023px`): 3 columns (`Status`, `Problem` with inline tag chip(s) beneath the title, `Difficulty`).
  - Create `src/components/problems/ProblemCardList.jsx` rendering stacked cards on mobile (`< 768px`) with clickable title `<Link>`, solved status indicator, lowercase `DifficultyBadge`, and compact tag chips.
  - Replace the legacy low-contrast DaisyUI cards in the existing problems page with `ProblemTable` and `ProblemCardList`, preserving live backend data mapping, solved matching, `problem._id` keys, string/array tag handling, and exact navigation to the individual problem page.
- **Files likely affected:**
  - `src/components/problems/ProblemTable.jsx` (new)
  - `src/components/problems/ProblemCardList.jsx` (new)
  - Existing problems page file
- **Verification step:** Run `npm run build`. Click multiple problems (solved and unsolved) to confirm navigation to the individual problem page works, solved indicators match live backend data, long titles wrap cleanly, and zero DaisyUI contrast clashes remain.
- **Dependencies:** Step 1, Step 2, Step 3.

---

## Step 5: Loading Skeletons, Empty States, and Inline Error Panel

- **What to build:**
  - Create `src/components/problems/ProblemsSkeleton.jsx` matching desktop/tablet table rows and mobile stacked cards (respecting `prefers-reduced-motion: reduce`).
  - Create `src/components/problems/ProblemsStatePanel.jsx` handling:
    - Filtered empty state ("No problems match these filters." + `Reset filters`).
    - Zero-data empty state ("No problems available yet.").
    - Inline error state (`role="alert"`, `--color-danger` styling, "Unable to load problems." + `Try again` button wired to re-run the existing fetch).
  - Wire loading, error/retry, partial solved-fetch resilience, and empty states cleanly into the existing problems page fetch lifecycle (never substituting mock problems).
- **Files likely affected:**
  - `src/components/problems/ProblemsSkeleton.jsx` (new)
  - `src/components/problems/ProblemsStatePanel.jsx` (new)
  - Existing problems page file
- **Verification step:** Run `npm run build`. Verify skeletons during throttled load, filtered empty state + `Reset filters`, and inline error + `Try again` recovery when the backend is stopped or DevTools is set to Offline.
- **Dependencies:** Step 3, Step 4.

---

## Step 6: Responsive, Accessibility, Role-Visibility, Lint, and Build Audit

- **What to build / verify:**
  - Inspect `/problems` at `375px` (mobile stacked cards, zero horizontal scroll), `768px` (tablet 3-column table), and `1280px` (desktop 4-column table) in both Dark Mode (`data-nexcode-theme="dark"`) and Light Mode (`data-nexcode-theme="light"`).
  - Verify keyboard navigation (`Tab`, `Shift+Tab`, `Enter`/`Space`, `Escape` on user menu), visible `:focus-visible` accent rings, visible labels on all filters, legible native `<select>` `<option>` contrast in both themes, strict admin-only visibility of the `Admin` menu item, zero occurrences of `LeetCode`, zero mock data, and zero pagination UI.
  - Run project lint and production build commands and resolve any warnings introduced in modified files.
- **Files likely affected:** Minor fixes in `src/components/app/AppNavbar.jsx`, `src/components/problems/*`, or the existing problems page file.
- **Verification step:** Run `npm run lint && npm run build`, review `git diff --stat`, and verify zero API endpoint or data-field changes.
- **Dependencies:** Steps 1 through 5.
