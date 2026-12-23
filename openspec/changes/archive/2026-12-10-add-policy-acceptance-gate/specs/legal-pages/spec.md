# Spec Delta

## MODIFIED Requirements

### Requirement: Legal terms acceptance before login
Every screen offering social login buttons (session login and room access link) SHALL show, before the buttons, one checkbox to accept the Terms and Conditions, and an information line stating that the visitor has read the Privacy Policy. The checkbox label SHALL read "I accept the Terms and Conditions", where "Terms and Conditions" links to the Legal Notice page. The information line SHALL read "By signing in you confirm you have read the Privacy Policy, which explains how we use your data", where "Privacy Policy" links to the Privacy Policy page. The Privacy Policy SHALL NOT have its own checkbox and SHALL NOT be described as accepted. Both links SHALL open in a new tab and SHALL announce that to assistive technology. The checkbox SHALL be unchecked by default and SHALL be marked as required. The Google and GitHub buttons SHALL be unavailable until it is checked, and SHALL stay reachable by keyboard and assistive technology while unavailable. Acceptance is client-side only and is not persisted. Choices about optional cookies SHALL NOT affect the checkbox or the sign-in.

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

#### Scenario: Cookie choices do not interfere
- **WHEN** the visitor has rejected optional cookies
- **THEN** the checkbox can still be checked and the sign-in still works
