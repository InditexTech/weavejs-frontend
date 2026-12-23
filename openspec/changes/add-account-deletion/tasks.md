# Tasks

## 1. Menu entry

- [x] 1.1 In `code/components/showcase/showcase.user-menu.tsx`, add the "Delete account & data" item (`Trash2` icon, `variant="destructive"`, `MENU_ITEM`) after "Copy user ID", with a `DropdownMenuSeparator` before "Sign out"; show it only when `!nameOnly`. Verify with `showcase.user-menu.test.tsx`: order and separator, absent for `nameOnly`, and choosing it calls the store's `ask()` without any request.

## 2. Store and API

- [x] 2.1 Add a `getDeletionPreview` helper in `code/api/` for the owned-rooms preview, following the neighbouring `api/` files (`GET /weavebff/api/legal/account-deletion/preview`, `{ count, rooms }`, as merged in backend #204). Verify with a unit test of the mapping and of non-2xx handling.
- [x] 2.2 Add `code/store/delete-account.ts` (`open`, `pending`, `preview`, `previewError`, `error`, `ask`, `cancel`, `confirm`), modelled on `store/sign-out.ts`. Verify with store tests: preview loaded on `ask`, failure keeps `confirm` blocked, double `confirm` sends one request, success clears the query cache and navigates home, failure keeps the session and sets the error.
- [x] 2.3 Implement re-authentication: on `SESSION_EXPIRED` from `authClient.deleteUser()` save the short-lived resume marker in `sessionStorage` (no email or other PII), start the provider sign-in with the current path as `callbackURL`, and on a signed-in return with a fresh marker complete the deletion and clear the marker; ignore stale markers. The provider is read with `authClient.listAccounts()`, and the re-authentication carries `additionalData: { intent: "delete-account" }` without `accepted`; coming back without finishing says nothing was deleted (dialog on `pageshow` from the cache, or a message). Verify with tests for the three scenarios: recent session, old session then return, sign-in abandoned (nothing deleted, message shown).

## 3. Dialog

- [x] 3.1 If needed, add an optional `confirmDisabled` prop to `components/ui/confirm-dialog.tsx` without changing its current behavior, and verify the existing `ConfirmDialog` usages still pass their tests.
- [x] 3.2 Add `DeleteAccountDialog` (in `code/components/`, next to the sign-out confirm) on `ConfirmDialog` with `tone="danger"`: permanence, list of what is deleted with the owned-room count and names, collaborators warning only when rooms are owned, what stays (other people's rooms, legal records, backups and logs not erased immediately), email field, provider re-sign-in note, pending and error states. Keep all strings together in the component. Verify with a component test per spec scenario: owns rooms, owns none, preview loading and failed, email mismatch and match (case and spaces), cancel discards input, focus starts on Cancel, pending blocks a second request, failure announced.
- [x] 3.3 Mount the dialog in `SignOverlay` next to `SignOutConfirm` and reuse the sign-out loader for the transition. Verify with `sign-overlay.test.tsx` that the dialog renders and the loader shows during the deletion.
- [x] 3.4 Accessibility pass: accessible name and description, labelled email field, focus kept inside and returned to the menu trigger on close, `aria-live` for errors. Verify with the component tests (roles, labels, focus returned to the menu trigger).

## 4. Legal pending and deleted authors

- [x] 4.1 Confirm the menu and dialog work while the legal review is shown (the sidebar stays usable). Verify with a test in `legal-reacceptance.test.tsx` or the menu test that the item opens the dialog during a pending review; record the backend dependency (#204) in the test description.
- [x] 4.2 Locate where the app shows who wrote or created content (for example `connected-users.tsx`, thread authors, `use-tasks-events.tsx`) and determine whether any name is resolved from a user that can be deleted. Finding: threads and answers carry `userMetadata` resolved by the backend, which already answers a deleted user as "Deleted user" with no image, and the comment components render it, so no helper is needed (design D9). Verify with a `CommentAvatar` test for that user.

## 5. Copy, docs and checks

- [x] 5.1 Update the privacy policy source `code/content/legal/privacy-policy.md` only after Legal validates the wording; until then list the proposed changes (deletion exists, what stays, retention windows) in the PR description. Verify the page still builds and `legal-documents` tests pass.
- [x] 5.2 Run `npx tsc --noEmit`, `npx eslint components lib src store`, `npx prettier --write` on changed files and `npx vitest run`; verify all pass (the two ESLint errors in `feature-canvas.tsx` and `measure-tool.ts` are in files outside this change).
- [ ] 5.3 Manual checks against a dev backend with #204 deployed: a keyboard-only run of the dialog; deleting an account with and without rooms; deleting with a stale session (provider sign-in and return); leaving the provider without signing in (back button and reload); deleting while a legal review is pending.
