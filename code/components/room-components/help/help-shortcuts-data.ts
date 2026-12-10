// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type HelpShortcut = {
  label: string;
  /** In the format of the hotkeys library: modifiers and key joined by "+". */
  hotkey: string;
  /** Only listed when this feature is on. */
  requires?: "threads";
};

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
      { label: "Frame tool", hotkey: "F" },
      { label: "Rectangle tool", hotkey: "R" },
      { label: "Line tool", hotkey: "L" },
      { label: "Brush tool", hotkey: "B" },
      { label: "Text tool", hotkey: "T" },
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
    id: "view",
    label: "View",
    shortcuts: [
      { label: "Zen mode", hotkey: "Mod+\\" },
      { label: "Users cursors", hotkey: "Alt+Mod+U" },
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
      ...UNDO_REDO_SHORTCUTS,
      { label: "Export selection", hotkey: "Shift+Mod+E" },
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
