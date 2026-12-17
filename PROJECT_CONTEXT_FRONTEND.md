# PROJECT_CONTEXT_FRONTEND.md — Nexcode Frontend Handoff

## Frontend Handoff Brief (60-Second Read)

**What it is:** Nexcode (branded `Leetcode`/`LeetCode` in active UI views, `NEXCODE` in unused template assets and `README.md`) is a React 19 single-page coding practice platform with an embedded Monaco IDE, multi-language code execution (JavaScript, Java, C++), a streaming AI DSA assistant, and an admin suite for problem authoring and direct-to-Cloudinary video uploads.

| Dimension | Current State |
| :--- | :--- |
| **Stack** | React `19.2.8`, Vite `8.2.0`, React Router `7.18.2`, Redux Toolkit `2.12.0`, Axios `1.22.0` |
| **Styling** | Tailwind CSS `4.3.3` (`@tailwindcss/vite`) + DaisyUI `5.7.17`, `lucide-react` `1.31.0` |
| **Language / Tests** | Plain JavaScript (JSX) — **no TypeScript**, **no test suite**, ESLint `10.8.0` passes (`npm run lint`) |
| **State & Auth** | Single Redux slice (`src/authSlice.js`) for cookie-based auth (`/user/check`); all other state is local `useState`/`useRef` |
| **API Client** | `src/utils/axiosClient.js` hardcodes `baseURL: 'http://localhost:4444/'` with `withCredentials: true` |
| **Key Entry Points** | `src/main.jsx` → `src/App.jsx` → `src/pages/*` & `src/components/*` |

**Critical Gotchas for Incoming Developers / AI Agents:**
1. **Case-sensitive import bug:** `src/pages/ProblemPage.jsx` imports `../components/chatAi` while the file is `src/components/ChatAi.jsx` (works on Windows, breaks on Linux builds).
2. **Duplicate `AdminPanel.jsx`:** `src/components/AdminPanel.jsx` is routed; `src/pages/AdminPanel.jsx` is unused dead code with different language enums.
3. **Broken/Incomplete Flows:** `/admin/update` renders the *Create* form (`AdminPanel`); Google OAuth (`Login.jsx`) only `console.log`s the token; `Login`/`Signup` never render Redux `auth.error`; Problem `Editorial` tab is a hardcoded placeholder string; `ProblemPage.jsx` has no auth guard.
4. **Unused Design System:** `src/templete.css` and `src/assets/xsignup.jsx` contain an unreferenced `--nc-*` dark design system and `NexcodeLogo.jsx` is unused.

---

## 1. PROJECT SNAPSHOT

### Purpose & User Journeys
- **Authentication:** Users register (`/signup`) or log in (`/login`) with email/password; a Google OAuth button is rendered on `/login` but not wired to the backend.
- **Problem Discovery (`/`):** Authenticated users browse problems, filter by status (`all`/`solved`), difficulty (`easy`/`medium`/`hard`), and tag (`array`/`linkedList`/`graph`/`dp`), and see solved badges.
- **Problem Solving (`/problem/:problemId`):** Users read problem descriptions and visible examples, write code in Monaco Editor (`javascript`, `java`, `cpp`), run against sample test cases, submit for full judge evaluation, inspect submission history, view reference solutions, and chat with a streaming AI DSA assistant (`ChatAi`).
- **Admin Management (`/admin/*`):** Admin users (`user.role === 'admin'`) access a hub (`/admin`) to create problems (`/admin/create`), delete problems (`/admin/delete`), and upload/delete editorial videos via Cloudinary (`/admin/video`, `/admin/upload/:problemId`).

