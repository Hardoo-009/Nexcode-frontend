# Problem Workspace Refactor Specification (`/problem/:problemId`)

## 1. Overview and Goal

Refactor the existing authenticated individual problem page into a cohesive, focused Nexcode developer workspace that matches `DESIGN.md` (Dark Mode default + Light Mode via `data-nexcode-theme`, single cyan accent, `Space Grotesk` / `Inter` / `JetBrains Mono`, crisp `1px` borders) while keeping every live backend integration intact.

This is the core product screen of Nexcode. It is an **in-place refactor of a working, API-connected workspace**, not a rebuild from scratch. Every problem detail fetch, Cloudinary video editorial, reference solution, submission history query, Groq AI chat request, and Judge0 CE run/submit call must continue using its exact existing backend endpoints, request payloads, and response fields.

---

## 2. Audit of Current Problem Page (Screenshots + Confirmed System Context)

### Visual & UX Issues Observed Across All Views

1. **No top navigation or back button:** The page starts directly at the tab bar with no way to return to `/problems`, no `Nexcode` wordmark, no theme toggle, and no user/admin menu.
2. **Legacy DaisyUI purple/indigo accents everywhere:** The active `JavaScript` language button, `array` tag chip, `Submit` button, `Editorial` video play button and timeline scrubber, and all `ChatAI` sparkle icons, input focus border, and send button use DaisyUI's default purple/indigo (`btn-primary`) instead of Nexcode's single cyan accent (`--color-accent`).
3. **Submissions table horizontal overflow and clipping:** The `Submissions` tab has a redundant double header (`My Submissions` followed by `Submission History`), timestamps wrap across three lines (`11/5/2026, 8:25:07 PM`), and the table overflows horizontally, forcing a scrollbar that clips the `Code` action button on the right edge.
4. **Inconsistent verdict and badge colors:** `Error` verdicts render in amber instead of danger red, `Easy` uses an uppercase green outline pill instead of the lowercase `DifficultyBadge` established on `/problems`, and `array` uses a loud solid purple pill.
5. **Missing Editorial empty state polish and Solutions copy ergonomics:** The `Editorial` tab needs a clear, helpful empty state when an admin has not uploaded a Cloudinary video for a problem. The `Solutions` tab renders raw code blocks without a one-click copy action or clean language badge framing.
6. **Hardcoded dark-only styling:** Panels do not adapt cleanly to `data-nexcode-theme="light"`, while code editors and code blocks need intentional dark framing in both themes.

### Confirmed Live Backend Features (Must Be Preserved)

- **Dynamic problem load by route/query ID:** Fetches the full problem document (title, difficulty, tags, description, visible test cases/examples, hidden test cases on backend, starter/boilerplate code per language, reference solutions, and optional Cloudinary editorial video data).
- **Left Pane — 5 Working Tabs:**
  - `Description`: Problem statement, difficulty, tags, and visible examples (`Input`, `Output`, `Explanation`).
  - `Editorial`: Custom Cloudinary video player when an admin has uploaded a video solution; fallback state when no video is uploaded.
  - `Solutions`: Reference solution code authored alongside the problem for Judge0 verification.
  - `Submissions`: User's real submission history for this problem (language, status, runtime, memory, test cases passed, timestamp, and code inspection).
  - `ChatAI`: Context-aware DSA assistant backed by the existing Groq API integration, with three quick prompt starters (`Give me a hint`, `Analyze my code`, `Optimal approach`) and free-form chat input.
- **Right Pane — Monaco Editor + Execution Tabs:**
  - `Code`: Language switcher (`JavaScript`, `Java`, `C++`) + Monaco code editor initialized with language-specific starter code.
  - `Testcase`: Visible test cases inspection and run results (also opened via the bottom-left `Console` button).
  - `Result`: Submission verdict, runtime, memory, and test-case pass summary after hitting `Submit`.
  - Bottom bar: `Console`, `Run` (visible test cases via Judge0 CE), and `Submit` (all test cases including hidden cases via Judge0 CE).

### Exact Code Details to Verify in Step 1 Audit

Before modifying any file, Antigravity must inspect the repository and record:

