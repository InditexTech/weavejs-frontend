# Design

## Context

Two screens offer social login and each owns its own `accepted` state and disabled logic: `session.login.tsx` and `room-access-link.tsx`. Both render `LegalConsentCheckbox`, a controlled Radix checkbox with a label. The provider buttons use `disabled={!accepted}` plus a guard in `onClick`. See proposal.md for motivation. The backend record of the acceptance (weavejs-backend#202) is a separate change.

## Goals / Non-Goals

**Goals:**
- One place that owns the acceptance state, the validation and the error.
- The gate is operable and understandable with keyboard and screen reader.
- Leave a clean point where a later change can attach the accepted document versions to the sign-in request.

**Non-Goals:**
- Persisting the acceptance, sending it to the backend, or any re-acceptance flow.
- Changing the legal documents or their routes.
- Changing how OneTrust is loaded.

## Decisions

**D1. Shared hook `useLegalConsent()`.** It returns `accepted`, `setAccepted`, `error`, and `guard(action)`. `guard` runs the action when accepted. Otherwise it sets the error and requests focus on the checkbox, and returns without calling the action. Both screens call `guard` from every provider button.
- Alternative: a context provider. Rejected: the two screens never render together, so a hook is enough.
- Alternative: keep the state in each screen and share only the component. Rejected: it is how the duplication arose, and focus and error logic would be copied.

**D2. `aria-disabled` instead of `disabled` on the provider buttons.** A native `disabled` button is skipped by keyboard and gives screen readers no reason. With `aria-disabled="true"` the button stays focusable, keeps its dimmed style, and its click path calls `guard`, which explains why nothing happens.
- Alternative: keep `disabled` and add a hint text. Rejected: keyboard users still cannot reach the button to learn why.

**D3. Error shown inline and announced with `role="alert"`, tied to the checkbox.** The checkbox gets `aria-required`, `aria-invalid` once an attempt failed, and `aria-describedby` pointing at the info line and the error. The error clears when the box is checked.
- Alternative: toast (the app has a shared toaster). Rejected: it is transient and detached from the field it concerns.

**D4. Wording follows option A.** One checkbox "I accept the Terms and Conditions", then an info line for the Privacy Policy. The info line is outside the label so the checkbox's accessible name stays short. Both links carry visually hidden "(opens in a new tab)" text. The copy is a proposal pending Legal validation, so the strings live together in the component to be easy to change.
- Alternative: two checkboxes. Rejected: a privacy policy is information, and a second tick adds friction without a legal gain.

**D5. Extension point for versions.** The hook exposes the documents accepted (slug and current version from `lib/legal-documents.ts`). It does not send them anywhere yet. A later change can pass them as `additionalData` to the social sign-in once weavejs-backend#202 exists.
- Alternative: send now. Rejected: the backend would ignore or reject it, and the contract is not agreed.

**D6. Cookie independence is a test, not code.** The gate has no dependency on OneTrust, so a unit test asserts the checkbox and sign-in work with no consent state, and an e2e check covers the rejected-cookies flow.

## Risks / Trade-offs

- [Buttons look disabled but are clickable] → the click path always goes through `guard`, covered by unit tests; `aria-disabled` conveys the state to assistive technology.
- [Wording not yet approved by Legal] → strings are centralized, and approval is a release condition, not a code dependency.
- [Focus moves on a failed click, which can surprise some users] → it moves to the field the error describes, which is the expected pattern for form validation.
- [Existing spec text and tests hardcode the old label] → the spec is updated by this change and the tests are rewritten with it.

## Open Questions

- Should the info line also appear on screens that do not offer sign-in but only show a "sign in to continue" notice? Currently only the two sign-in screens are covered; this can be revisited without changing the specs.
