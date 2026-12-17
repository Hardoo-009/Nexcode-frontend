# Landing Page Specification (`001-landing`)

## Page Goal and Primary Action

- **Page Goal:** Convince skeptical CS students and self-taught developers that Nexcode offers real, distraction-free DSA execution and an AI tutor that teaches rather than handing over answers.
- **Single Most Important Action:** Create a free account via `Start practicing` (routes to `/signup`) so the user enters `/problems` and runs their first solution.
- **Authenticated Visitor Behavior:** If a valid session cookie is already detected by the auth store, swap the primary CTA label to `Open problems` linking directly to `/problems` (do not force-redirect away from `/` so logged-in users can still view the landing page if they navigate there intentionally).

## Exact Section Order

| Order | Section ID | Section Name | Primary Job |
| :--- | :--- | :--- | :--- |
| 0 | `navbar` | Top Navigation Bar | Brand identity, quick jump links, and direct login/signup access. |
| 1 | `hero` | Hero + Real Product Frame | State the core value, establish Judge0 execution trust, and prove the workspace is real. |
| 2 | `features` | Core Capabilities | Detail the four real platform pillars without exaggerating unfinished features. |
| 3 | `demo` | Interactive Two Sum Demo | Let visitors click through a simulated test run, `Accepted` verdict, and Socratic AI hint without creating an account. |
| 4 | `how-it-works` | How It Works | Explain the three-step practice loop in plain terms. |
| 5 | `honest-status` | Early & Student-Built Status | Build credibility by clearly separating what works today from what is not built yet. |
| 6 | `faq` | Frequently Asked Questions | Answer five real student questions directly. |
| 7 | `final-cta` | Final Call to Action | Convert convinced readers into signed-up users. |
| 8 | `footer` | Footer | Provide clean navigation and grounded product attribution. |

---

## Section-by-Section Specification

### 0. Top Navigation Bar (`#navbar`)

- **Purpose:** Keep navigation light, predictable, and permanently accessible without competing with the hero CTA.
- **Visual Treatment:** Full-width `64px` sticky bar on `#09111b` with a `1px solid #1e2e42` bottom border. Left: `Nexcode` wordmark in `Space Grotesk` `600` (`18px`) with a small `1px` cyan square or code-bracket glyph (`#2ac7df`). Center (desktop): muted links (`Features`, `Demo`, `How it works`, `FAQ`). Right: ghost `Log in` link (`/login`) and primary `Start practicing` button (`/signup`). Mobile collapses links into a clean slide-down menu panel.

**Exact Copy:**
> Brand wordmark: Nexcode
> Nav links: Features | Demo | How it works | FAQ
> Secondary CTA (unauthenticated): Log in
> Primary CTA (unauthenticated): Start practicing
> Primary CTA (authenticated): Open problems

---

### 1. Hero Section (`#hero`)

- **Purpose:** Deliver the core value proposition in under five seconds, prove the tool executes real code across three languages, and show the actual Nexcode workspace immediately.
- **Visual Treatment:** Centered single-column header stack (`720px` max width) over the faint masked `24px` dot grid, followed below by a full-container (`1160px`) real product screenshot frame. The screenshot frame uses a `#0f1926` browser-style flat title bar (`36px` height, `1px solid #1e2e42` divider, URL pill displaying `nexcode / problems / two-sum`) wrapping an actual high-resolution dark-mode capture of Nexcode's problem detail page showing: (1) problem statement on the left, (2) Monaco editor with real code in the center/top-right, (3) visible test case results at the bottom, and (4) the streaming AI DSA assistant panel open with a real hint exchange. No floating tilt, no 3D skew, no abstract illustrations.

**Exact Headline:**
> Practice with a real judge and an AI that teaches.

**Exact Subheadline:**
> Nexcode runs your code against visible and hidden test cases, tracks every submission, and gives you a context-aware AI tutor that helps you debug instead of writing the answer for you.

**Exact CTA Labels:**
> Primary CTA: Start practicing
> Secondary CTA: Try the interactive demo

**Exact Trust Line (placed directly beneath CTAs in `JetBrains Mono` `12px` `#94a3b8` with subtle dot separators):**
> Powered by Judge0 CE  ·  JavaScript, Java, and C++  ·  No credit card required