1. **Exact file paths:** Main problem page component and all child components (Editorial/video player, Solutions, Submissions/SubmissionHistory, ChatAI, Monaco editor wrapper, Testcase/Result views).
2. **Exact route pattern and parameter name:** Confirm the exact route in `src/App.jsx` (for example, `/problem/:problemId` vs `/problems/:id`) and how the ID is read (`useParams` or `useSearchParams`).
3. **Exact backend endpoints, HTTP methods, and payloads:**
   - Fetch single problem by ID.
   - Fetch submission history for this problem (and whether it auto-refreshes after `Submit`).
   - Run code endpoint + exact request body keys and response fields.
   - Submit code endpoint + exact request body keys and response fields.
   - ChatAI (Groq) endpoint + exact request body keys (messages, problem details, current editor code, language) and response/streaming handling.
   - Editorial video fields on the problem response (for example, `secureUrl`, `thumbnailUrl`, `duration`, or separate video fetch endpoint).
4. **Exact language identifiers:** Confirm the exact internal keys used for `JavaScript`, `Java`, and `C++` (for example, `javascript`, `java`, `cpp` or `c++`) so switching languages never breaks Judge0 mapping or starter-code lookup.
5. **Existing submission code viewer:** Confirm how clicking `Code` in the `Submissions` tab currently opens the submitted code (modal, drawer, or inline expand) and preserve its data binding.

---

## 3. Visual Rules From `DESIGN.md`

- **Themes:** Full Dark Mode (`data-nexcode-theme="dark"`, default) and Light Mode (`data-nexcode-theme="light"`) support via `src/index.css` CSS variables and `src/hooks/useTheme.js`. NEVER toggle DaisyUI's `data-theme`. Strip all legacy DaisyUI classes (`btn-primary`, `bg-base-*`, `badge-primary`, `badge-warning`, `table-zebra`) that introduce purple accents or break Light/Dark contrast.
- **Single Brand Accent (`--color-accent`):** Use cyan (`#2ac7df` dark / `#0b7485` light) for active tab underlines, active language pill highlights, the primary `Submit` CTA, `Editorial` video play/scrubber accents, `ChatAI` send button and focus border, and `:focus-visible` outlines. Zero purple or violet anywhere on the page.
- **Intentional Dark Code Surfaces:** Keep the Monaco editor (`vs-dark` inside a `#0f1926` / `#1e2e42` framed container), `Solutions` code blocks, and the submission code-inspection viewer permanently dark in BOTH Dark Mode and Light Mode for optimal syntax legibility. All surrounding workspace chrome, tabs, descriptions, tables, chat messages, and test-case trays adapt cleanly to Dark and Light themes.
- **Semantic Verdict Tokens Only:**
  - `--color-success`: `Accepted`, `Passed`, `easy` difficulty.
  - `--color-warning`: `Time Limit Exceeded`, `Memory Limit Exceeded`, `medium` difficulty.
  - `--color-danger`: `Wrong Answer`, `Runtime Error`, `Compilation Error`, `Error`, `Failed`, `hard` difficulty, and API error alerts.
- **Typography:** `Space Grotesk` for the wordmark, problem title (`H1`), and section titles; `Inter` for prose, tabs, buttons, chat messages, and metadata; `JetBrains Mono` (`tabular-nums`) for code, test inputs/outputs, runtime/memory metrics, test-case counts (`8/8`), timestamps, difficulty badges, and tag chips.
- **Restraint:** No dot-grid background, no macOS traffic-light dots on workspace chrome (this is the real app, not a landing-page preview), no gradients, no glassmorphism.

---

## 4. Workspace Shell and Layout Specification

### 1. Compact Full-Width Top Workspace Bar (`AppNavbar` in Workspace Mode)

Reuse `src/components/app/AppNavbar.jsx` (extending it cleanly with optional workspace props rather than building a second disconnected navbar) so `/problems` and `/problem/:problemId` share one unified shell:

- **Height:** Compact `52px` (`h-[52px]`) sticky/fixed top bar, full width (`fullWidth`), `var(--color-bg)` surface with `1px solid var(--color-border)` bottom hairline.
- **Left Group:**
  - `Nexcode` wordmark linking to `/problems`.
  - Subtle `1px` vertical divider (`h-4 w-px bg-[var(--color-border)]`).
  - **Back to All Problems link:** `<Link to="/problems">` with `14px` `ArrowLeft` icon + `All Problems` label (`Inter` `13px` `500`, muted text shifting to `var(--color-text)` with subtle hover surface fill, clear `:focus-visible` ring).
  - Compact problem breadcrumb on desktop (`hidden lg:flex`): `/` separator + truncated current problem title (`max-w-[260px] truncate`) so users always know where they are even when viewing `Submissions` or `ChatAI`.