### Tech Stack & Versions
From `package.json`:
- **Framework / UI:** `react` (`^19.2.8`), `react-dom` (`^19.2.8`)
- **Language:** JavaScript (ES Modules, `"type": "module"`, `.js`/`.jsx`). `@types/react` (`^19.2.17`) and `@types/react-dom` (`^19.2.3`) are in `devDependencies` only; TypeScript is not configured.
- **Build Tool:** `vite` (`^8.2.0`), `@vitejs/plugin-react` (`^6.0.4`)
- **Package Manager:** `npm` (`package-lock.json` present)
- **Routing:** `react-router` (`^7.18.2`)
- **State Management:** `@reduxjs/toolkit` (`^2.12.0`), `react-redux` (`^9.3.0`)
- **HTTP Client:** `axios` (`^1.22.0`)
- **Forms & Validation:** `react-hook-form` (`^7.85.0`), `zod` (`^4.4.3`), `@hookform/resolvers` (`^5.9.1`)
- **Editor & Markdown:** `@monaco-editor/react` (`^4.7.0`), `react-markdown` (`^10.1.0`), `remark-gfm` (`^4.0.1`), `react-syntax-highlighter` (`^16.1.2`)
- **Styling & Icons:** `tailwindcss` (`^4.3.3`), `@tailwindcss/vite` (`^4.3.3`), `daisyui` (`^5.7.17`), `lucide-react` (`^1.31.0`)
- **OAuth:** `@react-oauth/google` (`^0.13.5`)
- **Linting:** `eslint` (`^10.8.0`), `@eslint/js` (`^10.0.1`), `eslint-plugin-react-hooks` (`^7.1.1`), `eslint-plugin-react-refresh` (`^0.5.3`)

### Folder Structure
| Path | Purpose |
| :--- | :--- |
| `public/` | Static assets (`favicon.svg`, `icons.svg`) |
| `src/assets/` | Brand/template images (`hero.png`, `nexcode-*.png`, `react.svg`, `vite.svg`) and unused draft `xsignup.jsx` |
| `src/components/` | Feature & admin components (`AdminPanel.jsx`, `AdminDelete.jsx`, `AdminVideo.jsx`, `AdminUpload.jsx`, `ChatAi.jsx`, `SubmissionHistory.jsx`, `NexcodeLogo.jsx`) |
| `src/components/ai/` | AI chat subcomponents (`ChatMessage.jsx`, `CodeBlock.jsx`, `TypingIndicator.jsx`) |
| `src/pages/` | Top-level route views (`Homepage.jsx`, `Login.jsx`, `Signup.jsx`, `ProblemPage.jsx`, `Admin.jsx`, and unused `AdminPanel.jsx`) |
| `src/store/` | Redux store configuration (`store.js`) |
| `src/utils/` | Shared Axios client (`axiosClient.js`) |
| `src/` | Root entry (`main.jsx`, `App.jsx`, `authSlice.js`, `index.css`, `App.css`, `templete.css`) |

### Commands
| Command | Action | Source |
| :--- | :--- | :--- |
| `npm install` | Install dependencies | `package.json` |
| `npm run dev` | Start Vite dev server (default `http://localhost:5173`) | `package.json` |
| `npm run build` | Production bundle to `dist/` | `package.json` |
| `npm run preview` | Preview production build locally | `package.json` |
| `npm run lint` | Run ESLint across all `.js`/`.jsx` files | `package.json` |
| Typecheck | **Not found** (no `tsconfig.json` or `typecheck` script) | — |
| Test | **Not found** (no test runner or test files) | — |

### Environment Variables
| Variable | Purpose | Where Used |
| :--- | :--- | :--- |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID passed to `<GoogleOAuthProvider>` | `src/main.jsx`, `.env` |
| `VITE_API_BASE_URL` | Documented in `README.md` only; **not actually read** in `src/utils/axiosClient.js` | `README.md` |

---

## 2. ARCHITECTURE

- **Routing:** Client-side routing via `BrowserRouter` (`src/main.jsx`) and flat `<Routes>` in `src/App.jsx` (no nested `<Outlet>` layouts).
- **State Management:**
  - **Global (Redux Toolkit):** `src/store/store.js` mounts only `auth: authReducer` (`src/authSlice.js`), tracking `{ user, isAuthenticated, loading, error }` via four thunks (`registerUser`, `loginUser`, `checkAuth`, `logoutUser`).
  - **Local:** Every other piece of state (problems list, solved IDs, filters, Monaco code buffer, run/submit results, AI messages, upload progress) lives in component `useState`/`useRef`.
  - **Server State / Caching:** **Not found** (no React Query, SWR, or RTK Query; components re-fetch on mount).
- **Data Fetching & API Client:**
  - `src/utils/axiosClient.js` creates an Axios instance with `baseURL: 'http://localhost:4444/'`, `withCredentials: true`, and `Content-Type: application/json`.
  - **Exceptions:** `src/components/ChatAi.jsx` uses native `fetch(..., { credentials: 'include' })` to stream `response.body.getReader()`; `src/components/AdminUpload.jsx` uses raw `axios.post(upload_url, formData)` for direct Cloudinary uploads.
