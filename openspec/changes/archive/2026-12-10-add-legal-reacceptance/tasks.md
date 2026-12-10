# Tasks

## 1. Document front matter

- [x] 1.1 Read `material` in `parseLegalDocument` (default `false`, refuse other values) and expose it on `LegalDocument`; verify the unit tests cover `true`, absent, `maybe` and a missing version or date
- [x] 1.2 Add `code/scripts/legal-documents-config.ts` and an npm script `legal:config` that print the backend `LEGAL_DOCUMENTS` JSON from the current and archived documents, oldest first, with `material`; verify with a test of its pure part that the current version of each document is last, and that running the script prints valid JSON
- [x] 1.3 Document the script and the sync rule with the backend in `code/README.md`; verify the documented command runs as written

## 2. Sign-in carries the acceptance

- [x] 2.1 Add `startSocialSignIn` in `code/lib/sign-in.ts` that sends `additionalData.accepted` and turns a returned `error` into a readable thrown one; verify with unit tests for success, each rejection code and an error without a code
- [x] 2.2 Use it from `signInWith` and from the room access link, passing the `documents` of `useLegalConsent`, and stop the loader and show a toast on rejection; verify with tests on both screens that the request carries both documents and that a rejection ends the loader
- [x] 2.3 Update the `legal-consent` e2e to assert the sign-in request carries `additionalData.accepted`; verify it passes

## 3. Pending documents

- [x] 3.1 Add the API calls for the status and the acceptance in `code/api/legal/` (credentials included, same host as the auth client); verify with tests for the response shapes and the error answers
- [x] 3.2 Add the `useLegalStatus` store with `pending`, `refresh` and `accept`; verify with tests that a failed check changes nothing and that a double `accept` posts once
- [x] 3.3 Add the `fetch` wrapper, installed once on the client, that fills the store on a 403 `LEGAL_REACCEPTANCE_REQUIRED`; verify with tests that other URLs, other 403 answers and the response itself are untouched
- [x] 3.4 Check the status when a session exists and on window focus; verify with tests that nobody signed out is checked and that focus triggers a new check

## 4. The review

- [x] 4.1 Build the review component: heading, the pending documents with version, date and links to the new and the previous version, the Terms checkbox, the Privacy Policy line, the accept and sign out buttons, the error and the in-progress state; verify with tests for both, only Terms and only Privacy Policy pending, the unchecked error with focus, a failed post and a stale version
- [x] 4.2 Add the gate in `src/routes/__root.tsx` that shows the review inside `ShowcaseShell` instead of the `Outlet`, except on the public legal routes and the help, without holding the page back while the check runs; verify with tests for a pending user on a room route, on `/privacy-policy` and `/help`, and signed out
- [x] 4.3 Wire the sign out button to the existing sign-out flow; verify it ends the session and lands on the home
- [x] 4.4 Add an e2e test with the status and acceptance endpoints mocked: the review appears, the sidebar links and cookie settings still work, accepting removes it, and a mocked 403 from an API call opens it; verify it passes

## 5. Spec and release

- [x] 5.1 Run `openspec validate add-legal-reacceptance --strict`, `npx tsc --noEmit`, `npx eslint components lib src store`, `npx prettier --check` and `npx vitest run`; verify all pass
- [x] 5.2 Check the review in the browser with one and with two documents pending, signed in and signed out, at 1280px; verify it against the chosen mock-up
- [ ] 5.3 Get Legal's validation of the review copy and record it on inditex/team-osozaratec#654; verify the comment is there before release
- [ ] 5.4 Agree the rollout with the backend: this frontend released before `LEGAL_ACCEPTANCE_REQUIRED` is turned on, and `LEGAL_DOCUMENTS` generated from the script; verify with the backend owner