---

### 2. Core Features (`#features`)

- **Purpose:** Map every major capability to real built functionality while being transparent about the current state of video editorials.
- **Visual Treatment:** Section eyebrow (`CAPABILITIES`), left-aligned H2 and one-sentence lead, followed by a clean `2x2` grid (`gap-6`) of `#0f1926` cards (`1px solid #1e2e42`, `8px` radius, `24px` padding). Each card contains a `16px` Lucide icon in `#2ac7df`, a `JetBrains Mono` badge/tag in the top-right corner, an H3 title, and concise body copy. Card 4 carries a warning-amber status badge (`ADMIN UPLOAD LIVE · PLAYBACK NEXT`) so users never confuse the admin upload tool with a finished student video player.

**Exact Section Eyebrow:**
> CAPABILITIES

**Exact Headline:**
> Built for focused practice, not feed scrolling.

**Exact Subheadline:**
> Every feature inside Nexcode exists to help you write, test, and understand DSA solutions faster.

**Exact Feature Cards Copy:**

1. **Card 1 (Badge: `JUDGE0 CE`)**
> Headline: Real execution on visible and hidden tests
> Body: Write code in a Monaco editor, verify your logic against visible sample inputs, and submit against hidden test suites. Judge0 CE compiles and runs your JavaScript, Java, and C++ code in isolated sandboxes.

2. **Card 2 (Badge: `STREAMING AI`)**
> Headline: An AI tutor that reads your current code
> Body: When you get stuck on a test case, open the streaming AI DSA assistant. It sees the problem statement, your editor code, and your language so it can point out edge cases or complexity bottlenecks without dumping the full solution.

3. **Card 3 (Badge: `HISTORY`)**
> Headline: Full submission history with code inspection
> Body: Every submission is stored with its verdict, runtime, memory usage, and exact code snapshot. Revisit older attempts to see what changed between a failing run and an accepted solution.

4. **Card 4 (Badge: `ADMIN UPLOAD LIVE · PLAYBACK NEXT`)**
> Headline: Admin-authored video editorials
> Body: Problem authors can already create problems and upload walkthrough videos via Cloudinary through the admin suite. The student-facing video player is currently being built and is next on the roadmap.

---

### 3. Interactive Two Sum Simulation Demo (`#demo`)

- **Purpose:** Let skeptical students experience the editor, test execution, `Accepted` verdict, and Socratic AI hint flow before signing up.
- **Visual Treatment:** Split two-column workspace container (`1160px`, `#0f1926`, `1px solid #1e2e42`, `10px` radius) styled to mirror the real Nexcode problem page. Top toolbar displays the problem title (`1. Two Sum`), an `Easy` badge (Success green), a language indicator (`JavaScript`), a clear `Front-end simulation` muted monospace tag, and action buttons (`Run`, `Submit`, `Ask AI tutor`, `Reset`).
  - **Left Panel (55% width on desktop):** Read-only syntax-highlighted Monaco-style code block showing a clean JavaScript Two Sum hash-map solution with line numbers. Below the code block sits the Test Cases & Verdict tray with tabs (`Test Cases` and `Submission Result`).
  - **Right Panel (45% width on desktop):** Interactive AI Tutor card showing a student question prompt and a simulated streaming hint response card.
  - **Front-End Simulation Logic (No API Calls):**
    1. Initial state (`idle`): Code is visible, three test cases are listed (`Case 1: [2,7,11,15], target 9`, `Case 2: [3,2,4], target 6`, `Case 3 (Hidden): [3,3], target 6`), and the AI panel shows a prompt ready to trigger.
    2. Clicking `Run` enters a `500ms` simulated running state, then marks Cases 1 and 2 as `Passed` (leaving Case 3 as `Hidden until submit`).
    3. Clicking `Submit` enters a `700ms` simulated judging state, switches to the `Submission Result` tab, marks all 3/3 test cases `Passed`, and displays an `Accepted` verdict badge (`#34d399`) with simulated telemetry (`Runtime: 12 ms (simulated)`, `Memory: 41.8 MB (simulated)`).
    4. Clicking `Ask AI tutor` simulates a `600ms` streamed response inside the AI hint card that critiques a common duplicate-index edge case (`[3, 3]`) and guides the student to check the hash map before inserting the current element, without replacing their code.
    5. Clicking `Reset` returns all panels to the initial state.

