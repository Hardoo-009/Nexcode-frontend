# Nexcode Frontend Implementation Plan

This plan covers the completed Phase 1 public landing page and Phase 2 authentication redesign (`/login` and `/signup`). Paths assume the standalone frontend workspace root (`src/...`, `index.html`, `DESIGN.md`).

---

## Phase 1: Public Landing Page (Completed)

- **Steps 1 to 3 (Completed):** Configured Tailwind CSS v4 design tokens, `Space Grotesk` / `Inter` / `JetBrains Mono` typography, shared landing UI primitives (`Container`, `Section`, `Button`, `Badge`, `Reveal`), and moved the authenticated problem list from `/` to `/problems` while mounting `LandingPage` at `/`.
- **Steps 4 to 6 (Completed + Refined):** Built `LandingNavbar`, refactored `HeroSection` into a 50/50 split with the minimal auto-looping C++ `HeroCodePreview` window, and built the 2x2 `FeaturesSection` with the honest `ADMIN UPLOAD LIVE · PLAYBACK NEXT` badge.
- **Steps 7 to 9 (Completed + Refined):** Built the client-side `InteractiveDemoSection` upgraded with unified macOS window chrome, `C++ | Java | JS` language switcher (`C++` default), AI-linked line highlighting, and `<kbd>` shortcut hints; built `HowItWorksSection` and the `ProjectStatusSection` honesty table.
- **Steps 10 to 12 (Completed + Refined):** Built `FaqSection`, `FinalCtaSection`, and `LandingFooter`; added fluid Light + Dark mode via `data-nexcode-theme` and `useTheme`; applied the modern visual polish pass (bookended `.bg-dot-grid`, scroll-reactive navbar border, muted-to-color macOS dots, `tabular-nums`, `::selection`); synced `DESIGN.md` with the live codebase.

---

## Phase 2: Authentication Redesign (`/login` and `/signup`)

Execute these steps strictly in order so the app stays runnable and connected to the live backend after every step.

### Step 1: Audit Current Login, Signup, Auth Slice, Axios Client, and Route Guards

- **What to do:** Read `AGENTS.md` (if present), `DESIGN.md`, `specs/002-auth.md`, and inspect the existing login page, signup page, Redux auth slice/store, shared Axios client, and route guards in `src/App.jsx` (and any guard components). Record the exact backend endpoint paths, HTTP methods, request payload fields (`emailId`, `password`, `firstName`), validation rules, `auth.error` shape, and why the full-screen spinner currently unmounts the form during login/signup. Do not edit code in this step.
- **Files likely affected:** None (read-only audit of `src/App.jsx`, existing login/signup pages, Redux auth slice, shared Axios client, and `src/index.css`).
- **Verification command:** `git status` (confirm clean working tree and output a written audit summary of endpoints, payload fields, and spinner root cause).
- **Dependencies:** Phase 1 complete and `DESIGN.md` synced.

### Step 2: Build Shared Auth Form Primitives Using Existing Design Tokens

- **What to build:** Create lean, reusable auth layout and form primitives under `src/components/auth/` that consume `DESIGN.md` CSS variables, `useTheme`, and existing button/badge styling where appropriate (no parallel design system):
  - `AuthLayout.jsx`: 50/50 desktop split (`lg:grid-cols-12`) with top minimal bar (`Nexcode` link to `/` + `useTheme` toggle), narrow vertically centered left form slot, and the quiet right-hand `SubmissionHistoryPreview` card (hidden below `lg`).
  - `AuthField.jsx`: Accessible field wrapper with visible `<label htmlFor>`, styled input consuming `--color-bg` / `--color-surface` / `--color-border` / `--color-accent`, inline field error slot, and `aria-invalid` / `aria-describedby` wiring.
  - `PasswordField.jsx`: Extends `AuthField` with the accessible `Eye` / `EyeOff` show/hide toggle (`type="button"`, `aria-label`, `aria-pressed`) and optional signup helper requirements block.
  - `AuthErrorBanner.jsx`: Inline `role="alert"` / `aria-live="assertive"` server error banner styled with `--color-danger` tokens.
- **Files likely affected:**
  - `src/components/auth/AuthLayout.jsx`
  - `src/components/auth/AuthField.jsx`
  - `src/components/auth/PasswordField.jsx`
  - `src/components/auth/AuthErrorBanner.jsx`
- **Verification command:** `npm run build`
- **Dependencies:** Step 1.

### Step 3: Refactor the Login Page Without Changing Its Endpoint or Payload

- **What to do:** Refactor the existing Login component in place (do not rewrite from scratch or replace Redux) to wrap its existing form logic inside `AuthLayout`, `AuthField`, `PasswordField`, and `AuthErrorBanner`. Preserve the exact Redux login thunk dispatch and `{ emailId, password }` payload. Use exact copy from `specs/002-auth.md`. Omit any "Forgot password" link.
- **Files likely affected:**
  - Existing login page file (for example, `src/pages/Login.jsx` or equivalent path verified in Step 1)
- **Verification command:** `npm run build` (plus manual DevTools Network check confirming the exact same login endpoint URL, HTTP method, cookie header, and `{ emailId, password }` JSON body).
- **Dependencies:** Step 1, Step 2.

### Step 4: Refactor the Signup Page Without Changing Its Endpoint or Payload

