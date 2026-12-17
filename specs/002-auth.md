# Authentication Redesign Specification (`/login` and `/signup`)

## 1. Overview and Goal

Refactor the existing `/login` and `/signup` pages so they match Nexcode's updated `DESIGN.md` visual system (Dark and Light themes via `data-nexcode-theme`, restrained cyan accent, crisp `1px` borders, `Space Grotesk` / `Inter` / `JetBrains Mono`) while fixing five known UX and accessibility defects.

This is a **redesign and refactor of working connected pages**, not a greenfield rebuild. Every backend endpoint, payload field name, cookie JWT setting, Redux thunk, and route guard must remain intact.

---

## 2. Audit of Current Auth Pages

### What the Current Pages Do Well (Keep)

- Connected to the live Node.js + Express 5 + MongoDB backend through the shared Axios client with credentials enabled (`withCredentials: true`).
- Uses cookie-based JWT authentication rather than insecure `localStorage` tokens.
- Manages session state through the existing Redux auth slice, async thunks, and route guards.
- Sends the exact payload field names expected by the backend (`emailId`, `password`, and `firstName`).
- Redirects authenticated users into `/problems` (and protects private routes).

### What Must Change (Fix)

1. **Unrendered Redux errors:** Failed login and signup requests populate `auth.error` in Redux, but neither page renders that error to the user.
2. **Full-screen spinner unmounting the form:** Submitting `/login` or `/signup` triggers a full-screen loading state that unmounts the form component, wiping typed input values when a request fails.
3. **Unassociated labels and missing autofill hints:** Form labels are not explicitly paired with inputs via `htmlFor` / `id`, and standard `autocomplete` tokens are missing.
4. **Non-functional Google sign-in button:** A Google sign-in button is visible in the UI even though Google OAuth is not wired in the backend.
5. **Visual mismatch with `DESIGN.md`:** The existing auth UI uses older basic styling and DaisyUI defaults rather than Nexcode's Dark/Light token architecture (`data-nexcode-theme`).

---

## 3. Backend Contract and Preservation Rules

### Exact Payloads (Must Not Change)

| Page   | Route     | Request Payload Keys (Exact)       | Auth Mechanism                                                          |
| :----- | :-------- | :--------------------------------- | :---------------------------------------------------------------------- |
| Login  | `/login`  | `{ emailId, password }`            | Shared Axios client with `withCredentials: true` (HTTP-only JWT cookie) |
| Signup | `/signup` | `{ firstName, emailId, password }` | Shared Axios client with `withCredentials: true` (HTTP-only JWT cookie) |

### Explicit Assumptions to Verify in Step 1 Audit

- **Exact endpoint URLs and HTTP methods:** Because this specification is written outside the repository, the exact endpoint paths inside the Redux auth thunks (for example, `POST /user/login`, `POST /user/register`, `GET /user/check`, or equivalent paths in the existing auth slice) and the exact Axios client filename must be read during Step 1 and preserved verbatim without modification.
- **Existing form library and client validation:** If the current pages use `react-hook-form`, `zod`, or manual controlled state, keep the existing submission contract and verify any existing password or name rules against what the backend accepts before adding stricter client validation.
- **Redux error shape:** Verify during Step 1 whether `auth.error` in Redux is stored as a plain string or an object (such as `{ message }`). Normalize display safely in the UI without breaking existing reducers.
- **Post-auth redirect target:** Verify whether route guards redirect to `/problems` or preserve `location.state?.from`. Keep the existing redirect behavior intact.

---

## 4. Visual Direction and Layout

Follow `DESIGN.md` strictly:

