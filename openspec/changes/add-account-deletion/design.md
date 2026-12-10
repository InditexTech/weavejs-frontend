# Design

## Context

- The user menu (`showcase.user-menu.tsx`) already offers Sign out through a small zustand store (`store/sign-out.ts`) and a confirmation dialog (`sign-overlay/sign-out-confirm.tsx`) mounted once in `SignOverlay`. `ConfirmDialog` already has a `danger` tone that starts focus on Cancel and accepts extra content between the description and the footer. `DropdownMenuItem` already supports `variant="destructive"` (`#ff6b6b`, focus `#ff2c2c`), which `room.menu-style.ts` documents as the menu's destructive style.
- Auth is better-auth through `authClient` (`basePath: /weavebff/api/auth`). Sign-in sends the accepted legal documents as `additionalData`; the backend refuses a sign-in without them.
- The backend work, InditexTech/weavejs-backend#204, is already merged: `deleteUser` is enabled with `freshAge` of 5 minutes, an owned-rooms preview endpoint sits in the legal router (reachable while a legal review is pending), and erasure removes owned rooms, memberships and access rows. Authored content in other rooms and legal acceptance rows are left in place by decision. A user whose account was deleted is already resolved by the backend to `{ name: "Deleted user", email: "" }` with no image.
- Re-authentication for deletion has its own sign-in: `additionalData: { intent: "delete-account" }` without `accepted`, so a user with a pending re-acceptance can still delete.
- See proposal.md for motivation and specs/account-deletion/spec.md for behavior.

## Goals / Non-Goals

**Goals:**
- One account-deletion flow that mirrors the sign-out flow's structure (store plus dialog mounted in `SignOverlay`), so loaders, errors and navigation behave the same way.
- Truthful copy: never claim instant or universal erasure.

**Non-Goals:**
- Export or portability, live-session disconnect, and any change to what the backend erases.
- Changing the sign-out flow or the legal re-acceptance flow.

## Decisions

**D1. Mirror the sign-out structure.** A `useDeleteAccount` store (`open`, `pending`, `preview`, `error`, `ask`, `cancel`, `confirm`) and a `DeleteAccountDialog` mounted next to `SignOutConfirm` in `SignOverlay`. The menu item only calls `ask()`.
- Alternative: local state inside the menu. Rejected: the menu unmounts when it closes, which would drop the dialog, and `feature-room` renders the menu in several places.

**D2. Menu order and style.** Items: Copy user ID (when shown), Delete account & data, separator, Sign out. The item uses `variant="destructive"` with a `Trash2` icon at the same `MENU_ITEM` height. No new style is added; `AGENTS.md` forbids restyling at the call site and the destructive variant already exists. The earlier mockup placed the entry in the sidebar below Sign out; the agreed order for this change is above the separator and Sign out.

**D3. Dialog on `ConfirmDialog`.** `tone="danger"`, extra content for the list of rooms, the "what stays" notes and the email field; the confirm button is controlled by the email match. `ConfirmDialog` is extended only if it cannot disable confirm independently of `pending` (it currently takes no `confirmDisabled`); a small optional prop is the expected change.
- Alternative: a bespoke `Dialog`. Rejected: loses the focus-on-cancel behavior and the visual consistency with sign-out.

**D4. Email match.** Trim and compare case-insensitively with the session user's email. This is a friction step, not security; the identity check is the provider sign-in.

**D5. Preview.** `getDeletionPreview` in `code/api/account/` calls `GET {VITE_APP_HOST}/weavebff/api/legal/account-deletion/preview` with credentials, next to the legal endpoints, and reads `{ count, rooms: [{ roomId, name }] }`. The store calls it when the dialog opens and ignores a late answer to a question that was closed. Errors and loading disable confirm (spec).

**D6. Deletion and re-authentication.** Confirm calls `authClient.deleteUser()`. better-auth answers `SESSION_EXPIRED` for a session older than 5 minutes.
- On that error the store reads the linked provider with `authClient.listAccounts()` (Google or GitHub), saves a timestamp in `sessionStorage` (no email, no PII), and starts `authClient.signIn.social({ provider, callbackURL: <current path + "#resume-account-deletion">, additionalData: { intent: "delete-account" } })`, with no `accepted` documents.
- A hook mounted in `SignOverlay` goes on with the deletion only when all of these hold: a session exists, the address carries `#resume-account-deletion`, and the tab holds a timestamp of less than 5 minutes. It removes the mark and the timestamp first. Coming back to the app any other way, or later, deletes nothing. The hash is used instead of a query parameter so that the router cannot drop it.
- A user who leaves the provider without signing in is told that nothing was deleted: by the dialog if the page comes back from the browser cache (`pageshow` with `persisted`, the dialog would otherwise stay on "deleting"), or by a message if the page is loaded again with the timestamp still in the tab.
- Alternative: password or email-token deletion. Rejected: there are no passwords (`emailAndPassword` disabled) and emailing a link adds a mail dependency the backend does not have.

**D7. Success and failure.** Clear the query cache and navigate home through the same `goHome` as sign-out (now shared inside `SignOverlay`), with the sign-out `ending` flag raised meanwhile so that pages that need a session do not send the user to the sign-in, then toast "Your account was deleted". The sign-out loader is not reused: its label says "Signing out". Failure keeps the dialog open with an announced message and leaves the session untouched. Returning from the provider shows the dialog in a "Finishing the deletion" state until it ends.

**D8. Legal pending.** The review renders inside the showcase shell, so the sidebar and its user menu stay available, and `SignOverlay` is mounted at the root. The item needs no special handling; a test keeps it so. The backend answers the preview and the deletion without the acceptance guard, and re-authentication with the `delete-account` intent.

**D9. Deleted authors.** Nothing to add in the frontend. Threads and answers carry `userMetadata` resolved by the backend, which answers a deleted user as `{ name: "Deleted user", email: "" }` with no image, and the comment components render `userMetadata.name` and its initials ("DU"). A test on `CommentAvatar` keeps this. Live presence (connected users) shows people who are connected, who by definition still have an account.

**D10. Focus.** The menu item unmounts when chosen, so Radix cannot give the focus back to what opened the dialog. The menu passes its trigger button to `ask()`, the store keeps it, and the dialog puts the focus there when it closes if it is still in the page (`ConfirmDialog` gains an optional `onCloseAutoFocus`).

## Risks / Trade-offs

- [A returning user could trigger a deletion they did not confirm] → The deletion goes on only with the address mark, a recent timestamp of this tab and a session; all are cleared on first use (D6).
- [The `delete-account` intent is a contract with the backend] → Covered by the store test that the re-authentication carries the intent and no `accepted`; if the backend changes it, that test and the helper change together.
- [Preview and deletion could disagree, for example a room created after the preview] → The dialog says what was known when it opened; the backend deletes all owned rooms at deletion time. Accepted.
- [A failure between app-data erasure and auth deletion] → The backend is retry-safe (#204); the dialog offers "try again". The user is never told the account is deleted until it is.
- [Typed email is cumbersome on mobile] → Accepted: it is the agreed confirmation step and the field uses `autocomplete="off"` and `inputmode="email"`.
- [Copy needs Legal validation] → Strings are kept together in the dialog component so they are easy to change, as the sign-in checkbox copy was.

## Migration Plan

No data migration. Ship behind the backend change: the menu item is only useful once #204 is deployed, so it is released after it (or hidden behind a flag if the order cannot be guaranteed). Rollback is removing the menu item.

## Open Questions

- Final copy of the retention window for backups and logs, once operations states it. Until then the dialog says they are "not erased immediately".
- The wording needs Legal's validation, as the sign-in copy did.