- **What to do:** Refactor the existing Signup component in place using `AuthLayout`, `AuthField`, `PasswordField`, and `AuthErrorBanner`. Preserve the exact Redux signup/register thunk dispatch and `{ firstName, emailId, password }` payload. Add the calm password requirements helper beneath the password input aligned with the validation rules confirmed in Step 1. Use exact copy from `specs/002-auth.md`.
- **Files likely affected:**
  - Existing signup page file (for example, `src/pages/Signup.jsx` or equivalent path verified in Step 1)
- **Verification command:** `npm run build` (plus manual DevTools Network check confirming the exact same signup endpoint URL, HTTP method, cookie header, and `{ firstName, emailId, password }` JSON body).
- **Dependencies:** Step 1, Step 2, Step 3.

### Step 5: Wire Redux `auth.error` Display Without Unmounting the Form

- **What to do:** Fix the root cause of the full-screen spinner unmounting `/login` and `/signup` during form submission (separate initial session check loading from login/signup mutation loading in `src/App.jsx`, route guards, or the auth slice without altering thunk contracts or endpoints). Wire `auth.error` into `AuthErrorBanner` on both pages, normalize string/object error messages safely with the spec fallback copy, clear stale `auth.error` on page mount/unmount or input edit (if a clear-error action exists or can be added cleanly to the auth slice without altering thunks), and keep inputs mounted with values preserved when a request fails.
- **Files likely affected:**
  - `src/App.jsx` and/or route guard component
  - Existing Redux auth slice (minimal non-breaking update only if needed to separate initial auth-check loading from form submit loading and/or clear stale error)
  - Existing Login and Signup page files
- **Verification command:** `npm run build` (plus manual browser test submitting wrong credentials on `/login` and duplicate/invalid input on `/signup` to confirm no full-screen spinner flashes, inputs retain typed values, and `auth.error` renders inline).
- **Dependencies:** Step 3, Step 4.

### Step 6: Add Accessible Labels, `autocomplete` Attributes, and Focus States

- **What to do:** Audit both refactored pages to confirm every `<label htmlFor>` matches its input `id`, verify exact `autocomplete` values (`email`, `current-password` on login; `given-name`, `email`, `new-password` on signup), verify `aria-invalid`, `aria-describedby`, `aria-busy`, `role="alert"`, password toggle `aria-label` / `aria-pressed`, logical Tab order, and global `:focus-visible` accent rings in both Dark and Light modes.
- **Files likely affected:**
  - `src/components/auth/AuthField.jsx`
  - `src/components/auth/PasswordField.jsx`
  - Existing Login and Signup page files
- **Verification command:** `npm run build` (plus keyboard-only navigation check using `Tab`, `Shift+Tab`, `Space`, and `Enter` across `/login` and `/signup` in both themes).
- **Dependencies:** Step 3, Step 4, Step 5.

### Step 7: Hide Non-Functional Google Sign-In

- **What to do:** Remove the unwired Google sign-in button and OAuth divider from the rendered JSX on `/login` and `/signup` so users never encounter a dead or broken button. Do not break any unrelated imports or backend setup; keep the form layout balanced and ready for an OAuth slot once backend OAuth is implemented later.
- **Files likely affected:**
  - Existing Login and Signup page files
- **Verification command:** `npm run build` (plus visual check of `/login` and `/signup` confirming zero broken Google OAuth buttons or dead "Forgot password" links).
- **Dependencies:** Step 3, Step 4.

### Step 8: Add Responsive Behavior and Verify Mobile, Tablet, and Desktop

- **What to do:** Verify and tune spacing, touch targets (`>= 44px` height on mobile controls), and responsive breakpoints across `375px` (mobile), `768px` (tablet), and `1280px` (desktop). Confirm the right product-proof panel hides cleanly below `1024px`, the form stays full-width with `20px` side padding on `375px` and centered `max-w-[420px]` on `768px`, and zero horizontal overflow occurs in either Dark Mode or Light Mode.
- **Files likely affected:**
  - `src/components/auth/AuthLayout.jsx`
  - Existing Login and Signup page files
- **Verification command:** `npm run build` (plus Chrome DevTools responsive inspection at `375px`, `768px`, and `1280px` in Dark Mode and Light Mode).
- **Dependencies:** Step 2 through Step 7.

### Step 9: Verify Loading, Error, and Success States End-to-End

- **What to do:** Run end-to-end verification against the live backend on both `/login` and `/signup`:
  1. Empty/invalid field submission triggers inline validation without hitting the backend.
  2. Valid format with wrong credentials shows inline button loading (`Logging in...`), keeps the form mounted, preserves typed inputs, and renders Redux `auth.error`.
  3. Valid login and new account signup set the JWT cookie, update Redux auth state, and redirect cleanly to `/problems`.
  4. Refreshing `/problems` preserves the authenticated session, and visiting `/login` or `/signup` while already logged in respects the existing route guard redirect.
  5. Toggling Light/Dark mode persists via `localStorage` (`nexcode-theme`) across `/`, `/login`, and `/signup`.
- **Files likely affected:** Minor bug fixes in auth components or route guards if any edge case surfaces.
- **Verification command:** `npm run dev` (manual end-to-end verification in browser DevTools Network + Redux DevTools/Console) followed by `git diff --stat`.
- **Dependencies:** Step 1 through Step 8.

### Step 10: Run Lint and Production Build

- **What to do:** Run the repository's lint and build scripts, fix any ESLint/React warnings introduced in modified files, and review the complete `git diff` to verify zero unintended modifications to backend endpoints, request payloads, Axios credentials, or Redux thunks.
- **Files likely affected:** Only auth-related files with lint warnings, if any.
- **Verification command:** `npm run lint && npm run build`
- **Dependencies:** Step 1 through Step 9.