- **Right Group:**
  - Existing `Sun` / `Moon` theme toggle (`useTheme`).
  - Existing extensible user menu dropdown (`user.firstName`, role-gated `Admin` link for admins only, `Log out`).

### 2. Desktop Split Workspace (`>= 1024px`, Verified at `1280px`)

- Locked viewport layout (`h-[calc(100vh-52px)] overflow-hidden`) split into two independent scrollable panes separated by a crisp `1px solid var(--color-border)` vertical divider (or `gap-2 p-2` framed workspace cards on `var(--color-bg)` so both panes feel crisp and intentional):
  - **Left Pane (`45%` to `48%` width on desktop):** Independent vertical scroll (`overflow-y-auto`) below its sticky `42px` tab bar (`Description`, `Editorial`, `Solutions`, `Submissions`, `ChatAI`).
  - **Right Pane (`52%` to `55%` width on desktop):** Flex column with sticky `42px` top tab bar (`Code`, `Testcase`, `Result`), flexible body (`flex-1 min-h-0`) hosting the Monaco editor or `Testcase` / `Result` view, and sticky `52px` bottom action bar (`Console` on left, `Run` and `Submit` on right).

### 3. Tablet (`768px`) and Mobile (`375px`) Layout

- Below `1024px` (`< lg`), replace the side-by-side split with a clean top segmented **Workspace Pane Switcher** (`Problem` | `Code`) directly under the navbar (`44px` height, `1px` bottom border) so users never have to fight cramped side-by-side columns or scroll past a giant Monaco box.
- **State Preservation Rule (CRITICAL):** Keep both the Left Pane and Right Pane mounted in the DOM (toggle visibility via CSS classes like `hidden lg:flex` vs `flex` rather than conditional unmounting) so switching between `Problem` and `Code` on mobile/tablet NEVER resets the Monaco editor buffer, active language, or ChatAI conversation.
- Ensure Monaco gets a clean usable height (`min-h-[420px] flex-1`) and zero horizontal page overflow at `375px` and `768px`.

---

## 5. Detailed Tab-by-Tab Specification

### Left Pane Tab Bar (`42px` height)

- Horizontal tab strip with `1px solid var(--color-border)` bottom divider (`overflow-x-auto` on very narrow screens with hidden scrollbar).
- Tabs (preserving exact functional tabs): `Description`, `Editorial`, `Solutions`, `Submissions`, `ChatAI` (display label `AI Tutor` or `ChatAI` — use `AI Tutor` or keep `ChatAI` consistently; let's use **`AI Tutor`** with a subtle `Sparkles` `14px` icon in cyan when active so it aligns with Nexcode's landing page terminology while keeping the exact internal tab key unchanged).
- Active tab: `var(--color-text)` medium weight + `2px` bottom indicator in `var(--color-accent)`. Inactive tabs: `var(--color-text-muted)` shifting to `var(--color-text)` on hover (`150ms`).

---

#### Tab 1: `Description`

- **Header Block (`pb-5 border-b border-[var(--color-border)]`):**
  - Problem title (`H1`, `Space Grotesk` `24px` `600`, `var(--color-text)`).
  - Metadata row directly beneath (`mt-2.5 flex flex-wrap items-center gap-2`):
    - Reuse `src/components/problems/DifficultyBadge.jsx` so difficulty displays lowercase (`easy`, `medium`, `hard`) identically to `/problems`.
    - Compact neutral monospace tag chip(s) (`var(--color-surface-elevated)` fill, `1px solid var(--color-border)`, `12px` `JetBrains Mono`, `var(--color-text-muted)` — NO purple pills). Handles both single string and string array cleanly.
- **Problem Statement (`py-5`):**
  - `Inter` `15px`, `leading-[1.7]`, `var(--color-text)`, generous paragraph spacing (`whitespace-pre-line` or preserving existing formatting).
