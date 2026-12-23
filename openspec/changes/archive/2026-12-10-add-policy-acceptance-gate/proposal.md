# Proposal

## Why

Issue inditex/team-osozaratec#654 asks for an explicit, accessible policy acceptance before sign-in that does not mix acceptance of the Terms with the Privacy Policy. Today one checkbox says "I accept the Terms and Conditions and the linking of my account as stated in the Privacy Policy": it treats the Privacy Policy as something to accept, the wording is unclear, and when the box is unchecked the sign-in buttons are simply `disabled`, with no message for keyboard or screen-reader users. Two screens also keep their own copy of the same state and logic.

## What Changes

- Replace the checkbox label with a single checkbox that accepts the Terms and Conditions, plus an information line below it saying the visitor has read the Privacy Policy (information, not a second checkbox).
- Keep the checkbox unchecked by default and keep the gate on both Google and GitHub, on both screens that offer social login (session login, room access link).
- Replace `disabled` on the provider buttons with `aria-disabled`, so they stay reachable by keyboard. Pressing one while the checkbox is unchecked starts no sign-in, shows an inline error announced with `role="alert"`, marks the checkbox `aria-invalid` and moves focus to it.
- Mark the checkbox `aria-required` and announce that the legal links open in a new tab.
- Move the state, the validation and the error into one shared hook used by both screens.
- Add tests, including one that rejecting optional cookies in OneTrust does not affect the acceptance or sign-in.
- Out of scope (separate work): recording the acceptance on the backend (weavejs-backend#202), the re-acceptance flow for new document versions, and sending the accepted versions with the sign-in request.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `legal-pages`: the requirement `Legal terms acceptance before login` changes its label wording, adds the info line, the accessible error behaviour, and the independence from cookie choices.

## Impact

- `code/components/legal/legal-consent-checkbox.tsx` and its test: new label, info line, error and a11y attributes.
- New shared hook (for example `code/components/legal/use-legal-consent.ts`) with tests.
- `code/components/session/session.login.tsx` and `code/components/room-access-link/room-access-link.tsx`: use the hook and `aria-disabled` buttons.
- `openspec/specs/legal-pages/spec.md`: updated when this change is archived.
- No new dependencies, no API changes. The legal copy still needs Legal's validation before release.
