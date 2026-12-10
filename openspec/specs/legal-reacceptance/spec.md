# legal-reacceptance Specification

## Purpose

Asks a signed-in user to accept new material versions of the Terms and the Privacy Policy, and keeps the public notices and the way out reachable while that is pending, so the service is only used with the current documents accepted and refusing never hides what a person has a right to read.

## Requirements
### Requirement: Pending documents are checked for a signed-in user
When a user is signed in, the system SHALL ask the backend which legal documents are pending for the user, once the session is known and again when the page regains focus. A user with no session SHALL NOT be asked and SHALL NOT see the review. A failed check SHALL NOT show the review and SHALL NOT sign the user out.

#### Scenario: Up to date
- **WHEN** a signed-in user has no pending document
- **THEN** the pages are shown as usual

#### Scenario: Pending after sign-in
- **WHEN** a signed-in user has a pending document
- **THEN** the review of the pending documents is shown in the content area instead of the page

#### Scenario: Pending published while the page is open
- **WHEN** the page regains focus and a document has become pending
- **THEN** the review is shown without a reload

#### Scenario: Signed out
- **WHEN** nobody is signed in
- **THEN** no check is made and no review is shown

#### Scenario: Check fails
- **WHEN** the check cannot be completed
- **THEN** the page stays as it is and the user is not signed out

### Requirement: A refused request opens the review
When any request the app makes is answered with 403 and the code `LEGAL_REACCEPTANCE_REQUIRED`, the system SHALL show the review of the pending documents listed in the answer. The request SHALL NOT be retried by itself.

#### Scenario: Refused while using a page
- **WHEN** a request is answered with 403 `LEGAL_REACCEPTANCE_REQUIRED` and a list of pending documents
- **THEN** the review of those documents is shown

#### Scenario: Other refusals
- **WHEN** a request is answered with another 403
- **THEN** the review is not shown

### Requirement: The review asks for the Terms and informs of the Privacy Policy
The review SHALL name each pending document with its new version and effective date, and SHALL link to the new version and to the version the user accepted before, each opening in a new tab and announcing that. When the Terms are pending, the review SHALL show one checkbox, unchecked, marked as required, to accept the new Terms and Conditions. The Privacy Policy SHALL NOT have a checkbox: when it is pending, the review SHALL state that by continuing the user confirms having read the new Privacy Policy. The button to accept SHALL stay reachable by keyboard while the checkbox is unchecked. Activating it while the checkbox is unchecked SHALL post nothing, mark the checkbox invalid, show and announce the error "Accept the Terms and Conditions to continue." and move focus to the checkbox.

#### Scenario: Both documents pending
- **WHEN** the Terms and the Privacy Policy are pending
- **THEN** both are named with their versions and links, one checkbox accepts the Terms, and a line informs of the Privacy Policy

#### Scenario: Only the Terms pending
- **WHEN** only the Terms are pending
- **THEN** the review shows the checkbox and does not claim that the Privacy Policy changed

#### Scenario: Only the Privacy Policy pending
- **WHEN** only the Privacy Policy is pending
- **THEN** the review shows no checkbox and the button to continue is available

#### Scenario: Accepting without the checkbox
- **WHEN** the user activates the button while the checkbox is unchecked
- **THEN** nothing is posted, the checkbox is marked invalid, the error is announced and focus moves to the checkbox

#### Scenario: Links
- **WHEN** the user opens a link of the review
- **THEN** it opens in a new tab and the review stays as it was

### Requirement: Accepting posts every pending document
When the user accepts, the system SHALL post every pending document at its current version to the backend, and on success SHALL remove the review and show the page the user was on. While the post is in progress the button SHALL NOT be usable a second time. If the post fails, the review SHALL stay, a message SHALL say that the acceptance could not be saved and to try again, and the user SHALL be able to try again or sign out. If the backend answers that a version is no longer current, the review SHALL refresh the pending documents and show the new ones.

#### Scenario: Accepted
- **WHEN** the user accepts and the backend confirms
- **THEN** the review goes away and the page the user was on is shown

#### Scenario: Double activation
- **WHEN** the button is activated again while the post is in progress
- **THEN** only one post is made

#### Scenario: Post fails
- **WHEN** the post fails
- **THEN** the review stays with an announced message and the user can try again or sign out

#### Scenario: Version moved on
- **WHEN** the backend rejects the post because a version is no longer current
- **THEN** the review shows the documents that are now pending

### Requirement: Refusing signs the user out
The review SHALL offer to sign out. Signing out SHALL end the session and take the user to the home, as signing out does anywhere else, and SHALL NOT delete any data of the user.

#### Scenario: Refuse
- **WHEN** the user chooses to sign out from the review
- **THEN** the session ends and the user is taken to the home

### Requirement: Public notices stay reachable while the review is pending
While the review is shown, the sidebar SHALL stay usable: the Legal Notice, the Privacy Policy, the Cookies Policy and the Help pages, the cookie settings and the way to sign out SHALL be reachable, and those pages SHALL show their content without asking for the acceptance. Pages that need a session SHALL show the review instead of their content.

#### Scenario: Reading the Privacy Policy
- **WHEN** the review is shown and the user opens the Privacy Policy from the sidebar
- **THEN** the page is shown and the review is not in its way

#### Scenario: Help
- **WHEN** the review is shown and the user opens the Help page
- **THEN** the page is shown and the review is not in its way

#### Scenario: Cookie settings
- **WHEN** the review is shown and the user opens the cookie settings
- **THEN** they open as usual

#### Scenario: A page that needs a session
- **WHEN** the review is pending and the user opens a room or a use case
- **THEN** the review is shown instead of the page

### Requirement: The review is accessible
The review SHALL have a heading naming what changed, SHALL announce itself to assistive technology when it appears, SHALL be reachable and operable with the keyboard only, and SHALL NOT trap the focus away from the sidebar.

#### Scenario: Appears
- **WHEN** the review appears
- **THEN** its heading is announced and focus is placed on it

#### Scenario: Keyboard only
- **WHEN** the user moves through the review with the keyboard
- **THEN** every link, the checkbox, the buttons and the sidebar can be reached and activated
