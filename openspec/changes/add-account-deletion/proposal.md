# Proposal

## Why

Issue inditex/team-osozaratec#657 (criteria 3 and 5) asks for a working way to delete a showcase account and its data, with honest information about what is and is not erased. The Privacy Policy already says data is kept "until you decide to delete your account", but the app has no such action: the user menu offers only "Copy user ID" and "Sign out".

## What Changes

- Add a **Delete account & data** item to the user menu, above a new separator and above Sign out, in the destructive style that the dropdown item already supports.
- Add a confirmation dialog that lists what is deleted (the rooms the user owns, with their count and names; the profile; the session), what stays (content the user added to other people's rooms; records kept for legal purposes), that backups and logs are not erased instantly, and that deletion cannot be undone. The user confirms by typing their email.
- Call the backend deletion (better-auth `deleteUser`) once the user confirms. If the session is too old to delete, send the user through the provider sign-in and finish the deletion on return.
- On success, clear the local state, take the user to the home and confirm with a message. On failure, keep the account untouched and say so.
- Keep the action reachable while a legal re-acceptance is pending: a user who refuses new terms must still be able to leave.
- Show authors whose account no longer exists as a neutral label instead of failing or showing blanks, wherever the app shows who wrote something.
- Out of scope: data export or portability (criterion 4), the privacy request channel and procedures (criteria 1 and 2, already done), disconnecting live collaboration sessions, and the backend itself (InditexTech/weavejs-backend#204). The database wipe is separate (InditexTech/weavejs-backend#205).

## Capabilities

### New Capabilities

- `account-deletion`: the menu entry, the confirmation dialog and its wording, the identity re-check, the deletion flow and its outcomes, and the display of authors who no longer exist.

### Modified Capabilities

None. `legal-reacceptance` already requires the way out to stay reachable and that signing out deletes nothing; account deletion is a separate action and does not change those requirements.

## Impact

- `code/components/showcase/showcase.user-menu.tsx` and its test: new item and separator, in the destructive variant.
- New dialog component and store in `code/components/` and `code/store/`, modelled on `sign-out-confirm.tsx` and `store/sign-out.ts`, using `ConfirmDialog` with `tone="danger"`.
- New API helper for the deletion preview, and use of `authClient.deleteUser()` from `code/lib/auth.client.ts`.
- Provider re-sign-in reuses `code/lib/sign-in.ts`; its interaction with the legal-acceptance check on sign-in needs a backend answer (see design, open questions).
- Where the app renders an author name for content, a fallback for deleted users (to be located during implementation).
- Depends on backend issue InditexTech/weavejs-backend#204 (deletion preview endpoint, `deleteUser` enabled with a short `freshAge`). The Privacy Policy text may need a Legal-validated update about deletion, what stays, and the retention windows.
- No new dependencies.
