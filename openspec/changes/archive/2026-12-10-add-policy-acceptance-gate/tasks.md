# Tasks

## 1. Consent component and hook

- [x] 1.1 Create `useLegalConsent()` in `code/components/legal/` (state, error, `guard(action)`, focus request, accepted document slugs and versions) and verify its unit test covers: unchecked blocks the action and sets the error, checked runs the action, checking clears the error
- [x] 1.2 Rewrite `LegalConsentCheckbox` with the option A wording (one checkbox for the Terms, an info line for the Privacy Policy), `aria-required`, `aria-invalid`, `aria-describedby`, a `role="alert"` error and hidden "(opens in a new tab)" text on both links; verify the component test covers default unchecked, link targets and hrefs, error announcement and the invalid state
- [x] 1.3 Verify the component test asserts that only one checkbox exists and the Privacy Policy is in the info line, not in the label

## 2. Screens

- [x] 2.1 Use the hook and `aria-disabled` buttons in `code/components/session/session.login.tsx` for Google and GitHub; verify with a test that an unchecked click starts no sign-in and focuses the checkbox, and a checked click calls `signInWith` for each provider
- [x] 2.2 Use the hook and `aria-disabled` buttons in `code/components/room-access-link/room-access-link.tsx`, keeping the stored access payload behavior; verify with a test that the payload is stored only after acceptance
- [x] 2.3 Verify keyboard flow in a Playwright test in `code/e2e/`: Tab reaches the checkbox, the links and both buttons while unchecked, Enter on a button shows the error and moves focus to the checkbox, Space checks it, and the buttons then start sign-in

## 3. Cookie independence

- [x] 3.1 Add a test that the checkbox and the sign-in guard work without any OneTrust consent state, and an e2e check with optional cookies rejected; verify both pass

## 4. Spec and docs

- [x] 4.1 Run `openspec validate add-policy-acceptance-gate --strict` and verify it passes
- [x] 4.2 Update `code/README.md` where it describes the login acceptance and verify no mention of the old label remains (search for "linking of my account")
- [x] 4.3 Run `npm run lint`, the unit tests and `npm run test:e2e -- legal` in `code/`, and verify all pass; manually check both screens at mobile and desktop widths, and with a screen reader if available
- [ ] 4.4 Get Legal's validation of the checkbox and info line copy before release, and verify it is recorded on inditex/team-osozaratec#654