- **Themes:** Support both Dark Mode (default, `#09111b` canvas) and Light Mode (`#f6f8fa` canvas) via `data-nexcode-theme` and the existing `useTheme` hook. Never toggle DaisyUI's `data-theme`.
- **Single Accent:** `--color-accent` (`#2ac7df` in Dark Mode with `#09111b` button text; `#0b7485` in Light Mode with `#ffffff` button text).
- **Typography:** `Space Grotesk` for page headings, `Inter` for labels, body text, and inputs, `JetBrains Mono` for eyebrows, telemetry values, and status badges (`tabular-nums` on numbers).
- **Borders and Depth:** Crisp `1px solid var(--color-border)` dividers, `6px` radius on inputs and buttons, `10px` radius on preview cards, `1px` top inner highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.06)`) on dark cards. No stock photography, no purple gradients, no glassmorphism, no fake testimonials, and no invented user counts.

### Desktop Split Layout (`>= 1024px`, Verified at `1280px`)

- Full-viewport height (`min-h-screen`), two-column split (`lg:grid-cols-12`):
  - **Left Column (`lg:col-span-6`, `bg-[var(--color-bg)]`):**
    - Top compact utility bar (`h-16`, `px-8`): `Nexcode` wordmark linking back to `/` on the left, and the existing `Sun` / `Moon` theme toggle button (`useTheme`) on the right.
    - Vertically centered narrow form stack (`max-w-[400px]`, `w-full`, `mx-auto`, `py-12`).
  - **Right Column (`lg:col-span-6`, separated by `1px solid var(--color-border)` left hairline):**
    - Calm surface backdrop (`var(--color-surface)` in Dark Mode or subtle muted paper in Light Mode) layered with a faint, radially masked `.bg-dot-grid` texture so it ties visually to the landing page without overpowering the form.
    - Vertically centered quiet product-proof panel (`max-w-[440px]`, `w-full`, `mx-auto`, `px-8`).

### Right Panel Concept and Justification: Quiet Submission Verdict Log

**Chosen Concept:** A compact, static **Submission History & Judge0 Verdict Preview** card showing four illustrative Judge0 CE submissions across C++, Java, and JavaScript.

**Justification:**

- The landing page already features a looping C++ code editor in the Hero (`HeroCodePreview`) and an interactive Two Sum editor + AI tutor in `#demo`. Repeating a code editor or AI chat card on `/login` and `/signup` would create visual repetition and distract from completing authentication.
- A quiet submission verdict table highlights Nexcode's third core pillar (persistent submission history, Judge0 CE verdicts, and `tabular-nums` runtime/memory telemetry) while remaining calm, scannable, and clearly secondary to the form.

**Right Panel Visual Structure:**