**Exact Section Eyebrow:**
> INTERACTIVE PREVIEW

**Exact Headline:**
> Try a simulated submission right here.

**Exact Subheadline:**
> No login required. Run the visible cases, submit against the hidden edge case, and see how the AI tutor gives a hint instead of a spoiler.

**Exact Simulation Notice (in demo toolbar):**
> Local browser simulation. Sign up to run real code on Judge0 CE.

**Exact Button Labels:**
> Run | Submit | Ask AI tutor | Reset

**Exact Simulated AI Student Prompt (shown in AI panel):**
> Why do I need to check the map before inserting the current number? What breaks on [3, 3] with target 6?

**Exact Simulated AI Hint Card Response:**
> Good question. Look at line 6 when nums is [3, 3] and target is 6. If you store nums[0] = 3 in the map first and then check for target - 3, the map returns index 0 twice ([0, 0]). Checking map.has(need) before map.set(nums[i], i) guarantees you only pair the current element with an earlier index. Can you trace what happens on i = 0 and i = 1 in that order?

**Exact Verdict Banner Copy (on Submit success):**
> Accepted  ·  3 / 3 test cases passed  ·  Simulated output (12 ms, 41.8 MB)

---

### 4. How It Works (`#how-it-works`)

- **Purpose:** Show the straightforward end-to-end workflow from landing on the problem list to learning from submissions.
- **Visual Treatment:** Three equal columns on desktop (`grid-cols-3`, `gap-6`) connected by subtle top border rules (`1px solid #1e2e42`) rather than bulky arrows. Each step starts with a `JetBrains Mono` step index (`01`, `02`, `03`) in `#2ac7df`, followed by a concise title and two short sentences.

**Exact Section Eyebrow:**
> WORKFLOW

**Exact Headline:**
> Three steps from blank editor to clean submission.

**Exact Subheadline:**
> Filter what you need to practice, verify your logic against real test cases, and keep a record of every attempt.

**Exact Steps Copy:**

1. **Step 01**
> Label: 01
> Headline: Pick a problem by topic or difficulty
> Body: Browse the problem list using difficulty filters, topic tags, and your solved status. Spend your study block on the exact pattern you want to drill.

2. **Step 02**
> Label: 02
> Headline: Write, test, and submit your solution
> Body: Code in the Monaco editor using JavaScript, Java, or C++. Run against visible samples while debugging, then submit to Judge0 CE to test against hidden cases.

3. **Step 03**
> Label: 03
> Headline: Unstick yourself and inspect your history
> Body: Use the streaming AI assistant for targeted hints when your logic stalls. Review past verdicts, runtimes, memory usage, and code snapshots in your submission history.

---

### 5. Early & Student-Built Honesty Section (`#honest-status`)

- **Purpose:** Address developer skepticism head-on by framing Nexcode honestly as an early, student-built platform with clear boundaries around what is live and what is still unbuilt.
- **Visual Treatment:** Full-width subtle surface card (`#0f1926`, `1px solid #1e2e42`, `8px` radius, `32px` padding) split into a left narrative column (40%) and a right two-column comparison table (60%) listing `Working today` (green check indicators) and `Not built yet` (muted dash indicators).

**Exact Section Eyebrow:**
> PROJECT STATUS

**Exact Headline:**
> Early, student-built, and honest about what works.

**Exact Subheadline:**
> Nexcode is an actively developed project built for placement prep. Here is what is live today and what we have not built yet.

**Exact Narrative Body Copy:**
> Too many practice sites hide basic execution behind bloated social feeds or promise features that do not exist yet. Nexcode starts with the core loop: a clean problem list, a real code judge, submission tracking, and an AI tutor that respects your learning process. Everything else waits until the fundamentals are solid.

**Exact Status Comparison Table Copy:**

| Working today | Not built yet |
| :--- | :--- |
| Email and password accounts with JWT auth | Google sign-in (button visible, OAuth not wired) |
| Problem filtering by difficulty, tag, and solved status | Contests, leaderboards, and daily streaks |
| Monaco editor with Judge0 CE (JS, Java, C++) | Student video editorial playback (admin upload is live) |
| Visible test runs, hidden test submissions, and history | Community discussions, public profiles, and social features |
| Context-aware streaming AI DSA assistant | Paid plans or subscription tiers |