- **Examples Section:**
  - Subheading `Examples` (`Space Grotesk` `15px` `600`, `mb-3`).
  - Each visible test case rendered in a crisp card (`var(--color-surface-elevated)` or subtle bordered `#0b1420` / `#f8fafc` panel, `1px solid var(--color-border)`, `8px` radius, `p-4`, `mb-3`):
    - Top monospace label: `Example {index + 1}` (`12px` `JetBrains Mono`, uppercase, `var(--color-text-muted)`).
    - Key-value rows using `JetBrains Mono` `13px` for `Input` and `Output` (with clear muted key label + crisp value text that wraps cleanly with `break-words`), and `Inter` `13.5px` muted text for `Explanation` (only rendered if explanation exists).

---

#### Tab 2: `Editorial`

- **When a Cloudinary Video Exists:**
  - Compact header: `Editorial` (`Space Grotesk` `18px` `600`) + subtle monospace badge `Video walkthrough`.
  - Clean `16:9` dark media container (`#09111b`, `1px solid var(--color-border)`, `8px` radius, `overflow-hidden`).
  - Re-theme the existing custom video player controls strictly to `DESIGN.md`: replace the purple play button and purple progress scrubber with `--color-accent` (`#2ac7df`), crisp `#09111b` play icon inside the solid cyan button, `tabular-nums` timestamps (`0:00 / 0:14`), keyboard-accessible play/pause and seek controls, and preserve every existing `<video>` / Cloudinary URL binding.
- **When No Video Has Been Uploaded Yet (Empty State):**
  - Centered bordered state panel inside the tab (`var(--color-surface-elevated)` / `1px solid var(--color-border)`, `8px` radius, `p-8`, `text-center`):
    - Muted `VideoOff` or `Film` `20px` icon inside a subtle `40px` bordered square.
    - Exact Heading: `No video editorial yet.`
    - Exact Body: `A walkthrough video for this problem has not been uploaded. Check the reference solution or ask the AI Tutor for a hint while you work through it.`
    - Two compact secondary action buttons that switch the active left tab in one click: `View Solutions` and `Ask AI Tutor`.

---

#### Tab 3: `Solutions`

- Compact header: `Reference Solutions` (`Space Grotesk` `18px` `600`) + one-line muted note (`Reference implementations used to validate test cases for this problem.`).
- If multiple solutions exist in the backend array, render a clean segmented language switcher at the top (or cleanly separated solution cards if 1-3 items) so the user does not have to scroll endlessly.
- **Code Card (Intentionally Dark in Both Themes):**
  - Header strip (`#162334`, `1px` bottom border `#1e2e42`, `px-4 py-2.5`): Solution title/language pill on the left (e.g., `Two Sum · C++`), and a compact **`Copy code`** button on the right (`Copy` icon -> switches to `Check` + `Copied` in `--color-success` for `2000ms`, pure client-side `navigator.clipboard.writeText`).
  - Code body (`#0f1926`, `JetBrains Mono` `13px`, `leading-[1.65]`, `overflow-x-auto`, `p-4`): preserves exact existing reference code formatting.
- **Empty State (if backend returns zero solutions):** Quiet bordered panel: `No reference solutions available for this problem.`

---

#### Tab 4: `Submissions`

- **Single Clean Header:** Remove the duplicate `My Submissions` + `Submission History` titles. Use one crisp header row: `Submissions` (`Space Grotesk` `18px` `600`) on the left, and a compact monospace count (`3 submissions`, `tabular-nums`, `var(--color-text-muted)`) on the right.
- **Zero-Overflow Compact Table (Fixes Screenshot Clipping):**
  - Container (`var(--color-surface)`, `1px solid var(--color-border)`, `8px` radius, `overflow-hidden`) designed to fit comfortably inside the `45%-48%` desktop left pane WITHOUT triggering a horizontal scrollbar:
    - **Column 1 — Status & Timestamp:** Semantic status badge (`Accepted` in `--color-success`; `Wrong Answer`, `Error`, `Runtime Error`, `Compilation Error` in `--color-danger`; `Time Limit Exceeded` in `--color-warning`) on line 1, with compact muted timestamp directly beneath (`Nov 5, 2026 · 8:25 PM` in `11.5px` `JetBrains Mono`, `tabular-nums`). Combining status + time frees horizontal space so nothing gets clipped!
    - **Column 2 — Language:** Compact neutral monospace pill (`C++`, `Java`, `JS`).
    - **Column 3 — Metrics:** `Runtime` + `Memory` + `Cases` cleanly stacked or compactly aligned in `JetBrains Mono` `12px` (`tabular-nums`), e.g., `0 s · 0 kB` with subtle `0/8 passed` sub-label.
    - **Column 4 — Action (`w-20 text-right`):** Crisp, never-clipped `Code` button (`Code2` `14px` icon + `Code`, `whitespace-nowrap`) opening the existing submission code viewer.