- **Authentication Handling:**
  - Cookie/session-based auth. `App.jsx` dispatches `checkAuth()` (`GET /user/check`) on mount and renders a full-screen spinner while `state.auth.loading` is `true`.
  - Route protection is inline in `App.jsx` (`isAuthenticated ? ... : <Navigate ... />` and `isAuthenticated && user?.role === 'admin'`).
- **Error Boundaries, Suspense & Lazy Loading:** **Not found.** No `ErrorBoundary`, no `React.lazy()`, and no `<Suspense>` wrappers exist. All routes are statically imported in `src/App.jsx`.
- **Key Architectural Decisions & Technical Debt:**
  - **Auth loading blocks entire app:** While `state.auth.loading` is true (including during `loginUser` / `registerUser` submissions), `App.jsx` unmounts `<Routes>` and shows a global spinner, resetting form state on failed login/signup.
  - **Hardcoded backend URL:** `axiosClient.js` hardcodes `http://localhost:4444/` instead of reading `import.meta.env.VITE_API_BASE_URL`.
  - **Schema/Enum drift:** `components/AdminPanel.jsx` uses `'C++' | 'Java' | 'JavaScript'`, `pages/AdminPanel.jsx` uses `'cpp' | 'java' | 'javaScript'`, and `ProblemPage.jsx` uses `'cpp' | 'java' | 'javascript'`.

---

## 3. ROUTES AND PAGES

| Route | Page Component | Purpose | Auth Required | Main API Calls | File |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `Homepage` | Browse & filter problems, user menu, logout | Yes (else `/signup`) | `GET /problem/getallproblem`, `GET /problem/problemsolvedbyuser`, `POST /user/logout` | `src/pages/Homepage.jsx` |
| `/login` | `Login` | Email/password login & non-wired Google OAuth button | No (redirects `/` if authed) | `POST /user/login` | `src/pages/Login.jsx` |
| `/signup` | `Signup` | User registration form | No (redirects `/` if authed) | `POST /user/register` | `src/pages/Signup.jsx` |
| `/problem/:problemId` | `ProblemPage` | Dual-pane IDE, run/submit judge, history, AI chat | **None enforced in `App.jsx`** | `GET /problem/problemById/:id`, `POST /submission/run/:id`, `POST /submission/submit/:id`, `GET /problem/submittedproblem/:id`, `POST /ai/chat` | `src/pages/ProblemPage.jsx` |
| `/admin` | `Admin` | Admin dashboard cards linking to sub-tools | Yes + `role === 'admin'` | None | `src/pages/Admin.jsx` |
| `/admin/create` | `AdminPanel` | Create problem with test cases & starter/reference code | Yes + `role === 'admin'` | `POST /problem/create` | `src/components/AdminPanel.jsx` |
| `/admin/update` | `AdminPanel` | Intended for update, but renders create form | Yes + `role === 'admin'` | `POST /problem/create` | `src/components/AdminPanel.jsx` |
| `/admin/delete` | `AdminDelete` | Table of problems with delete action | Yes + `role === 'admin'` | `GET /problem/getallproblem`, `DELETE /problem/delete/:id` | `src/components/AdminDelete.jsx` |
| `/admin/video` | `AdminVideo` | Table of problems with Upload link & Delete video action | Yes + `role === 'admin'` | `GET /problem/getAllProblem`, `DELETE /video/delete/:id` | `src/components/AdminVideo.jsx` |
| `/admin/upload/:problemId` | `AdminUpload` | Signed direct-to-Cloudinary video upload | Yes + `role === 'admin'` | `GET /video/create/:problemId`, `POST <cloudinary upload_url>`, `POST /video/save` | `src/components/AdminUpload.jsx` |

*(No catch-all `*` / 404 route exists in `src/App.jsx`.)*

---

## 4. COMPONENT INVENTORY

