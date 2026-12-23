# Design

## Context

The backend contract is in weavejs-backend `openspec/specs/legal-acceptance` (see proposal.md for why). Calls go to `/weavebff/api/legal/...`, next to `/weavebff/api/auth`, not under `/api/v1`. The auth client already uses `VITE_APP_HOST` and `credentials: "include"`. The app has no shared HTTP client: about 50 files in `code/api/` call `fetch` themselves and read the body without looking at the status. The root layout (`src/routes/__root.tsx`) renders the `Outlet` of every page, and `ShowcaseShell` gives a page the sidebar, which already holds the legal links and the cookie settings. The legal documents already carry `version` and `effective` in their front matter, with an archive of replaced versions that has its own routes.

## Goals / Non-Goals

**Goals:**
- Sign-in keeps working once the backend enforces, and says so when it is rejected.
- A user with a pending document cannot use anything that needs a session, and can always read the notices, change cookie settings and sign out.
- One place decides whether the review shows, fed by two sources: a check and a refused request.

**Non-Goals:**
- Reading the acceptance records, or any admin view of them.
- Retrying a refused request after the user accepts: the page is shown again and the user repeats the action.
- Changing the wording of the Terms and Privacy checkbox at sign-in.

## Decisions

**D1. The review replaces the content, inside the showcase shell.** A gate in the root layout renders `ShowcaseShell` with the review instead of the `Outlet` when a document is pending, the user is signed in and the route is not a public legal page. The sidebar therefore stays usable, which is how the notices, the cookie settings and sign out stay reachable. This is option C of the mock-up (`.opencode/legal-reacceptance-dialog-options.html`), chosen by the product owner.
- Alternative: a modal over the app. Rejected: it blocks the sidebar, so the notices would only be reachable through links inside the modal.
- Alternative: a page of its own. Rejected: nothing else would be reachable.

**D2. Public routes are never gated.** The routes `/legal-notice`, `/privacy-policy`, `/cookies-policy` and `/help`, and the `/$version` children of the legal ones, render their `Outlet` even when something is pending, so refusing or not yet accepting never hides them. The list lives next to `LEGAL_PAGES` and is tested.

**D3. One zustand store holds what is pending.** `useLegalStatus` keeps the pending list and a `refresh()`. The check (D4) and the refused-request handler (D5) both write to it, and the gate only reads it. The app already uses zustand for this kind of cross-cutting state (`sign-out`).
- Alternative: React Query. Rejected: the root layout sits above `AppProviders`, which is where the query client is mounted.

**D4. Proactive check.** When a session exists, call `GET .../legal/acceptance/status`, and again on window focus. It runs in the gate, not in each page. A failed check leaves the state as it is, and the gate does not wait for it.

**D5. Reactive fallback with one `fetch` wrapper.** Installed once on the client, it wraps `window.fetch` for requests to the API and the auth endpoint only. When the answer is 403 with the code `LEGAL_REACCEPTANCE_REQUIRED`, it reads a clone of the body and sets the pending list in the store. It never alters the response, so the calling code is unaffected.
- Alternative: handling it in each `api/` file. Rejected: about 50 files, and every new call would have to remember it.
- Risk: patching a global. Mitigation: scoped by URL, idempotent, and covered by tests; it can be removed without touching any call site.

**D6. Sign-in sends the documents from one place.** `useLegalConsent` already exposes the current versions. A `startSocialSignIn(provider, callbackURL, documents)` helper in `lib/sign-in.ts` calls `authClient.signIn.social` with `additionalData: { accepted }`, and turns a returned `error` into a thrown, readable one. `signInWith` (with the loader) and the room access link both use it, so the two screens cannot drift. A rejected sign-in stops the loader and shows a toast, which is announced.
- Note: Better Auth returns `{ error }` and does not throw. Today the error is dropped, which is why a rejection would otherwise look like nothing happening.

**D7. The `material` flag is metadata the frontend does not act on.** The backend decides what is pending. The flag exists so that the front matter is the single source of truth, and a script prints the `LEGAL_DOCUMENTS` JSON for the backend from the current and archived documents, oldest first, so the two cannot be edited apart by hand. `parseLegalDocument` reads `material` (default `false`, refuses other values).

**D8. Terms get the checkbox, the Privacy Policy is information.** The same rule as at sign-in, with the same component pieces where they fit. A new review component reuses the new-tab link and the error pattern of `LegalConsentCheckbox`.

**D9. Refusing is signing out.** It uses the existing sign-out flow (the confirmation and loader of `useSignOut`) without a second question: the review's own button is the choice.

## Risks / Trade-offs

- [Enforcement turned on before this ships, so nobody can sign in] → the backend rollout puts the frontend release first; the backend flag `LEGAL_ACCEPTANCE_REQUIRED=false` is the rollback.
- [Versions drift between the front matter and the backend config] → the generated `LEGAL_DOCUMENTS` JSON (D7), and a test that the current version of each document is the last of its list.
- [A flash of the page before the check finishes, for a person who has something pending] → accepted: the gate does not hold the page back while it checks, because nearly everyone has nothing pending and would otherwise wait for a request on every load. Meanwhile any request the page makes is refused with 403 `LEGAL_REACCEPTANCE_REQUIRED`, which opens the review too.
- [The wrapper hides a real 403 from some call] → it only reads, and only reacts to the one code.
- [Mid-session publication interrupts work] → the user keeps their open room; only the next request that needs a session is refused, as the backend states, and the review explains why.

## Open Questions

- The exact text of the review: it is a placeholder until Legal validates it.