- **Submission Code Inspection Modal:** Style the existing code modal to `DESIGN.md` modal rules (`#162334` dark / `#ffffff` light surface, `1px solid var(--color-border)`, `10px` radius, `rgba(9, 17, 27, 0.8)` backdrop, explicit close `X` button + `Escape` support, intentionally dark code block + `Copy code` button, and verdict/runtime metadata strip).
- **Empty State (0 submissions):** Quiet bordered panel: `No submissions yet.` / `Run your solution against visible cases, then click Submit to record your first attempt.`
- **Loading / Error State:** 4 compact skeleton rows while fetching; inline `--color-danger` error alert with `Try again` if the fetch fails.

---

#### Tab 5: `AI Tutor` (`ChatAI`)

Preserve the exact Groq API integration, message payload, problem/code/language context passing, and streaming/response behavior while removing all purple AI clichés:

- **Compact Context Header (`px-4 py-3 border-b border-[var(--color-border)]`):**
  - Left: `16px` cyan icon (`Sparkles` or `Bot` in `--color-accent`) + `AI Tutor` (`Inter` `14px` `600`) + quiet status dot (`var(--color-success)`) and current active language (`JavaScript` / `Java` / `C++` dynamically synced with the editor).
  - Right: Compact monospace context pill (`</> Two Sum`) + optional `Clear` button (only if chat messages exist and local message reset is safe).
- **Empty State (Before First Message):**
  - Clean centered stack (`max-w-[380px] mx-auto`):
    - Subtle `40px` bordered icon square with `var(--color-accent)` tint fill (`rgba(42, 199, 223, 0.12)`) and `1px` accent border.
    - Heading: `Stuck on an edge case?`
    - Subtitle: `Ask about your current code, time complexity, or a nudge in the right direction without spoiling the full answer.`
    - Eyebrow: `SUGGESTED PROMPTS` (`11px` `JetBrains Mono`, uppercase, muted).
    - Three clean interactive prompt cards (preserving the existing 3 quick triggers, replacing purple icons with subtle cyan/neutral icons and crisp `1px` borders that highlight on hover):
      1. `Give me a hint` (`Lightbulb` icon)
      2. `Analyze my code` (`Code2` or `Bug` icon)
      3. `Optimal approach` (`Zap` or `Gauge` icon)
- **Conversation Thread (`flex-1 overflow-y-auto px-4 py-4 space-y-4`):**
  - User messages: right-aligned compact bubble (`var(--color-surface-elevated)`, `1px solid var(--color-border)`, `8px` radius).
  - Assistant messages: left-aligned clean block with small `AI Tutor` monospace label, crisp readable prose (`Inter` `14px`, `leading-[1.65]`), and cleanly styled inline/fenced code blocks (`#0f1926` dark surface with `JetBrains Mono` `12.5px`).
  - Streaming/waiting state: subtle pulsing cyan indicator `Thinking...` (no harsh spinner jump).
- **Composer Footer (`p-3 border-t border-[var(--color-border)]`):**
  - Clean bordered input container (`var(--color-surface)`, `1px solid var(--color-border)`, transitions to `var(--color-accent)` on `:focus-within` — NO purple focus outline).
  - Auto-sizing or 2-row `<textarea>` (`placeholder="Ask anything about this problem..."`), paired with a crisp `32px x 32px` solid `--color-accent` send button (`ArrowUp` or `Send` icon with `--color-accent-fg` color, disabled when empty or waiting).
  - Quiet micro-footer (`11px` muted): `Shift + Enter for new line` on left, `AI can make mistakes. Verify generated code.` on right.

---

### Right Pane Specification (`Code`, `Testcase`, `Result`)

#### Right Tab Bar (`42px` height)

- Three tabs: `Code`, `Testcase`, `Result` (exact existing behavior).
- Active tab uses `var(--color-text)` + `2px` `--color-accent` underline.
- Optional tiny semantic dot (`6px`) on `Testcase` or `Result` after a Run or Submit completes (`--color-success` if passed/accepted, `--color-danger` if failed/error) so results are immediately visible.

