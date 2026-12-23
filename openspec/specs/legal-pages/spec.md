# legal-pages Specification

## Purpose

Public, Markdown-driven legal pages (cookies policy, legal notice, privacy policy), their routes, layout, sidebar links, coming-soon reachability, and the legal terms acceptance required before social login.

## Requirements
### Requirement: Public legal page routes
The showcase SHALL serve three public pages at `/cookies-policy`, `/legal-notice` and `/privacy-policy`, in English, without a language segment in the path. Each page SHALL be served at its own URL without redirects and SHALL set its own document title. The pages SHALL NOT require a user session or backend call.

#### Scenario: Page is reachable
- **WHEN** a visitor requests `/cookies-policy`, `/legal-notice` or `/privacy-policy`
- **THEN** the response status is 200, the URL is unchanged, and the document title identifies that page

#### Scenario: No session
- **WHEN** an unauthenticated visitor opens a legal page
- **THEN** the page renders its content; the sidebar's optional session lookup does not block it

### Requirement: Markdown-driven content
Each legal page SHALL render the Markdown file of the same name in `code/content/legal/` (`cookies-policy.md`, `legal-notice.md`, `privacy-policy.md`). Replacing those files SHALL be sufficient to change the published text. Until final texts are provided, the files SHALL contain placeholder content exercising headings, paragraphs, lists, a table and a link.

#### Scenario: Content from file
- **WHEN** `privacy-policy.md` is edited and the app is rebuilt
- **THEN** `/privacy-policy` shows the new text with no code change

### Requirement: Safe Markdown rendering
The renderer SHALL support GitHub-flavoured Markdown (headings, lists, tables, links) styled as a readable document, and SHALL NOT render raw HTML embedded in the Markdown.

#### Scenario: Raw HTML ignored
- **WHEN** the Markdown contains `<script>` or other raw HTML
- **THEN** it is not rendered as HTML elements

#### Scenario: Table and links
- **WHEN** the Markdown contains a table and a link
- **THEN** they render as a table and an anchor

### Requirement: Legal page layout
Each legal page SHALL use the same two-area layout as the home pages: the showcase left sidebar on the left (at desktop widths) and, in the free area, the page title followed by the rendered Markdown, left-aligned and constrained to a readable width.

#### Scenario: Content area
- **WHEN** a legal page is shown at a desktop width
- **THEN** the sidebar is on the left and the title and Markdown start at the left of the remaining area

### Requirement: Sidebar links
The left sidebar SHALL show `COOKIES POLICY`, `LEGAL NOTICE` and `PRIVACY POLICY` links below DEPENDENCIES, pointing to the three routes and opening in the same tab. They SHALL appear on the home, standalone home and room access pages.

#### Scenario: Sidebar navigation
- **WHEN** the visitor clicks `LEGAL NOTICE` in the sidebar
- **THEN** the browser navigates to `/legal-notice` in the same tab

### Requirement: Reachable in coming-soon mode
When coming-soon mode is enabled, the three legal paths SHALL remain reachable and SHALL NOT be replaced by the coming-soon page.

#### Scenario: Allow-listed
- **WHEN** coming-soon mode is on and `isAllowedPath` is evaluated for each legal path (with or without a trailing slash)
- **THEN** it returns true

### Requirement: Legal terms acceptance before login
Every screen offering social login buttons (session login and room access link) SHALL show, before the buttons, one checkbox to accept the Terms and Conditions, and an information line stating that the visitor has read the Privacy Policy. The checkbox label SHALL read "I accept the Terms and Conditions", where "Terms and Conditions" links to the Legal Notice page. The information line SHALL read "By signing in you confirm you have read the Privacy Policy, which explains how we use your data", where "Privacy Policy" links to the Privacy Policy page. The Privacy Policy SHALL NOT have its own checkbox and SHALL NOT be described as accepted. Both links SHALL open in a new tab and SHALL announce that to assistive technology. The checkbox SHALL be unchecked by default and SHALL be marked as required. The Google and GitHub buttons SHALL be unavailable until it is checked, and SHALL stay reachable by keyboard and assistive technology while unavailable. Acceptance is not persisted in the browser. When a sign-in starts, the screen SHALL send the Legal Notice and the Privacy Policy, each at its current version, as the accepted documents of that sign-in. If the sign-in is rejected for its acceptance, the screen SHALL show a message that says what to do and SHALL NOT leave the visitor on the loader. Choices about optional cookies SHALL NOT affect the checkbox or the sign-in.