### Active Components
- **`ChatAi`** (`src/components/ChatAi.jsx`): Streaming AI DSA co-pilot embedded in `ProblemPage.jsx`. Includes suggested prompt chips, `requestAnimationFrame` typewriter reveal (18 chars/sec), smart auto-scroll (`isAtBottomRef`), copy, regenerate, and local-only thumbs up/down feedback.
- **`ChatMessage`** (`src/components/ai/ChatMessage.jsx`): Renders user, error, and AI markdown messages using `react-markdown` + `remark-gfm`, delegating fenced code blocks to `CodeBlock`.
- **`CodeBlock`** (`src/components/ai/CodeBlock.jsx`): Prism (`oneDark`) syntax highlighter with Copy and "Apply" (`onApplyCode` → `editorRef.current.setValue()`) buttons.
- **`TypingIndicator`** (`src/components/ai/TypingIndicator.jsx`): 3-dot animated pulse indicator using `.typing-dot` from `src/index.css`.
- **`SubmissionHistory`** (`src/components/SubmissionHistory.jsx`): Fetches and tabulates past submissions for `problemId`, with a DaisyUI modal (`modal-open`) to inspect submitted code and error messages.
- **`AdminPanel`** (`src/components/AdminPanel.jsx`): Multi-section React Hook Form + Zod + `useFieldArray` problem creation form.
- **`AdminDelete`** (`src/components/AdminDelete.jsx`): Problem table with `window.confirm` deletion.
- **`AdminVideo`** (`src/components/AdminVideo.jsx`): Problem table with Upload `<NavLink>` and video delete button.
- **`AdminUpload`** (`src/components/AdminUpload.jsx`): File input (`<100MB`, `video/*`), progress bar, and 3-step signed Cloudinary upload workflow.

### Duplicated, Coupled, Unfinished, or Unused Components
- **Duplicated:**
  - `src/pages/AdminPanel.jsx` vs `src/components/AdminPanel.jsx` (nearly identical 300-line forms; `src/pages/AdminPanel.jsx` is unused).
  - `AdminDelete.jsx` and `AdminVideo.jsx` duplicate problem-fetching, loading/error states, and table markup.
  - Password visibility toggle SVG markup is duplicated verbatim in `Login.jsx` and `Signup.jsx`.
- **Overly Coupled:** `ProblemPage.jsx` (562 lines) tightly couples Monaco editor ref management, judge run/submit state, left/right tab switching, and `ChatAi` prop drilling.
- **Unfinished:**
  - `ProblemPage.jsx` Editorial tab (`'Editorial is here for the problem'`).
  - `/admin/update` route (points to `AdminPanel` create form).
  - `Login.jsx` Google OAuth handler (logs token to console only).
- **Unused Files:** `src/pages/AdminPanel.jsx`, `src/components/NexcodeLogo.jsx`, `src/assets/xsignup.jsx`, `src/templete.css`, `src/App.css`, `src/assets/hero.png`, `src/assets/nexcode-logo-dark.png`, `src/assets/nexcode-logo-transparent.png`, `src/assets/nexcode-mark.png`, `src/assets/react.svg`, `src/assets/vite.svg`.

---

## 5. DESIGN SYSTEM

- **Styling Approach:** Tailwind CSS v4 (`@import 'tailwindcss';`) + DaisyUI v5 (`@plugin "daisyui";`) in `src/index.css`.
- **Color Palette & Tokens:**
  - Active pages rely entirely on DaisyUI semantic classes (`bg-base-100`, `bg-base-200`, `bg-base-300`, `btn-primary`, `badge-success`, `badge-warning`, `badge-error`, `alert-error`).
  - Hardcoded hex colors appear in `CodeBlock.jsx` (`#171923`, `#202431`), `AdminVideo.jsx` (`bg-blue-600`), `SubmissionHistory.jsx` (`bg-gray-900 text-gray-100`), and `ProblemPage.jsx` (`text-green-500`, `text-yellow-500`, `text-red-500`, `text-green-600`, `text-red-600`).
  - `src/templete.css` defines a complete custom dark theme (`--nc-bg: #09111b`, `--nc-accent: #2ac7df`, `--nc-radius: 11px`, `Inter` + `JetBrains Mono`), but **is not imported anywhere**.
- **Typography, Spacing, Radius, Shadows, Breakpoints:**
  - No custom Tailwind theme config; relies on Tailwind/DaisyUI defaults (`sm:`, `md:`, `lg:`).
  - `CodeBlock.jsx` explicitly sets `JetBrains Mono, Fira Code, monospace` without a font import in `index.html`.
