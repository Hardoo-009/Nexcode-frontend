# Problem Workspace Refactor Implementation Plan (`/problem/:problemId`)

Paths assume the standalone frontend workspace root (`src/...`, `DESIGN.md`, `specs/004-problem-workspace.md`). Build and verify strictly one phase at a time so the live backend integration (problem fetch, Cloudinary editorial, solutions, submissions, Groq ChatAI, Judge0 CE run/submit) stays working after every step.

---

## Step 1 (Phase 0): Read-Only Codebase Audit (No Code Edits)

- **What to do:** Read `AGENTS.md` (if present), `DESIGN.md`, `specs/004-problem-workspace.md`, and `plans/problem-workspace.md`. Inspect the existing problem page, its route definition in `src/App.jsx`, `src/components/app/AppNavbar.jsx`, `src/components/problems/DifficultyBadge.jsx`, and every child component used on the problem page (Editorial/video player, Solutions, Submissions/history, ChatAI, Monaco editor, Testcase/Result views). Summarize:
  1. Exact file paths for the problem page and all child components.
  2. Exact route pattern and parameter name (`useParams` / `useSearchParams`).
  3. Exact backend endpoints, HTTP methods, request payload fields, and response fields for: (a) problem detail, (b) Cloudinary editorial video, (c) reference solutions, (d) submission history, (e) Groq ChatAI, (f) Judge0 Run, and (g) Judge0 Submit.
  4. Exact internal language identifiers used for JavaScript, Java, and C++, and how starter code is switched.
  5. Exact mechanism used to inspect submitted code in `Submissions`.
- **Files likely affected:** None (read-only audit).
- **Verification step:** Run `git status` and present the complete audit summary for user confirmation before making any edits.
- **Dependencies:** Landing, auth, and `/problems` refactors completed; `DESIGN.md` synced.

---

## Step 2 (Phase 1): Workspace Top Bar (`← All Problems`), Split Shell & Tab Bars

- **What to build:**
  - Extend `src/components/app/AppNavbar.jsx` cleanly (without breaking `/problems`) to support compact workspace mode (`compact`, `fullWidth`, optional `backTo="/problems"`, `backLabel="All Problems"`, and optional `breadcrumb` for the active problem title) so users can return to `/problems` in one click while keeping `Nexcode`, `useTheme` toggle, and the extensible admin-gated user menu.
  - Refactor the outer layout of the existing problem page into the `DESIGN.md` workspace shell:
    - Desktop (`>= 1024px`): `h-[calc(100vh-52px)]` locked split layout (`left` + `right` panes with independent vertical scrolling and `1px` border divider).
    - Mobile & Tablet (`< 1024px`): Top `Problem` | `Code` pane switcher keeping BOTH panes mounted via CSS classes so switching panes never clears unsaved Monaco code or ChatAI messages.
  - Refactor both the left tab bar (`Description`, `Editorial`, `Solutions`, `Submissions`, `AI Tutor`) and right tab bar (`Code`, `Testcase`, `Result`) with `DESIGN.md` cyan active underlines and accessible `role="tab"` / `:focus-visible` states.
- **Files likely affected:**
  - `src/components/app/AppNavbar.jsx`
  - Existing problem page file
- **Verification step:** Run `npm run build`. Verify `/problems` still looks identical, `/problem/:problemId` renders the compact top bar with working `← All Problems` navigation, Light/Dark toggle works, and all existing tabs still switch and load real backend data cleanly.
- **Dependencies:** Step 1.

---

## Step 3 (Phase 2): Left Pane Part A — `Description`, `Editorial`, and `Solutions`

- **What to build:**
  - **Description:** Refactor problem header to reuse `src/components/problems/DifficultyBadge.jsx` (lowercase `easy`/`medium`/`hard`) and neutral monospace tag chip(s) (removing purple pills); style statement prose and visible Example cards (`Input`, `Output`, `Explanation`) cleanly in Dark and Light modes.
  - **Editorial:** Refactor the existing Cloudinary video player component to replace purple play/scrubber colors with `--color-accent` (`#2ac7df`), crisp `16:9` dark frame, and `tabular-nums` time readout. Add the polished empty state (`No video editorial yet.`) with one-click `View Solutions` and `Ask AI Tutor` buttons when no video URL is present on the problem.
  - **Solutions:** Refactor the reference solutions view into intentionally dark code cards (`#0f1926` surface, `#1e2e42` border in both themes) with clear language badge, segmented switcher if multiple solutions exist, working client-side `Copy code` button (`Copied` confirmation), and clean empty state if none exist.
- **Files likely affected:**
  - Existing problem page file and/or existing Editorial & Solutions components (plus small focused helper components under `src/components/problem/` if cleaner)
- **Verification step:** Run `npm run build`. Inspect a problem WITH an uploaded video editorial and one WITHOUT (if available) to verify Cloudinary playback and empty state; test `Copy code` in `Solutions`; verify zero purple badges or unreadable Light Mode text.
- **Dependencies:** Step 2.