---

### 6. FAQ Section (`#faq`)

- **Purpose:** Answer the five practical questions CS students ask before creating an account.
- **Visual Treatment:** Centered `720px` single-column accordion stack. Each row has a `1px solid #1e2e42` top/bottom divider, `18px` `Space Grotesk` question text, and a `+` icon that rotates `45deg` (`150ms`) when expanded.

**Exact Section Eyebrow:**
> FAQ

**Exact Headline:**
> Common questions.

**Exact Subheadline:**
> Straight answers about supported languages, the AI assistant, and current limitations.

**Exact Q&A Copy:**

1. **Question 1**
> Q: Which programming languages does Nexcode support?
> A: Nexcode currently supports JavaScript, Java, and C++. Code runs in isolated containers through Judge0 CE against both visible and hidden test cases.

2. **Question 2**
> Q: Will the AI assistant just write the solution for me?
> A: No. The streaming AI assistant is designed as a DSA tutor. It reads the active problem, your current editor code, and your language to point out logic bugs, edge cases, or complexity issues so you can fix the code yourself.

3. **Question 3**
> Q: Is Nexcode free to use?
> A: Yes. There are no paid tiers, paywalls, or subscriptions. Sign up with an email and password to access the problem list, Judge0 execution, submission history, and the AI assistant.

4. **Question 4**
> Q: Do you have contests, leaderboards, or daily streaks?
> A: Not right now. Nexcode focuses strictly on individual DSA practice and submission review. Contests, leaderboards, discussions, public profiles, and streaks are not built yet.

5. **Question 5**
> Q: Can I watch video editorials after solving a problem?
> A: Not yet. The admin upload workflow using Cloudinary is already built, and the student-facing video player is currently in progress.

---

### 7. Final CTA Section (`#final-cta`)

- **Purpose:** Provide one clean conversion moment after objections have been answered.
- **Visual Treatment:** Centered `720px` block inside a bordered `#0f1926` band (`1px solid #1e2e42`, `8px` radius, `48px` vertical padding). No decorative illustrations. Two side-by-side buttons on desktop, stacked on mobile.

**Exact Headline:**
> Ready to write and test real code?

**Exact Subheadline:**
> Create an account with your email and password, pick a problem, and run your first submission on Judge0 CE.

**Exact CTA Labels:**
> Primary CTA (unauthenticated): Create free account
> Secondary CTA (unauthenticated): Log in
> Primary CTA (authenticated): Go to problem list

---

### 8. Footer (`#footer`)

- **Purpose:** Close the page cleanly with functional links and grounded brand context.
- **Visual Treatment:** Full-width `#09111b` section with `1px solid #1e2e42` top border and `40px` vertical padding. Left column: `Nexcode` wordmark and one-line description. Right column: two compact link groups (`Product`: Features, Demo, How it works, FAQ; `Account`: Log in, Sign up, Problems). Bottom hairline row with copyright (`© 2026 Nexcode`) and Judge0 attribution note.

**Exact Copy:**
> Brand tagline: Focused DSA practice with Judge0 CE execution and a context-aware AI tutor.
> Bottom note: © 2026 Nexcode. Built for CS students and self-taught developers.

---

## Strict Do-Not-Claim List

The coding agent and future copy edits must NEVER claim or imply any of the following on `/`:

- Contests, weekly rounds, or timed mock interviews.
- Leaderboards, rankings, global percentiles, or ELO ratings.
- Discussion forums, solution comment threads, or community upvotes.
- Paid tiers, Pro plans, pricing tables, or "free trial" language.
- Public profiles, shareable progress cards, or recruiter visibility.
- Streaks, XP, achievement badges, or gamified heatmaps.
- Social features (friends, following, study groups).
- Working Google OAuth / "Sign in with Google" (even though the button currently renders on auth screens, it is not wired and must not be promoted).
- Playable video editorials for students (only state that admin Cloudinary uploads exist and student playback is in progress).
- Programming languages beyond JavaScript, Java, and C++ (do not mention Python, Go, Rust, or TypeScript).
- Invented statistics (do not add problem counts like "500+ problems", user counts, placement percentages, or real server latency benchmarks).