- **Dark / Light Mode:** No theme switcher or `data-theme` attribute in `index.html`; DaisyUI defaults to system preference while Monaco (`theme="vs-dark"`) and `CodeBlock` (`oneDark`) are permanently dark.
- **Inconsistencies:**
  - Difficulty badge colors use `badge-success/warning/error` in `Homepage.jsx` and `AdminDelete.jsx`, but `text-green-500/yellow-500/red-500` with `badge-outline` in `ProblemPage.jsx`.
  - `AdminDelete.jsx` and `AdminVideo.jsx` check `problem.difficulty === 'Easy'` (title-case) while `Homepage.jsx` and `AdminPanel.jsx` use lowercase (`'easy'`, `'medium'`, `'hard'`), causing Easy/Medium problems to render with `badge-error` in admin tables.

---

## 6. UI STATES

| Area | Loading State | Empty State | Error State | Success / Confirmation | Interactive States |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **App Boot (`App.jsx`)** | Full-screen DaisyUI `loading-lg` spinner | N/A | None | Renders `<Routes>` | N/A |
| **Auth (`Login.jsx`, `Signup.jsx`)** | Button disabled + spinner/text | N/A | Zod field errors shown; **Redux `auth.error` is NOT displayed** | Redirects to `/` | Focus/hover via DaisyUI; password toggle has `aria-label` |
| **Homepage (`Homepage.jsx`)** | **Missing** (no loading indicator while fetching problems) | **Missing** (renders blank grid if `filteredProblems` is empty) | `console.error` only (**no UI error**) | Solved badge on solved cards | Filter `<select>`s; **no active/empty-filter reset** |
| **ProblemPage (`ProblemPage.jsx`)** | Full-screen spinner on initial load; button `loading` + `disabled` on Run/Submit | Prompts shown in `testcase`/`result`/`solutions` when empty | Run error sets `{ success: false, error }` (**crashes because `runResult.testCases.map` assumes array**); Submit error sets `null` (**silent failure**) | `alert-success` banner for Run/Submit | Tab active states; **Run/Submit errors not cleared on language switch** |
| **SubmissionHistory** | Centered `loading-lg` spinner | `alert-info` ("No submissions found") | `alert-error` banner | Modal displays submission details | Modal open/close button |
| **ChatAi (`ChatAi.jsx`)** | `TypingIndicator` + submit button spinner + disabled textarea | Welcome screen with 3 suggested prompts | Inline `role: 'error'` bubble | Copy "Copied" state (1.8s), thumbs up/down highlight | Disabled buttons during `loading` |
| **Admin (`Delete`, `Video`, `Upload`, `Panel`)** | Spinner in `Delete`/`Video`; progress bar in `Upload`; **missing in `AdminPanel`** | **Missing** empty table state in `Delete`/`Video` | `alert-error` in `Delete`/`Video` (**`AdminVideo` crashes on string error `error.response.data.error`**); `alert()` in `AdminPanel` | `alert()` in `AdminPanel`; `alert-success` in `AdminUpload` | `window.confirm` before delete |

---

## 7. API INTEGRATION