---

## Step 4 (Phase 3): Left Pane Part B — `Submissions` and `ChatAI` (`AI Tutor`)

- **What to build:**
  - **Submissions:** Refactor the existing submission history component in place to eliminate the duplicate header (`My Submissions` / `Submission History`) and horizontal scrollbar clipping. Use the 4-column compact layout (`Status + Timestamp`, `Language`, `Metrics` in `tabular-nums`, `Code` action button), apply exact semantic verdict colors (`Accepted` green, `Error`/`Wrong Answer`/`Runtime Error` red, `TLE` amber), restyle the existing submission code-inspection modal to `DESIGN.md` with dark code frame + `Copy code`, and add clean empty/loading/error states.
  - **ChatAI (`AI Tutor`):** Refactor the existing Groq chat component in place to replace every purple icon, border, and send button with Nexcode's cyan `--color-accent` and neutral tokens. Keep the active problem & language context header, refine the empty state and the 3 quick prompts (`Give me a hint`, `Analyze my code`, `Optimal approach`), style user/assistant message bubbles and code blocks cleanly in Dark and Light modes, and preserve exact Groq API payloads and streaming/response logic.
- **Files likely affected:**
  - Existing submission history component (for example, `SubmissionHistory.jsx`)
  - Existing ChatAI component (for example, `ChatAi.jsx`)
  - Existing problem page file (if tab wiring/props touch them)
- **Verification step:** Run `npm run build`. Open `Submissions` at `1280px` and confirm zero horizontal scrollbar, unclipped `Code` button, and working code-inspection modal. Open `AI Tutor`, click a suggested prompt and send a custom message, and verify the live Groq response renders cleanly with zero purple styling left.
- **Dependencies:** Step 2.

---

## Step 5 (Phase 4): Right Pane — Monaco Toolbar, `Testcase`, `Result`, and Bottom Action Bar

- **What to build:**
  - **Editor Toolbar & Monaco Frame:** Replace DaisyUI purple language buttons with a clean segmented `JavaScript | Java | C++` control preserving exact backend language IDs and starter-code behavior. Wrap Monaco in a crisp intentionally dark container (`#0f1926` / `#1e2e42`) in both Dark and Light themes.
  - **`Testcase` View:** Style visible test-case tabs (`Case 1`, `Case 2`, ...), `Input` / `Expected Output` / `Your Output` monospace blocks, semantic pass/fail icons, `stderr` danger blocks, and inline running state.
  - **`Result` View:** Style the Judge0 submission verdict banner (`Accepted` green, `Wrong Answer`/`Error` red, `TLE` amber), `tabular-nums` runtime/memory/test-case cards (strictly showing fields returned by the backend), error details, empty state, and `View all submissions` quick link.
  - **Bottom Action Bar (`52px`):** Style `Console` (left, opens `Testcase`), `Run` (secondary button with `Running...` inline spinner), and `Submit` (primary cyan accent button with `Submitting...` inline spinner — NO purple).
- **Files likely affected:**
  - Existing problem page file (and any extracted `EditorToolbar`, `TestcasePanel`, or `ResultPanel` helpers under `src/components/problem/`)
- **Verification step:** Run `npm run build`. Switch between `JavaScript`, `Java`, and `C++` to verify starter code updates properly; click `Run` to confirm live Judge0 visible test execution renders in `Testcase`; click `Submit` to confirm live Judge0 hidden test judging renders in `Result` and updates `Submissions`.
- **Dependencies:** Step 2.

---

## Step 6 (Phase 5): Full-Page States, Responsive & Accessibility Audit, Lint and Build

- **What to build / verify:**
  - Add clean initial problem-loading skeleton (`ProblemWorkspaceSkeleton`) and inline error + `Try again` / `Back to All Problems` state (keeping `AppNavbar` mounted).
  - Verify the complete problem workspace across `375px`, `768px`, and `1280px` in BOTH Dark Mode (`data-nexcode-theme="dark"`) and Light Mode (`data-nexcode-theme="light"`):
    - Zero horizontal page overflow on mobile/tablet and zero horizontal scroll inside `Submissions` on desktop.
    - Switching between `Problem` and `Code` on `375px`/`768px` preserves unsaved Monaco code and ChatAI messages.
    - Zero leftover purple/indigo DaisyUI styles anywhere on the page.
    - Keyboard navigation, `:focus-visible` accent rings, `role="tab"`, `aria-label`s, and `prefers-reduced-motion` all verified.
  - Run `npm run lint` and `npm run build`, fixing any warnings introduced in modified files.
- **Files likely affected:** `src/components/problem/ProblemWorkspaceSkeleton.jsx` (if added) and minor polish tweaks across modified problem workspace files.
- **Verification step:** Run `npm run lint && npm run build`, inspect `git diff --stat`, and verify zero changes to backend endpoints, query/route params, or request/response field names.
- **Dependencies:** Steps 1 through 5.
