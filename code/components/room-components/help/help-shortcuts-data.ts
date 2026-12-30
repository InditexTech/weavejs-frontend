// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { STICKY_NOTE_ENABLED } from "@/lib/sticky-note";
import { PENS_AND_ERASER_AVAILABLE } from "@/lib/pens-eraser/availability";
import { STROKE_ERASER_SHORTCUT_LABEL } from "@/lib/pens-eraser/shortcut";

export type HelpShortcut = {
  label: string;
  /** In the format of the hotkeys library: modifiers and key joined by "+". */
  hotkey: string;
  /** Only listed when this feature is on. */
  requires?: "threads" | "sticky-note" | "pens";
};

export type HelpFeatures = { threads: boolean };

/** Whether a shortcut works in this build and room. */
export function isShortcutAvailable(
  shortcut: HelpShortcut,
  { threads }: HelpFeatures,
): boolean {
  switch (shortcut.requires) {
    case "threads":
      return threads;
    case "sticky-note":
      return STICKY_NOTE_ENABLED;
    case "pens":
      return PENS_AND_ERASER_AVAILABLE;
    default:
      return true;
  }
}

export type HelpCategory = {
  id: string;
  label: string;
  shortcuts: HelpShortcut[];
};

/** The zoom shortcuts; the last one fits what the page is about ("page", "image"). */
export const zoomCategory = (whole: string): HelpCategory => ({
  id: "zoom",
  label: "Zoom",
  shortcuts: [
    { label: "Zoom in", hotkey: "Mod++" },
    { label: "Zoom out", hotkey: "Mod+-" },
    { label: "Fit to screen", hotkey: "Shift+1" },
    { label: "Fit to selection", hotkey: "Shift+2" },
    { label: `Fit to ${whole}`, hotkey: "Shift+3" },
  ],
});

export const SELECTION_CATEGORY: HelpCategory = {
  id: "selection",
  label: "Selection",
  shortcuts: [
    { label: "Select all", hotkey: "Shift+Mod+A" },
    { label: "Select none", hotkey: "Shift+Esc" },
  ],
};

export const UNDO_REDO_SHORTCUTS: HelpShortcut[] = [
  { label: "Undo", hotkey: "Shift+Mod+," },
  { label: "Redo", hotkey: "Shift+Mod+." },
];

export const ORDER_SHORTCUTS: HelpShortcut[] = [
  { label: "Bring to front", hotkey: "]" },
  { label: "Move up", hotkey: "Mod+]" },
  { label: "Move down", hotkey: "Mod+[" },
  { label: "Send to back", hotkey: "[" },
];

/** Every shortcut of the app that the panel lists, by category: the one source of the panel. */
export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "tools",
    label: "Tools",
    shortcuts: [
      { label: "Select tool", hotkey: "S" },
      { label: "Move tool", hotkey: "M" },
      { label: "Frame tool", hotkey: "F" },
      { label: "Rectangle tool", hotkey: "R" },
      { label: "Ellipse tool", hotkey: "E" },
      { label: "Polygon tool", hotkey: "P" },
      { label: "Star tool", hotkey: "J" },
      { label: "Line tool", hotkey: "L" },
      { label: "Arrow tool", hotkey: "Q" },
      { label: "Connector tool", hotkey: "X" },
      { label: "Brush tool", hotkey: "B" },
      { label: "Text tool", hotkey: "T" },
      { label: "Rich text tool", hotkey: "Shift+T" },
      { label: "Sticky note tool", hotkey: "N", requires: "sticky-note" },
      { label: "Eraser tool", hotkey: "D" },
      {
        label: "Stroke eraser tool",
        hotkey: STROKE_ERASER_SHORTCUT_LABEL,
        requires: "pens",
      },
    ],
  },
  {
    id: "insert",
    label: "Insert",
    shortcuts: [
      { label: "Image tool", hotkey: "I" },
      { label: "Images tool", hotkey: "O" },
      { label: "Comment tool", hotkey: "H", requires: "threads" },
      { label: "Color Token tool", hotkey: "K" },
    ],
  },
  {
    id: "panels",
    label: "Panels",
    shortcuts: [
      { label: "Images", hotkey: "Shift+I" },
      { label: "Videos", hotkey: "Shift+V" },
      { label: "Frames", hotkey: "Shift+F" },
      { label: "Guides", hotkey: "Shift+G" },
      { label: "Color Tokens", hotkey: "Shift+C" },
      { label: "Comments", hotkey: "Shift+O", requires: "threads" },
      { label: "Elements tree", hotkey: "Shift+E" },
    ],
  },
  {
    id: "view",
    label: "View",
    shortcuts: [
      { label: "Zen mode", hotkey: "Mod+\\" },
      { label: "Minimize interface", hotkey: "Mod+Shift+\\" },
      { label: "Collaborator cursors", hotkey: "Alt+Mod+K" },
      { label: "Show comments", hotkey: "Alt+Mod+O", requires: "threads" },
      { label: "Page area", hotkey: "Alt+Mod+A" },
      { label: "Show guides", hotkey: "Alt+Mod+G" },
      { label: "Lock guides", hotkey: "Alt+Mod+L" },
    ],
  },
  zoomCategory("page"),
  SELECTION_CATEGORY,
  {
    id: "edit",
    label: "Edit",
    shortcuts: [
      { label: "Copy", hotkey: "Mod+C" },
      { label: "Paste", hotkey: "Mod+V" },
      { label: "Paste at pointer", hotkey: "Alt+Mod+V" },
      ...UNDO_REDO_SHORTCUTS,
      { label: "Copy a guide, with rulers on", hotkey: "Alt+Drag" },
      { label: "Export selection", hotkey: "Shift+Mod+E" },
    ],
  },
  {
    id: "image",
    label: "Image",
    shortcuts: [
      { label: "Flip horizontally", hotkey: "Shift+H" },
      { label: "Flip vertically", hotkey: "Shift+V" },
      { label: "Flip a copy horizontally", hotkey: "Alt+Shift+H" },
      { label: "Flip a copy vertically", hotkey: "Alt+Shift+V" },
      { label: "Adjust", hotkey: "Shift+A" },
      { label: "Apply adjustments", hotkey: "Enter" },
      { label: "Apply to a copy", hotkey: "Alt+Enter" },
      { label: "Cancel adjustments", hotkey: "Escape" },
    ],
  },
  {
    id: "arrange",
    label: "Arrange",
    shortcuts: [
      ...ORDER_SHORTCUTS,
      { label: "Group", hotkey: "Shift+Mod+G" },
      { label: "Un-group", hotkey: "Shift+Mod+U" },
    ],
  },
];

/** The keys of a hotkey, one by one: "Mod++" is Mod and the plus key. */
export function hotkeyParts(hotkey: string): string[] {
  if (hotkey.endsWith("++")) {
    return [...hotkey.slice(0, -2).split("+").filter(Boolean), "+"];
  }
  return hotkey.split("+").filter(Boolean);
}