| Frontend Feature | Endpoint Used | Request Shape | Response Shape (Expected by Client) | Error Handling | File |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Session Check** | `GET /user/check` | Cookie | `{ user }` | `rejectWithValue` in Redux (not shown in UI) | `src/authSlice.js` |
| **Register** | `POST /user/register` | `{ firstName, emailId, password }` | `{ user }` | `rejectWithValue` in Redux (**not shown in `Signup.jsx`**) | `src/authSlice.js` |
| **Login** | `POST /user/login` | `{ emailId, password }` | `{ user }` | `rejectWithValue` in Redux (**not shown in `Login.jsx`**) | `src/authSlice.js` |
| **Logout** | `POST /user/logout` | Cookie | `null` | `rejectWithValue` in Redux | `src/authSlice.js` |
| **List Problems** | `GET /problem/getallproblem` (and `/problem/getAllProblem` in `AdminVideo.jsx`) | None | `{ getProblem: Problem[] }` | `console.error` (`Homepage`) / `setError` (`AdminDelete`, `AdminVideo`) | `src/pages/Homepage.jsx`, `src/components/AdminDelete.jsx`, `src/components/AdminVideo.jsx` |
| **Solved Problems** | `GET /problem/problemsolvedbyuser` | Cookie | `Array<{ _id, ... }>` | `console.error` only | `src/pages/Homepage.jsx` |
| **Problem Detail** | `GET /problem/problemById/:id` | URL param | `{ title, description, difficulty, tags, visibleTestCases, starterCode, referenceSolution }` | `console.error` only | `src/pages/ProblemPage.jsx` |
| **Run Code** | `POST /submission/run/:id` | `{ code, language }` | `{ success, runtime, memory, testCases: [{ stdin, expected_output, stdout, status_id }] }` | Sets `{ success: false, error }` (crashes `.map`) | `src/pages/ProblemPage.jsx` |
| **Submit Code** | `POST /submission/submit/:id` | `{ code, language }` | `{ accepted, passedTestCases, totalTestCases, runtime, memory, error }` | Sets `submitResult(null)` silently | `src/pages/ProblemPage.jsx` |
| **Submission History** | `GET /problem/submittedproblem/:id` | URL param | `{ submissions: [{ _id, language, status, runtime, memory, testCasesPassed, testCasesTotal, createdAt, code, errorMessage }] }` | `alert-error` | `src/components/SubmissionHistory.jsx` |
| **AI Assistant** | `POST /ai/chat` (via `fetch`) | `{ messages, title, description, testCases, startCode, userCode, language }` | Streamed `text/plain` | Inline error message bubble | `src/components/ChatAi.jsx` |
| **Create Problem** | `POST /problem/create` | `{ title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution }` | `200/201` | `window.alert` | `src/components/AdminPanel.jsx` |
| **Delete Problem** | `DELETE /problem/delete/:id` | URL param | `200` | `setError('Failed to delete problem')` | `src/components/AdminDelete.jsx` |
| **Get Upload Signature** | `GET /video/create/:problemId` | URL param | `{ signature, timestamp, public_id, api_key, upload_url }` | `setError('root', ...)` | `src/components/AdminUpload.jsx` |
| **Cloudinary Upload** | `POST <upload_url>` | `FormData` (`file`, `signature`, `timestamp`, `public_id`, `api_key`) | `{ public_id, secure_url, duration }` | `setError('root', ...)` | `src/components/AdminUpload.jsx` |
| **Save Video Meta** | `POST /video/save` | `{ problemId, cloudinaryPublicId, secureUrl, duration }` | `{ videoSolution: { duration, uploadedAt } }` | `setError('root', ...)` | `src/components/AdminUpload.jsx` |
| **Delete Video** | `DELETE /video/delete/:id` | URL param | `200` | `setError(err)` | `src/components/AdminVideo.jsx` |

**Mocked / Placeholder / Unconnected:**
- `ProblemPage.jsx` Editorial tab renders hardcoded `'Editorial is here for the problem'`.
- `Login.jsx` Google OAuth does not call any backend endpoint.

---

## 8. CODE QUALITY

- **TypeScript:** Not used (plain JS/JSX).
- **Linting:** `eslint.config.js` uses `@eslint/js`, `react-hooks`, and `react-refresh`. `npm run lint` passes with 0 errors, though `ProblemPage.jsx`, `AdminDelete.jsx`, and `AdminVideo.jsx` suppress `react-hooks/set-state-in-effect` with `eslint-disable-next-line`.
- **Testing:** **Not found** (0% coverage; no test framework installed).
- **Dead Code & Console Logs:**
  - Unused files: `src/pages/AdminPanel.jsx`, `src/assets/xsignup.jsx`, `src/templete.css`, `src/App.css`, `src/components/NexcodeLogo.jsx`.
  - Stray `console.log` statements in `src/authSlice.js`, `src/pages/Login.jsx`, `src/components/ChatAi.jsx`, `src/components/AdminVideo.jsx`, `src/pages/AdminPanel.jsx`.
- **Accessibility Issues:**
  - `Homepage.jsx` filter `<select>` elements lack `<label>` or `aria-label`.
  - `SubmissionHistory.jsx` modal lacks Escape-key handling, focus trap, and `role="dialog"` / `aria-modal="true"`.
  - `AdminDelete.jsx` and `AdminVideo.jsx` use `<th>` for row index numbers without `scope="row"`, and `AdminVideo.jsx` has 6 `<td>` columns under 5 `<th>` headers.
  - `Login.jsx` and `Signup.jsx` `<label>` elements are not linked to `<input>` via `htmlFor`/`id`.
- **Performance Issues:**
  - No route-level code splitting (`Monaco Editor` and `react-syntax-highlighter` are bundled into the main chunk).
  - `ProblemPage.jsx` passes `code` (updated on every keystroke) to `ChatAi` and includes `selectedLanguage` in the `fetchProblem` `useEffect` dependency array—meaning **switching languages re-fetches the entire problem from the backend**!
  - `ChatAi.jsx` runs a `requestAnimationFrame` loop continuously even when idle.

