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
      { label: "Color Token tool", hotkey: "P" },
    ],
  },
  {
    id: "view",
    label: "View",
    shortcuts: [
      { label: "Zen mode", hotkey: "Mod+\\" },
      { label: "Show/Hide Minimap", hotkey: "N" },
      { label: "Users cursors", hotkey: "Alt+Mod+U" },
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
      { label: "Fit to page", hotkey: "Shift+3" },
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
      { label: "Copy", hotkey: "Mod+C" },
      { label: "Paste", hotkey: "Mod+P" },
      { label: "Duplicate", hotkey: "Mod+D" },
      { label: "Undo", hotkey: "Shift+Mod+," },
      { label: "Redo", hotkey: "Shift+Mod+." },
      { label: "Export selection", hotkey: "Shift+Mod+E" },
      { label: "Export viewport", hotkey: "Shift+Mod+V" },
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
