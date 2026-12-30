// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  ORDER_SHORTCUTS,
  SELECTION_CATEGORY,
  UNDO_REDO_SHORTCUTS,
  zoomCategory,
  type HelpCategory,
} from "@/components/room-components/help/help-shortcuts-data";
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
      { label: "Measure tool", hotkey: TOOLBAR_SHORTCUTS.measureTool },
      { label: "Linear measure, other side", hotkey: "Alt+Click" },
      { label: "Comment tool", hotkey: TOOLBAR_SHORTCUTS.commentTool },
    ],
  },
  zoomCategory("image"),
  SELECTION_CATEGORY,
  { id: "edit", label: "Edit", shortcuts: UNDO_REDO_SHORTCUTS },
  { id: "arrange", label: "Arrange", shortcuts: ORDER_SHORTCUTS },
];