---

## 9. UX AUDIT

1. **Visual Hierarchy & Consistency:** Branding switches between `Leetcode`/`LeetCode` in active pages and `NEXCODE` in `index.html`/assets. `Admin.jsx` has a polished card grid, whereas `AdminDelete.jsx` and `AdminVideo.jsx` lack navigation breadcrumbs or a "Back to Admin" button.
2. **Navigation & IA:** `ProblemPage.jsx` has **no top navbar**—users have no UI link back to `/` (Home) or `/admin` from the problem-solving screen. `Admin` subpages also lack a persistent header/back link.
3. **Spacing, Typography & Color:** `ProblemPage.jsx` uses hardcoded `text-green-500`/`text-yellow-500`/`text-red-500` on `badge-outline` while `Homepage.jsx` uses `badge-success/warning/error`. `AdminVideo.jsx` uses raw `bg-blue-600` without `btn-sm` sizing, mismatching the adjacent `btn-sm btn-error` Delete button.
4. **Responsive Behavior:** `ProblemPage.jsx` hardcodes `h-screen flex` with `w-1/2` left and right panels—completely unusable on mobile/tablet viewports (no stacking or mobile pane switcher). `Login.jsx`/`Signup.jsx` use fixed `w-96` cards (`p-4` container helps on 375px+ screens).
5. **Code Editor & Problem-Solving Usability:**
   - Switching languages in `ProblemPage.jsx` re-fetches `/problem/problemById/:id` and overwrites unsaved code in the other language.
   - Users cannot resize the 50/50 split panes.
   - `ChatAi` suggested prompts only populate the textarea (`setValue`) instead of submitting or giving clear visual feedback that the input was filled.

**Top 5 High-Impact UX Improvements:**
1. Add a compact top bar to `ProblemPage.jsx` with a back-to-problems link and responsive pane stacking/toggling on `< lg` screens (`src/pages/ProblemPage.jsx`).
2. Fix `ProblemPage.jsx` language switching so it does not re-fetch the problem API and preserves per-language code drafts (`src/pages/ProblemPage.jsx`).
3. Display Redux `auth.error` alerts in `Login.jsx` and `Signup.jsx` and avoid unmounting `<Routes>` during form submission (`src/App.jsx`, `src/pages/Login.jsx`, `src/pages/Signup.jsx`).
4. Add loading skeletons, empty-filter states, and error banners to `Homepage.jsx` (`src/pages/Homepage.jsx`).
5. Add a persistent Admin navbar/breadcrumb across `/admin/*` pages (`src/pages/Admin.jsx`, `src/components/AdminPanel.jsx`, `src/components/AdminDelete.jsx`, `src/components/AdminVideo.jsx`, `src/components/AdminUpload.jsx`).

---

## 10. FEATURE GAPS

- **Visible in UI, Not Connected to Backend:**
  - Google Sign-In button in `src/pages/Login.jsx` (`handleGoogleSuccess` only logs to console).
  - `/admin/update` route in `src/App.jsx` & `src/pages/Admin.jsx` (renders `AdminPanel` create form instead of fetching and updating an existing problem).
  - Editorial tab in `src/pages/ProblemPage.jsx` (hardcoded `'Editorial is here for the problem'` instead of playing uploaded Cloudinary video solutions).
  - Thumbs up/down feedback buttons in `src/components/ChatAi.jsx` (local state only, no API call).
- **Backend Endpoints Referenced in Code/Docs Without Full Frontend Support:**
  - Video solution playback for regular users on `ProblemPage.jsx` (admin upload/delete exists, user playback is missing).
  - `VITE_API_BASE_URL` env var documented in `README.md` is ignored by `src/utils/axiosClient.js`.
- **Incomplete / Placeholder Screens:**
  - `ProblemPage.jsx` Editorial tab.
  - `/admin/update` flow.

---

## 11. AI ASSISTANT RULES

### Rules for AI Assistants
- **Component & Naming Conventions:**
  - Functional components with hooks; PascalCase filenames in `src/pages/` and `src/components/` (exception: `src/components/ai/`).
  - **Always match exact filename casing** in imports (e.g., `../components/ChatAi`, never `../components/chatAi`).