#### Scenario: Unchecked by default
- **WHEN** a screen with the login buttons is shown
- **THEN** the checkbox is unchecked and marked as required, and the Google and GitHub buttons are unavailable

#### Scenario: Unchecked blocks login
- **WHEN** the visitor activates the Google or GitHub button while the checkbox is unchecked
- **THEN** no sign-in is started, the checkbox is marked invalid, an error "Accept the Terms and Conditions to continue." is shown and announced, and focus moves to the checkbox

#### Scenario: Buttons are reachable while unavailable
- **WHEN** the checkbox is unchecked and the visitor moves through the page with the keyboard
- **THEN** the Google and GitHub buttons receive focus and are announced as unavailable

#### Scenario: Checked enables login
- **WHEN** the visitor checks the checkbox
- **THEN** the buttons become available and any error is removed

#### Scenario: Terms accepted, Privacy Policy acknowledged
- **WHEN** the visitor reads the acceptance block
- **THEN** only the Terms and Conditions have a checkbox, and the Privacy Policy appears in an information line, not as an acceptance

#### Scenario: Policies readable without losing state
- **WHEN** the visitor opens a policy link
- **THEN** it opens in a new tab, the link announces that it opens in a new tab, and the login screen is unchanged

#### Scenario: Works for both providers
- **WHEN** the checkbox is checked and the visitor activates the Google or the GitHub button
- **THEN** the sign-in with that provider starts

#### Scenario: Accepted documents travel with the sign-in
- **WHEN** a sign-in starts with the checkbox checked
- **THEN** the request carries the Legal Notice and the Privacy Policy, each at its current version

#### Scenario: Rejected for its acceptance
- **WHEN** the sign-in is rejected because the acceptance is missing, malformed, names an unknown document or a version that is not current
- **THEN** the loader goes away and a message says that the acceptance could not be sent and to reload the page and try again

#### Scenario: Cookie choices do not interfere
- **WHEN** the visitor has rejected optional cookies
- **THEN** the checkbox can still be checked and the sign-in still works

### Requirement: Home sidebar groups
The home sidebar SHALL group its policy links under a LEGAL title and GITHUB, DOCUMENTATION and DEPENDENCIES under a RESOURCES title, and SHALL show the user menu last.

#### Scenario: User menu
- **WHEN** a logged-in user opens the user menu
- **THEN** it offers COPY USER ID and SIGN OUT

### Requirement: Legal documents declare their version
Each legal document SHALL declare in its front matter its `version`, its `effective` date and whether the version is `material`, meaning that users who accepted an earlier version have to accept it again. `material` SHALL be `true` or `false` and SHALL default to `false` when it is absent. A document without a `version` or without an ISO `effective` date SHALL be refused when the documents are loaded. A `material` value that is neither `true` nor `false` SHALL be refused.

#### Scenario: Material version
- **WHEN** a document declares `material: true`
- **THEN** its version is read as one that forces re-acceptance

#### Scenario: Flag absent
- **WHEN** a document declares no `material`
- **THEN** its version is read as not material

#### Scenario: Invalid flag
- **WHEN** a document declares `material: maybe`
- **THEN** loading the documents fails with an error naming the document

#### Scenario: Missing version
- **WHEN** a document has no `version` or an `effective` date that is not an ISO date
- **THEN** loading the documents fails with an error naming the document