#### Tab 1: `Code` (Monaco Editor)

- **Editor Toolbar (`44px` height, `px-3 border-b border-[var(--color-border)]`, `flex items-center justify-between`):**
  - Left: Segmented language switcher (`JavaScript | Java | C++`) styled consistently with the landing page's `#demo` segmented control (`var(--color-surface-elevated)` track, `1px solid var(--color-border)`, `6px` radius; active language uses crisp surface highlight + `--color-accent` indicator/text — NO purple button). Preserve exact existing language keys and boilerplate switching.
  - Right: Subtle monospace status label (`Judge0 CE`) and optional `Reset` button ONLY if initial starter code is already preserved in component state (confirm during Step 1; do not alter unsaved-code behavior unexpectedly).
- **Monaco Editor Surface (`flex-1 min-h-0 bg-[#0f1926]`):**
  - Permanently dark editor container (`theme="vs-dark"` preserved cleanly) in both Dark Mode and Light Mode so syntax highlighting stays sharp and consistent with `DESIGN.md`.
  - Do NOT alter existing Monaco `value`, `onChange`, `onMount`, or language props.

#### Tab 2: `Testcase`

- **Before Running (Idle):** Clean selector pills (`Case 1`, `Case 2`, `Case 3`, ...) showing each visible test case's `Input` and `Expected Output` in crisp bordered monospace blocks (`JetBrains Mono` `13px`), plus a quiet note: `Click Run to execute your code against visible test cases.`
- **After Running (`Run` clicked):**
  - Compact top summary bar showing overall run status (`All visible cases passed` in `--color-success`, or `Some cases failed` / `Runtime Error` in `--color-danger`) plus `tabular-nums` runtime/memory if returned by the backend.
  - Case pills display small semantic pass/fail icons (`CheckCircle2` green / `XCircle` red).
  - Selected case displays `Input`, `Your Output`, and `Expected Output` clearly side by side or stacked in monospace boxes, plus `stderr` / error output in a `--color-danger` tinted block if execution errored.
- **While Running:** Calm inline loading skeleton / status (`Running visible test cases on Judge0 CE...`) without losing code in the `Code` tab.

#### Tab 3: `Result`

- **Before Submitting (Idle):** Quiet centered empty state: `No submission result yet.` / `Click Submit to test your solution against all visible and hidden test cases.`
- **While Submitting:** Clean inline judging state (`Evaluating against hidden test cases on Judge0 CE...`).
- **After Submitting (`Submit` clicked):**
  - Prominent bordered Verdict Banner (`8px` radius, `12%` semantic tint, `25%` border tint):
    - `Accepted` (`--color-success`, `CheckCircle2` icon)
    - `Wrong Answer` / `Runtime Error` / `Compilation Error` / `Error` (`--color-danger`, `XCircle` icon)
    - `Time Limit Exceeded` (`--color-warning`, `Clock` icon)
  - Clean 3-cell metric strip (`JetBrains Mono`, `tabular-nums`, only showing fields actually returned by the backend):
    - `Test Cases` (e.g., `8 / 8`)
    - `Runtime` (e.g., `0.04 s` or `12 ms`)
    - `Memory` (e.g., `14.2 MB` or `1240 kB`)
  - Error detail / failed test case feedback block (if returned by the backend).
  - Compact footer link: `View all submissions` (switches left pane to `Submissions` tab).

#### Bottom Action Bar (`52px` height, `px-4 border-t border-[var(--color-border)]`, `flex items-center justify-between`)

- **Left:** `Console` ghost/secondary button (`Terminal` `14px` icon + `Console`) — preserves exact existing behavior of opening/toggling the `Testcase` view.
- **Right (`flex items-center gap-2.5`):**
  - **`Run` button:** Crisp secondary button (`var(--color-surface-elevated)`, `1px solid var(--color-border)`, `var(--color-text)`, `Play` `14px` icon). Shows inline `14px` spinner + `Running...` and disables while running or submitting.
  - **`Submit` button:** Primary cyan accent button (`var(--color-accent)` fill, `var(--color-accent-fg)` text, `Send` or `CloudUpload` `14px` icon — NO purple). Shows inline `14px` spinner + `Submitting...` and disables while running or submitting.

---