- **Styling Conventions & Forbidden Patterns:**
  - Use Tailwind CSS v4 utilities and DaisyUI v5 semantic classes (`bg-base-100`, `btn-primary`, `badge-*`, `alert-*`).
  - Do **not** import or mix `src/templete.css` (`.nc-*` classes) into active DaisyUI pages unless performing a full theme migration.
  - Do **not** hardcode `http://localhost:4444` in components; use `src/utils/axiosClient.js`.
- **Verification Commands:**
  - Run `npm run lint` after every code change.
  - Run `npm run build` to verify Vite bundling succeeds.
- **Files That Should Not Be Edited Casually:**
  - `src/utils/axiosClient.js` (shared by all API calls; `withCredentials: true` is required for cookie auth).
  - `src/authSlice.js` & `src/App.jsx` (controls global auth gating and admin RBAC).
- **Common Mistakes an AI Agent Is Likely to Make Here:**
  - Editing `src/pages/AdminPanel.jsx` instead of the active `src/components/AdminPanel.jsx`.
  - Using inconsistent language keys (`'C++'`/`'JavaScript'` vs `'cpp'`/`'javascript'`) or difficulty casing (`'Easy'` vs `'easy'`).
  - Adding `auth.loading` side effects without realizing `App.jsx` unmounts `<Routes>` whenever `state.auth.loading` is `true`.
- **Definition of Done for a Typical UI Feature:**
  - Loading, empty, error, and success states are all handled in the UI.
  - Works on mobile (`<640px`) and desktop (`>=1024px`).
  - Uses `axiosClient` and exact backend endpoint casing.
  - `npm run lint` and `npm run build` pass with zero errors.

---

## 12. NEXT STEPS (Top 10 Ranked by Impact-to-Effort)

| Rank | Improvement | Impact | Effort | Files Likely Affected |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Fix case-sensitive `ChatAi` import** (`../components/ChatAi`) so Linux/CI builds don't fail | High | Trivial | `src/pages/ProblemPage.jsx` |
| 2 | **Fix crash bugs in `ProblemPage` & `AdminVideo`**: guard `runResult.testCases` on error, surface submit errors, fix `AdminVideo` string error crash & `/problem/getallproblem` casing | High | Low | `src/pages/ProblemPage.jsx`, `src/components/AdminVideo.jsx` |
| 3 | **Display Redux `auth.error` in `Login`/`Signup`** and separate initial `checkingAuth` state from form `submitting` state in `authSlice.js` so `App.jsx` doesn't unmount forms | High | Low | `src/authSlice.js`, `src/App.jsx`, `src/pages/Login.jsx`, `src/pages/Signup.jsx` |
| 4 | **Stop re-fetching problem on language change** in `ProblemPage.jsx` (remove `selectedLanguage` from `fetchProblem` deps) and preserve per-language code state | High | Low | `src/pages/ProblemPage.jsx` |
| 5 | **Use `import.meta.env.VITE_API_BASE_URL`** with `http://localhost:4444/` fallback in `axiosClient.js` | Medium | Trivial | `src/utils/axiosClient.js`, `.env` |
| 6 | **Add auth guard to `/problem/:problemId`** and a catch-all `*` 404/redirect route in `App.jsx` | Medium | Trivial | `src/App.jsx` |
| 7 | **Standardize difficulty & language enums** across `Homepage`, `ProblemPage`, `AdminPanel`, `AdminDelete`, and `AdminVideo` | Medium | Low | `src/components/AdminPanel.jsx`, `src/components/AdminDelete.jsx`, `src/components/AdminVideo.jsx`, `src/pages/ProblemPage.jsx` |
| 8 | **Remove dead/duplicate files** (`src/pages/AdminPanel.jsx`, `src/assets/xsignup.jsx`, `src/templete.css`, `src/App.css`) and stray `console.log`s | Medium | Low | `src/pages/AdminPanel.jsx`, `src/assets/xsignup.jsx`, `src/templete.css`, `src/App.css` |
| 9 | **Add loading, empty, and error UI states** to `Homepage.jsx` and responsive stacking + top nav bar to `ProblemPage.jsx` | High | Medium | `src/pages/Homepage.jsx`, `src/pages/ProblemPage.jsx` |
| 10 | **Implement route-level lazy loading (`React.lazy` + `Suspense`) and an `ErrorBoundary`**, especially for heavy `ProblemPage` (Monaco + Prism) | Medium | Medium | `src/App.jsx`, new `src/components/ErrorBoundary.jsx` |
