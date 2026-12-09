// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { HelpCategory } from "@/components/room-components/help/help-shortcuts-data";
import { TOOLBAR_SHORTCUTS } from "../../hooks/use-toolbar-hotkeys";

/** The shortcuts of a standalone image, as the panel lists them. */
export const STANDALONE_HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "tools",
    label: "Tools",
    shortcuts: [
      { label: "Move tool", hotkey: TOOLBAR_SHORTCUTS.moveTool },
      { label: "Select tool", hotkey: TOOLBAR_SHORTCUTS.selectionTool },
      { label: "Rectangle tool", hotkey: TOOLBAR_SHORTCUTS.rectangleTool },
      { label: "Line tool", hotkey: TOOLBAR_SHORTCUTS.strokeTool },
      { label: "Brush tool", hotkey: TOOLBAR_SHORTCUTS.brushTool },
      { label: "Image tool", hotkey: TOOLBAR_SHORTCUTS.imageTool },
      { label: "Rich text tool", hotkey: TOOLBAR_SHORTCUTS.richTextTool },
      { label: "Eraser tool", hotkey: TOOLBAR_SHORTCUTS.eraserTool },
    ],
  },
  {
    id: "annotate",
    label: "Annotate",
    shortcuts: [
      { label: "Measure tool", hotkey: TOOLBAR_SHORTCUTS.customMeasureTool },
      { label: "Comment tool", hotkey: TOOLBAR_SHORTCUTS.commentTool },
    ],
  },
  {
    id: "zoom",
    label: "Zoom",
    shortcuts: [
      { label: "Zoom in", hotkey: "Mod++" },
      { label: "Zoom out", hotkey: "Mod+-" },
      { label: "Fit to screen", hotkey: "Shift+1" },
      { label: "Fit to selection", hotkey: "Shift+2" },
      { label: "Fit to image", hotkey: "Shift+3" },
    ],
  },
  {
    id: "selection",
    label: "Selection",
    shortcuts: [
      { label: "Select all", hotkey: "Shift+Mod+A" },
      { label: "Select none", hotkey: "Shift+Esc" },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    shortcuts: [
      { label: "Undo", hotkey: "Shift+Mod+," },
      { label: "Redo", hotkey: "Shift+Mod+." },
    ],
  },
  {
    id: "arrange",
    label: "Arrange",
    shortcuts: [
      { label: "Bring to front", hotkey: "]" },
      { label: "Move up", hotkey: "Mod+]" },
      { label: "Move down", hotkey: "Mod+[" },
      { label: "Send to back", hotkey: "[" },
    ],
  },
];