## 6. Whole-Page Loading and Error States

| State                                | Required Behavior                                                                                                                                                                                                                                                                  |
| :----------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Initial Problem Loading**          | Keep `AppNavbar` mounted with working `← All Problems` link. Render a clean split-pane skeleton (`ProblemWorkspaceSkeleton`) mirroring the left description skeleton and right dark editor skeleton (respecting `prefers-reduced-motion: reduce`).                                 |
| **Problem Fetch Failed / Not Found** | Keep `AppNavbar` mounted. Render a centered bordered error card (`role="alert"`, `--color-danger` accent): `Unable to load problem.` + `Check your connection or return to the problem list.` + two buttons: `Try again` (re-runs fetch) and `Back to All Problems` (`/problems`). |
| **Run / Submit Network Error**       | Exit loading state cleanly without clearing the Monaco editor code; display an inline `--color-danger` alert inside `Testcase` or `Result` with the readable error message.                                                                                                        |
| **ChatAI Network Error**             | Keep prior chat messages intact and show a calm inline error notice inside the chat pane without crashing the workspace.                                                                                                                                                           |

---

## 7. Accessibility Requirements

- **Semantic Tabs:** Both left and right tab bars use native `<button type="button">` with `role="tab"`, `aria-selected`, and keyboard focus rings (`:focus-visible` `2px solid var(--color-accent)`).
- **Accessible Controls:** `← All Problems`, theme toggle, user dropdown, language buttons, `Copy code`, `Console`, `Run`, `Submit`, video play/pause, and `ChatAI` send button all have visible labels or explicit `aria-label`s.
- **No Color-Only Status:** Every verdict (`Accepted`, `Wrong Answer`, `Error`, `TLE`) and difficulty (`easy`, `medium`, `hard`) includes text + icon/marker.
- **Contrast:** WCAG 2.1 AA across all surfaces in both Dark Mode and Light Mode.
- **Reduced Motion:** Disable skeleton pulse and smooth transitions under `prefers-reduced-motion: reduce`.

---

## 8. Must-Not-Change Preservation Checklist

1. Do NOT change any backend endpoint URL, HTTP method, query/route param, or Axios `withCredentials` behavior.
2. Do NOT rename any request body fields (for Judge0 Run, Submit, or Groq ChatAI) or response field mappings (visible test cases, starter code, solutions, Cloudinary video URL, submissions).
3. Do NOT hardcode or mock problem data, solutions, submissions, test outputs, or AI replies.
4. Do NOT break Monaco editor state, language-to-starter-code switching, or Judge0 language IDs.
5. Do NOT leave any purple/indigo DaisyUI accents (`btn-primary`, `badge-primary`, purple icons/borders) on the page.
6. Do NOT toggle DaisyUI's `data-theme` or invent a parallel design system.
7. Do NOT install new npm dependencies without explicit user approval.

---

## 9. Definition of Done

- [ ] Compact full-width `AppNavbar` workspace bar renders at top with `Nexcode`, working `← All Problems` link to `/problems`, truncated problem title, `useTheme` toggle, and role-gated user dropdown.
- [ ] Zero purple/indigo DaisyUI accents remain anywhere across `Description`, `Editorial`, `Solutions`, `Submissions`, `ChatAI`, `Code`, `Testcase`, `Result`, or action buttons.
- [ ] `Editorial` plays Cloudinary videos cleanly with cyan controls AND renders a helpful empty state with quick tab switches when no video exists.
- [ ] `Solutions` displays clean dark code blocks with working `Copy code` feedback.
- [ ] `Submissions` renders with a single heading, zero horizontal scrolling, unclipped `Code` button, `tabular-nums`, proper semantic verdict colors, and a polished code-inspection modal.
- [ ] `ChatAI` (`AI Tutor`) preserves the Groq backend integration and 3 quick prompts in Nexcode's cyan/neutral styling.
- [ ] `Code`, `Testcase`, `Result`, `Console`, `Run`, and `Submit` work end-to-end against Judge0 CE with clean loading, verdict, and error states.
- [ ] Responsive layout works cleanly at `375px`, `768px`, and `1280px` in both Dark Mode and Light Mode without losing editor code when switching panes on mobile/tablet.
- [ ] `npm run lint` and `npm run build` pass with zero errors, and `git diff` confirms zero backend endpoint or payload contract changes.
