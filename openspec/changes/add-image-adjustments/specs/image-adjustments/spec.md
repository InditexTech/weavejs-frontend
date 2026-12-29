# Spec Delta

## Purpose

Lets users adjust and recolour a photo placed in a room, see the result live, and save it so that collaborators and every export show it.

## ADDED Requirements

### Requirement: Opening Adjust
The system SHALL let a user open Adjust for a single selected image from the image toolbar, the right-click menu and the properties panel, in both the docked and floating layouts. The Adjust controls SHALL be shown directly in the right sidebar whenever the image is selected, with no button to open them. The toolbar and menu entries SHALL show the sidebar if it is hidden and scroll to the controls. Remove background and flip SHALL be offered inside the Adjust section, grayscale as a color effect thumbnail and negate as a switch under the color effects, and the image toolbar SHALL NOT have an image manipulation menu.

#### Scenario: Open from the context menu with the sidebar hidden
- **WHEN** the right sidebar is hidden and the user picks "Adjust…" on an image
- **THEN** the sidebar is shown with the Adjust controls for that image

#### Scenario: Re-open an adjusted image
- **WHEN** the user opens Adjust on an image that was adjusted before
- **THEN** the controls show the saved values

### Requirement: Adjust availability
The system SHALL NOT allow adjusting when several elements are selected, when the image is an animated GIF, when the element is locked, when another user is adjusting it, when the room is disconnected, or when image processing features are turned off.

#### Scenario: GIF
- **WHEN** the selected image is a GIF
- **THEN** Adjust is disabled

#### Scenario: Another user is adjusting
- **WHEN** a second user selects an image that someone else is adjusting
- **THEN** they cannot open Adjust and they see that the image is being adjusted

### Requirement: Adjustment controls
The system SHALL offer sharpness (-100 to 100), brightness (-100 to 100), contrast (-100 to 100), saturation (0 to 400, 100 unchanged), temperature (1500 K to 11500 K, 6500 unchanged, lower is warmer), the presets Neutral, Warm, Cool, Bright, Crisp, Vivid, Soft and Dramatic, and the recolours none, grayscale, sepia, washout and a tint in any colour (with Navy, Terracotta and Forest suggested), plus an Invert colors (negate) switch that combines with any of them. Presets and color effects SHALL each be laid out as a single row that scrolls sideways, with arrows to scroll it. The custom tint and sliders SHALL be grouped under a Fine-tune title, with an action to reset the sliders once one has moved. The temperature control SHALL indicate which end is warm and which is cool. Each slider SHALL have a field to type its value, and presets and recolours SHALL be shown as thumbnails of the picture, inverted while negate is on.

#### Scenario: Recolour replaces colour controls
- **WHEN** grayscale, sepia or a tint is selected
- **THEN** saturation and temperature are dimmed

### Requirement: Local live preview
The system SHALL show every change on the canvas without saving it, visible only to the user adjusting. Compare SHALL show the original picture while held. Cancel or deselecting the image SHALL discard unapplied changes. The image SHALL be locked for other users only while there are unapplied changes.

#### Scenario: Cancel
- **WHEN** the user moves sliders and presses Cancel
- **THEN** the image looks as it did before and nothing changed in the room

#### Scenario: Collaborator during preview
- **WHEN** a user moves a slider
- **THEN** other users' view of the image does not change

### Requirement: Apply
Apply SHALL save the adjusted picture at the original's full resolution and replace the picture of the same element, keeping position, size, crop, flip and rotation. Adjustments SHALL always be computed from the original picture. Apply SHALL be a single undo step and SHALL only be offered, with Cancel, when something changed.

#### Scenario: Apply succeeds
- **WHEN** the user presses Apply
- **THEN** the button shows "Applying…", no message announces success, and collaborators see the adjusted picture without reloading

#### Scenario: Undo and redo
- **WHEN** the user undoes an Apply and then redoes it
- **THEN** the previous picture returns and then the adjusted one

#### Scenario: Export after Apply
- **WHEN** the user exports the page, a frame or the room after Apply, in the browser or on the server
- **THEN** the export contains the adjusted picture

#### Scenario: Neutral values on an adjusted image
- **WHEN** the user returns every control to unchanged on an adjusted image and presses Apply
- **THEN** the image is reset to its original without uploading a new file

### Requirement: Apply failures
When Apply fails, the system SHALL leave the room unchanged, keep the chosen values and let the user retry. A picture too large to process SHALL produce a message saying so.

#### Scenario: Upload rejected
- **WHEN** the upload fails
- **THEN** an error with a retry option is shown and the element keeps its previous picture

#### Scenario: Element removed while applying
- **WHEN** the image is deleted or its picture replaced before Apply finishes
- **THEN** the result is discarded and the element is not recreated or overwritten

### Requirement: Reset
Reset SHALL bring back the original picture and clear the saved adjustments, as a single undo step.

#### Scenario: Reset an adjusted image
- **WHEN** the user presses Reset
- **THEN** the original picture is shown, the controls are neutral and undo restores the adjusted picture

### Requirement: Flip and negate in place
Flip and Negate SHALL change the selected image itself, without adding a separate image to the canvas. Negate SHALL invert the colours, keep the other adjustments, and be removed by negating again or by Reset. Picking a color effect, None included, SHALL NOT change negate. Negate and grayscale SHALL preview on the image and be saved with Apply.

#### Scenario: Negate twice
- **WHEN** the user negates an image and then negates it again
- **THEN** it looks as it did before

#### Scenario: Flip
- **WHEN** the user flips an image
- **THEN** collaborators see it flipped and undo restores it

### Requirement: Copies are independent images
When "A copy" is chosen, Apply, flip and background removal SHALL leave the selected image as it is and put the result in a new image beside it. The copy SHALL have no saved adjustments and no original to go back to.

#### Scenario: Copy of an inverted image
- **WHEN** the user applies Invert colors to a copy
- **THEN** the copy looks inverted, its controls are neutral and it offers no "Back to original"