- Eyebrow (`JetBrains Mono` `12px`, uppercase, `var(--color-accent)`): `JUDGE0 CE · SUBMISSION LOG`
- Heading (`Space Grotesk` `24px`, `600`): `Every attempt, saved with verdicts and runtime.`
- One-line muted subtitle (`Inter` `14px`, `var(--color-text-muted)`): `Run visible samples, submit against hidden test cases, and inspect past solutions across C++, Java, and JavaScript.`
- **Intentionally Dark Preview Card** (stays dark `#0f1926` with `#1e2e42` `1px` border and `10px` radius in both Dark and Light Mode, matching `DESIGN.md`'s Intentional Dark Code Surface rule; do NOT add macOS traffic-light dots because this is a quiet data card, not an IDE window):
  - Compact 4-row table with `tabular-nums`:
    - `Two Sum` | `C++` | `Accepted` (`#34d399`) | `4 ms · 13.4 MB`
    - `Valid Parentheses` | `Java` | `Accepted` (`#34d399`) | `2 ms · 41.2 MB`
    - `Merge Intervals` | `JavaScript` | `Wrong Answer` (`#f26d6d`) | `14 ms · 44.0 MB`
    - `Binary Search` | `C++` | `Accepted` (`#34d399`) | `0 ms · 12.1 MB`
- Subtle footer caption (`JetBrains Mono` `11px`, muted): `Illustrative preview · Cookie-based JWT session`

### Tablet (`768px`) and Mobile (`375px`) Layout

- **Hide the right product-proof panel completely** below `1024px` (`hidden lg:flex`).
- **Tablet (`768px`):** Single-column layout on `var(--color-bg)`. Top bar (`Nexcode` wordmark + theme toggle) spans container width with `32px` side padding. Form stays centered in a clean `max-w-[420px]` column so inputs never stretch awkwardly wide.
- **Mobile (`375px`):** Single-column layout with `20px` side padding. Top bar (`h-14`) holds `Nexcode` wordmark and theme toggle. Form takes `100%` of the available inner width with comfortable `44px` touch targets and zero horizontal overflow.

---

## 5. Exact Copy

### Shared Header Copy

> Brand link (`/`): Nexcode
> Back-to-home accessible label: Nexcode home
> Theme toggle labels: Switch to light mode | Switch to dark mode

### Login Page (`/login`) Exact Copy

> Eyebrow: ACCOUNT ACCESS
> Heading (H1): Log in to Nexcode
> Supporting line: Enter your email and password to pick up where you left off.
> Email label: Email
> Email placeholder: you@example.com
> Password label: Password
> Password placeholder: Enter your password
> Primary button (idle): Log in
> Primary button (loading): Logging in...
> Account switch prompt: New to Nexcode?
> Account switch link (`/signup`): Create an account

### Signup Page (`/signup`) Exact Copy

> Eyebrow: GET STARTED
> Heading (H1): Create your Nexcode account
> Supporting line: Free DSA practice with Judge0 CE execution and a context-aware AI tutor.
> First name label: First name
> First name placeholder: Aarav
> Email label: Email
> Email placeholder: you@example.com
> Password label: Password
> Password placeholder: Create a password
> Password helper text: Use at least 8 characters. Keep it unique to Nexcode. (Adjust wording during Step 1 if the backend enforces additional character rules such as uppercase, number, or symbol.)
> Primary button (idle): Create account
> Primary button (loading): Creating account...
> Account switch prompt: Already have an account?
> Account switch link (`/login`): Log in

### Validation and Server Error Copy

> First name required: Enter your first name.
> First name too short: First name must be at least 2 characters.
> Email required: Enter your email address.
> Email invalid: Enter a valid email address.
> Password required (login): Enter your password.
> Password required / short (signup): Password must be at least 8 characters. (Match exact backend rule verified in Step 1.)
> Fallback login error (if Redux `auth.error` has no readable message): Unable to log in. Check your email and password and try again.
> Fallback signup error (if Redux `auth.error` has no readable message): Unable to create your account. Review your details and try again.

---

## 6. Field-by-Field Requirements

### Login Form (`/login`)

| Field (`name` / Payload Key) | Visible Label | `id`             | `type`                         | `autoComplete`     | Client Validation Rules                                                            | Error Behavior                                                                                             |
| :--------------------------- | :------------ | :--------------- | :----------------------------- | :----------------- | :--------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `emailId`                    | `Email`       | `login-email`    | `email`                        | `email`            | Required; trim whitespace before submit; valid email format                        | Inline error below input on submit (and re-validate on change once touched); border turns `--color-danger` |
| `password`                   | `Password`    | `login-password` | `password` (toggles to `text`) | `current-password` | Required (non-empty only; never block existing users with signup complexity rules) | Inline error below input on submit; border turns `--color-danger`                                          |

### Signup Form (`/signup`)

| Field (`name` / Payload Key) | Visible Label | `id`                | `type`                         | `autoComplete` | Client Validation Rules                                                                          | Error Behavior                                                               |
| :--------------------------- | :------------ | :------------------ | :----------------------------- | :------------- | :----------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- |
| `firstName`                  | `First name`  | `signup-first-name` | `text`                         | `given-name`   | Required; trim whitespace; minimum 2 characters (align with existing schema in Step 1)           | Inline error below input; border turns `--color-danger`                      |
| `emailId`                    | `Email`       | `signup-email`      | `email`                        | `email`        | Required; trim whitespace; valid email format                                                    | Inline error below input; border turns `--color-danger`                      |
| `password`                   | `Password`    | `signup-password`   | `password` (toggles to `text`) | `new-password` | Required; match existing backend/frontend password rule verified in Step 1 (default min 8 chars) | Inline error below input + helper requirements linked via `aria-describedby` |

---

## 7. Component Interactions and States

### Password Visibility Toggle

- Render a native `<button type="button">` inside the right end of the password input container (`h-9 w-9`, centered vertically, right-aligned inside the `44px` input wrapper, with `pr-11` on the `<input>` so text never collides with the icon).
- Icon: `Eye` when masked (`type="password"`), `EyeOff` when revealed (`type="text"`), `16px` from `lucide-react`.
- Accessibility: `aria-label={showPassword ? "Hide password" : "Show password"}`, `aria-pressed={showPassword}`, visible `:focus-visible` ring (`2px solid var(--color-accent)`).
- Must never submit the form when clicked or activated via keyboard.

### Password Requirement Display (Signup Only)

- Display calm helper guidance directly under the password field, linked via `aria-describedby="signup-password-hint"`.
- If the backend enforces specific rules (for example, minimum 8 characters, uppercase, lowercase, number, special character, as verified in Step 1), show a compact inline requirement list with subtle neutral dots at rest that switch to `--color-success` checkmarks as the user satisfies each rule while typing.
- Keep it calm and non-blocking until submission (do not flash red error messages before the user finishes typing their first password).

### Loading, Disabled, Error, and Success States

| State                                   | Required UI Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| :-------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Idle**                                | Form interactive, primary CTA enabled, no error banner visible. Clear any stale Redux `auth.error` when mounting `/login` or `/signup` so errors from one page do not bleed into the other.                                                                                                                                                                                                                                                                              |
| **Loading (Form Submission)**           | **CRITICAL:** Keep the form mounted. NEVER render a full-screen spinner during login or signup submission. Disable the submit button (`disabled`, `aria-busy="true"`), show a `14px` inline spinner + `Logging in...` / `Creating account...`, disable inputs and password toggle while preserving every typed value in state.                                                                                                                                           |
| **Initial Session Check (`checkAuth`)** | Keep the app's initial boot-time session hydration separate from form submission loading. If the current Redux slice uses a single `loading` boolean for both `checkAuth` and `login`/`register`, ensure route guards and `App.jsx` do NOT unmount `/login` or `/signup` while a form submission is in flight (for example, add or check a dedicated initial hydration flag or avoid showing the full-screen loader on public auth routes once initial check completes). |
| **Error (Failed Request)**              | Exit loading state immediately. Keep the form mounted with all typed values intact (`firstName`, `emailId`, `password` are not wiped). Render Redux `auth.error` inside a prominent inline alert banner at the top of the form (`role="alert"`, `aria-live="assertive"`, soft `--color-danger` tint fill, `1px` danger border, `AlertCircle` icon). Clear or dismiss the server error banner once the user starts editing any field or resubmits.                        |
| **Success (Authenticated)**             | Backend sets the HTTP-only JWT cookie; Redux auth state updates with user data; existing route guard or post-thunk navigation redirects cleanly to `/problems` (or preserved intended destination if already supported).                                                                                                                                                                                                                                                 |

---

## 8. Product Decisions for Unbuilt Auth Flows

### Google Sign-In: **HIDE (Do Not Render)**

- **Decision:** Remove the non-functional Google sign-in button and any "or continue with" divider from the rendered `/login` and `/signup` JSX until backend Google OAuth is actually built and wired.
- **Rationale:** Showing a broken or disabled Google button creates friction and contradicts the landing page's honest `Not built yet` table (`specs/001-landing.md`). Keep the form focused on working email/password auth. A clean slot below the primary submit button remains available for an OAuth divider once backend OAuth is ready.

### "Forgot Password": **OMIT (Do Not Render)**

- **Decision:** Do not render a "Forgot password" link on `/login`.
- **Rationale:** No password reset endpoint or email recovery flow exists yet. Rendering a dead link or placeholder alert erodes trust. Omit it cleanly until password reset is implemented.

---

## 9. Accessibility Requirements

- **Labels:** Every input has a visible `<label htmlFor="...">` paired with a matching `id`. Never rely on placeholder text as a label.
- **Error Binding:** Invalid inputs set `aria-invalid="true"` and point `aria-describedby` to their inline error element `id`.
- **Live Announcements:** Server error banner uses `role="alert"` and `aria-live="assertive"`. Field validation errors and loading status remain screen-reader accessible.
- **Focus States:** All inputs, password toggles, submit buttons, links, and the theme toggle inherit the global `:focus-visible` `2px solid var(--color-accent)` outline with `2px` offset. Inputs also show a crisp accent border on focus.
- **Contrast:** Verify WCAG 2.1 AA (`>= 4.5:1` for normal text, `>= 3:1` for borders and interactive controls) in both Dark Mode (`data-nexcode-theme="dark"`) and Light Mode (`data-nexcode-theme="light"`).
- **Keyboard Order:** Logical top-to-bottom tab order: `Nexcode` home link -> Theme toggle -> First input -> Next input -> Password toggle button -> Primary submit button -> Switch auth page link. Pressing `Enter` in any input submits the form.
- **Reduced Motion:** Respect `prefers-reduced-motion: reduce` by removing entry fade/slide animations while keeping the loading text label (`Logging in...` / `Creating account...`) clear.

---

## 10. Responsive Behavior Matrix

| Viewport             | Layout                          | Right Proof Panel                                              | Form Width & Spacing                                                    | Key Checks                                                                                                                                    |
| :------------------- | :------------------------------ | :------------------------------------------------------------- | :---------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| **375px (Mobile)**   | Single column, full-height      | Hidden (`hidden lg:flex`)                                      | `100%` width inside `px-5` (`20px`) padding; `44px` input/button height | Zero horizontal scroll; theme toggle and brand link fit comfortably on one top row; keyboard/autofill does not clip submit button             |
| **768px (Tablet)**   | Single column, centered         | Hidden (`hidden lg:flex`)                                      | `max-w-[420px]` centered inside `px-8` (`32px`) padding                 | Balanced whitespace; inputs do not stretch across full `768px` width                                                                          |
| **1280px (Desktop)** | 50/50 split (`lg:grid-cols-12`) | Visible on right (`lg:col-span-6`) with subtle masked dot grid | `max-w-[400px]` vertically centered inside left column                  | Crisp vertical hairline divider; right panel stays calm and secondary; no awkward vertical overflow on standard laptop viewports (`1280x800`) |

---

## 11. Must-Not-Change Preservation Checklist

The redesign must **NEVER**:

1. Change any backend endpoint URL, HTTP method, or Axios `baseURL`.
2. Remove `withCredentials: true` or alter cookie-based JWT handling.
3. Rename request body fields (`emailId`, `password`, `firstName`).
4. Replace Redux auth state or thunks with local component auth state or a third-party auth library.
5. Delete, bypass, or break existing route guards or post-auth redirects to `/problems`.
6. Rewrite the pages from scratch with mock data or fake authentication delays.
7. Introduce a parallel CSS system or override `DESIGN.md` tokens with DaisyUI `data-theme`.
8. Install new npm packages without explicit user approval.
