# Proposal

## Why

The backend (weavejs-backend#202, merged) now records and enforces the acceptance of the Terms and the Privacy Policy. Social sign-in is rejected with a 400 unless it carries the accepted documents at their current versions, and while a material version is pending every route that needs a session answers 403 `LEGAL_REACCEPTANCE_REQUIRED`. The frontend sends nothing at sign-in today, so once enforcement is on nobody can sign in, and it has no way to ask an existing user to accept a new version. See inditex/team-osozaratec#654 (the "Nice" items).

## What Changes

- Send the accepted documents (`legal-notice` and `privacy-policy`, at their current versions) with every social sign-in, on both screens that offer it.
- Show the backend's sign-in errors (missing, malformed, unknown document, version not current, identity token) as readable messages instead of a silent failure.
- Add a `material` flag to the front matter of the legal documents, next to `version` and `effective`, and read it in the document parser. It tells whether a version forces re-acceptance and must match the backend's `LEGAL_DOCUMENTS`.
- Add a re-acceptance step: when the status endpoint reports pending documents, or any request answers 403 `LEGAL_REACCEPTANCE_REQUIRED`, the content area shows the review of the new documents instead of the page. The Terms get one checkbox, the Privacy Policy is information, accepting posts the acceptance, and refusing signs the user out.
- Keep the legal pages, the cookie settings and sign out reachable while the re-acceptance is pending, so refusing never obstructs public notices or privacy rights.
- Out of scope: the backend (done), how the records are retained or read, and the wording itself, which Legal still has to validate.

## Capabilities

### New Capabilities

- `legal-reacceptance`: checking whether the signed-in user has to accept new versions, the review step that asks for it, and what happens on accept, refuse and failure.

### Modified Capabilities

- `legal-pages`: the acceptance before sign-in is now sent with the sign-in and its rejection is shown; the legal documents declare whether a version is material.

## Impact

- `code/lib/legal-documents.ts` and the three `code/content/legal/*.md` files: the `material` flag.
- `code/lib/sign-in.ts`, `code/components/session/session.login.tsx`, `code/components/room-access-link/room-access-link.tsx`, `code/components/legal/use-legal-consent.ts`: send the accepted documents and show errors.
- New: the status and acceptance API calls, the review step and its gate in the root layout, and a `fetch` wrapper that reacts to the 403.
- Backend contract (weavejs-backend `openspec/specs/legal-acceptance`): `GET /api/legal/acceptance/status`, `POST /api/legal/acceptance`, sign-in `additionalData.accepted`, the error codes above.
- Rollout order from the backend: release this frontend before enforcement is turned on, and keep `LEGAL_DOCUMENTS` in sync with the front matter.