## Responsive Behavior

| Breakpoint | Layout & Interaction Rules |
| :--- | :--- |
| **Mobile (`< 768px`)** | Single-column layout throughout with `20px` side padding. Navbar hides inline links behind a keyboard-accessible hamburger button opening a full-width `#0f1926` drawer. Hero CTAs stack vertically (`w-full`). Hero product screenshot frame preserves aspect ratio (`16:10`) with clean cropping or horizontal scroll prevention. Features stack `1` column. Interactive Demo stacks vertically (Code + Test Cases on top, AI Tutor card below) with horizontal code scroll (`overflow-x-auto`) so code lines never wrap awkwardly. How It Works and Project Status columns stack `1` column. |
| **Tablet (`768px - 1023px`)** | `32px` side padding. Navbar displays inline links and CTAs in a single row. Hero CTAs sit inline. Features render in a `2x2` grid. Interactive Demo remains stacked vertically for comfortable code line width (`>= 60` characters visible without wrapping). How It Works renders in `3` columns with slightly tighter padding (`p-5`). Project Status narrative sits above a `2`-column status table. |
| **Desktop (`>= 1024px`)** | `1160px` max container width, `32px` side padding, `96px` section vertical padding. Full `2x2` Features grid, `55% / 45%` side-by-side Interactive Demo workspace, `3`-column How It Works row, and `40% / 60%` side-by-side Project Status panel. |

## UI States (Loading, Empty, Error, and Success)

| Surface / Feature | Loading State | Empty / Idle State | Error State | Success State |
| :--- | :--- | :--- | :--- | :--- |
| **Auth-Aware Navbar & Hero CTAs** | While initial auth check resolves (`isCheckingAuth`), render a neutral `132px x 40px` skeleton block in the navbar CTA slot (do not flash `Log in` then jump to `Open problems`). Keep Hero primary CTA interactive immediately as `Start practicing`. | Unauthenticated: displays `Log in` + `Start practicing`. | If auth check fails or times out, fall back silently to the unauthenticated CTA state (`Log in` + `Start practicing`) without blocking page rendering. | Authenticated: navbar and final CTA display `Open problems` linking to `/problems`. |
| **Hero Product Screenshot Frame** | Render a `16:10` `#162334` skeleton frame with subtle pulse while the PNG/WebP screenshot loads (`loading="eager"`, `fetchPriority="high"`). | Not applicable (static asset bundled in `public/` or `src/assets/`). | If the screenshot fails to load (`onError`), render a clean bordered fallback workspace preview card with text: `Nexcode workspace preview unavailable. Sign up to open the live Monaco editor.` (never show a broken image icon). | Crisp high-DPI WebP/PNG screenshot rendered with zero layout shift (`width` and `height` attributes set). |
| **Interactive Two Sum Demo (Run / Submit)** | Clicking `Run` or `Submit` disables the buttons for `500ms-700ms`, shows a minimal `14px` inline spinner and label `Running tests...` or `Judging hidden cases...`. | Initial load shows the Two Sum JS snippet, 3 unexecuted test cases (`Pending`), and muted prompt `Click Run or Submit to simulate Judge0 CE execution.` | Not triggered by network failures (100% client-side). Include an explicit `Reset` button so users can re-run cleanly at any time. | `Run` marks Cases 1 and 2 `Passed` (`#34d399`) and keeps Case 3 marked `Hidden`. `Submit` switches to the `Submission Result` tab and displays the `Accepted` banner with `3 / 3 passed` and simulated runtime/memory values. |
| **Interactive Two Sum Demo (AI Hint Card)** | Clicking `Ask AI tutor` displays a `600ms` typing/streaming state (`Reading your JavaScript code...`) or reveals text progressively word-by-word (instant reveal under `prefers-reduced-motion`). | Initial load displays the sample student question and an `Ask AI tutor` CTA button. | No network error possible (client-side simulation). | Displays the full Socratic hint card with a `Context read: Two Sum · JavaScript` monospace tag and a `Hint received` state so the button switches to `Replay hint`. |