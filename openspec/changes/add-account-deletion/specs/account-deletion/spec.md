# Spec Delta

## Purpose

Lets a signed-in user delete their showcase account and the data tied to it from the app, with clear information about what is erased, what stays, and what the user must do to confirm, so that deletion is a deliberate, understood and recoverable-from-failure action.

## ADDED Requirements

### Requirement: The user menu offers account deletion

The user menu SHALL offer a "Delete account & data" item, in the destructive style, placed after "Copy user ID" when that is shown and before a separator that precedes "Sign out". The item SHALL be shown wherever the menu shows its actions and SHALL NOT be shown where the menu shows only the user name. Choosing it SHALL open the deletion dialog and SHALL NOT delete anything by itself.

#### Scenario: Item placement
- **WHEN** the user opens the menu
- **THEN** "Delete account & data" appears above a separator, and "Sign out" appears below that separator

#### Scenario: Name-only menu
- **WHEN** the menu is shown in its name-only form
- **THEN** it has no deletion item

#### Scenario: Choosing the item
- **WHEN** the user chooses "Delete account & data"
- **THEN** the deletion dialog opens and no request to delete is sent

### Requirement: The dialog says what is erased and what stays

The dialog SHALL state that the action is permanent and cannot be undone. It SHALL list what is deleted: the rooms the user owns, with their number and names and all their content, the profile data, and the session and access to the showcase. It SHALL warn that other people collaborating in those rooms will lose access to them. It SHALL state that content the user added to rooms owned by other people stays in those rooms, that records kept for legal purposes are retained, and that backups and logs are not erased immediately. It SHALL NOT describe the deletion as immediate or universal erasure. While the list of owned rooms is loading the dialog SHALL say so and SHALL NOT allow confirming; if the list cannot be loaded the dialog SHALL say that and SHALL NOT allow confirming.

#### Scenario: User owns rooms
- **WHEN** the user owns 2 rooms and opens the dialog
- **THEN** the dialog shows "2 rooms" with their names among what will be deleted, and the warning about other collaborators

#### Scenario: User owns no rooms
- **WHEN** the user owns no rooms and opens the dialog
- **THEN** the dialog does not list rooms to be deleted and does not show the collaborators warning

#### Scenario: Content in other rooms
- **WHEN** the dialog is shown
- **THEN** it states that content added to other people's rooms stays, that legal records are kept, and that backups and logs are not erased immediately

#### Scenario: Preview unavailable
- **WHEN** the list of owned rooms cannot be loaded
- **THEN** the dialog says so and the confirm button cannot be used

### Requirement: Deletion is confirmed by typing the email

The confirm button SHALL be unavailable until the user has typed their own email in the field of the dialog; the comparison SHALL ignore letter case and surrounding spaces. The dialog SHALL tell the user to type that email, and SHALL say that the user may be asked to sign in again with their provider before the deletion is completed. The focus SHALL start on the cancel button.

#### Scenario: Email does not match
- **WHEN** the typed text differs from the user's email
- **THEN** the confirm button cannot be used

#### Scenario: Email matches
- **WHEN** the typed text equals the user's email apart from case and surrounding spaces
- **THEN** the confirm button can be used

#### Scenario: Cancel
- **WHEN** the user cancels or closes the dialog
- **THEN** nothing is deleted and the typed text is discarded

### Requirement: The user is asked to sign in again when the session is too old

When the backend refuses the deletion because the session is not recent enough, the app SHALL take the user through the sign-in with the provider they use and, on return, SHALL complete the deletion without asking for the email again. If the user abandons or fails the sign-in, nothing SHALL be deleted and the user SHALL stay signed in or be taken to the home signed out, but never in a state where the account is half deleted from the user's point of view.

#### Scenario: Recent session
- **WHEN** the user confirms and the session is recent
- **THEN** the deletion is requested without a provider sign-in

#### Scenario: Old session
- **WHEN** the user confirms and the backend says the session is not recent enough
- **THEN** the app sends the user to the provider sign-in and, after a successful return, requests the deletion

#### Scenario: Sign-in abandoned
- **WHEN** the user leaves the provider sign-in without completing it
- **THEN** no deletion happens and the app tells the user the account was not deleted

### Requirement: Deletion outcome

While the deletion is in progress the dialog SHALL show a pending state and SHALL NOT allow a second request. On success the app SHALL discard its cached data, take the user to the home, and show a message that the account was deleted. On failure the dialog SHALL stay open, SHALL say that the account was not deleted and that the user can try again, and SHALL leave the session as it was.

#### Scenario: Success
- **WHEN** the backend confirms the deletion
- **THEN** the user is on the home, signed out, with a message that the account was deleted

#### Scenario: Failure
- **WHEN** the backend answers with an error
- **THEN** the dialog stays open, says the account was not deleted and that the user can try again, and the user is still signed in

#### Scenario: Double activation
- **WHEN** the user activates the confirm button while a deletion is in progress
- **THEN** no second request is sent

### Requirement: Deletion stays reachable while a legal review is pending

While the review of new legal documents is shown, the user SHALL still be able to open the deletion dialog from the menu and delete the account, as they can sign out.

#### Scenario: Pending review
- **WHEN** the review of pending legal documents is shown and the user chooses "Delete account & data"
- **THEN** the deletion dialog opens and the deletion can be completed

### Requirement: Authors who no longer exist are shown neutrally

Wherever the app shows who wrote or created something, an author whose account has been deleted SHALL be shown with a neutral label such as "Deleted user", with no avatar or initials of a real person, and SHALL NOT cause an error, a blank name or a broken layout.

#### Scenario: Author deleted
- **WHEN** content in a room was written by a user whose account was deleted
- **THEN** it is shown as written by "Deleted user" and the rest of the content is unchanged

### Requirement: The dialog is accessible

The dialog SHALL be a modal dialog with an accessible name and description, keep keyboard focus inside while open, return focus to the menu trigger when closed, and be operable by keyboard alone. The email field SHALL have a visible label, and the state of the confirm button and any error SHALL be announced to assistive technology.

#### Scenario: Keyboard
- **WHEN** the user opens the dialog and uses only the keyboard
- **THEN** they can read the warning, type the email, cancel or confirm, and focus returns to the menu trigger on close

#### Scenario: Error announced
- **WHEN** the deletion fails
- **THEN** the error message is announced to assistive technology
