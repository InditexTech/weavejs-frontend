# clipboard-access Specification

## Purpose

Defines how the showcase copies and pastes canvas content and how it explains a browser that blocks clipboard access, so users know how to recover instead of retrying.

## Requirements

### Requirement: Keyboard copy and paste work without clipboard permission
With clipboard access blocked, Ctrl/Cmd+C and Ctrl/Cmd+V SHALL copy and paste nodes, and SHALL paste external text and images.

#### Scenario: Paste nodes with access blocked
- **WHEN** access is blocked and the user copies nodes and presses Ctrl/Cmd+V
- **THEN** the nodes are pasted and "Pasted" is shown

#### Scenario: Paste external text with access blocked
- **WHEN** access is blocked and the user presses Ctrl/Cmd+V with text in the system clipboard
- **THEN** a text node with that text is created

#### Scenario: Paste external image with access blocked
- **WHEN** access is blocked and the user presses Ctrl/Cmd+V with an image in the system clipboard
- **THEN** the image is uploaded and added to the canvas

#### Scenario: Text and image together
- **WHEN** the clipboard holds both text and an image
- **THEN** only the text node is created

### Requirement: Menu and button paste read the clipboard
Menu, button and "Paste clipboard here" paste SHALL keep reading text and images from the Clipboard API when access is allowed.

#### Scenario: Paste external text from the menu
- **WHEN** access is allowed and the user picks paste from the menu with text in the clipboard
- **THEN** a text node with that text is created

### Requirement: Blocked clipboard is explained
When menu, button or "Paste clipboard here" copy or paste fails because the browser blocks clipboard access, the showcase SHALL show one message saying the browser is blocking the clipboard, that it can be allowed in the site settings, and that Ctrl/Cmd+C and V still work. It SHALL NOT say "Try again".

#### Scenario: Paste blocked from the menu
- **WHEN** the user picks paste and the browser blocks access
- **THEN** a toast explains the block and the keyboard alternative

#### Scenario: Copy blocked from a button
- **WHEN** the user presses the copy button and the browser blocks access
- **THEN** the same explanation is shown

#### Scenario: Repeated attempts
- **WHEN** the user triggers the blocked action again while the message is visible
- **THEN** there is still one message

### Requirement: Unavailable clipboard API is told apart
When the Clipboard API is not available (for example an insecure page), the showcase SHALL show a message that does not suggest changing site settings and points to Ctrl/Cmd+C and V.

#### Scenario: API unavailable
- **WHEN** a menu copy or paste fails because the Clipboard API is not available
- **THEN** the message says so and does not mention site settings

### Requirement: Other copy and paste failures keep the retry message
Failures that are not a block or unavailability SHALL keep the existing generic message.

#### Scenario: Unknown paste error
- **WHEN** paste fails with an unrecognised error
- **THEN** "Couldn't read from the clipboard. Try again." is shown

### Requirement: Copy progress does not stay open
The "Copying…" toast SHALL close when the copy finishes, succeeds or fails, including keyboard copy.

#### Scenario: Keyboard copy
- **WHEN** the user presses Ctrl/Cmd+C with nodes selected
- **THEN** "Copied" is shown and no "Copying…" toast remains
