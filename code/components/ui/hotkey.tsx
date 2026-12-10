// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import * as React from "react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { cn } from "@/lib/utils";

/** "Mod++" is Mod and the plus key, which the library does not read: it is written here. */
const formatChord = (chord: string) => {
  if (!chord.endsWith("++")) return formatForDisplay(chord);
  const modifiers = chord.slice(0, -2);
  const head = formatForDisplay(modifiers);
  // what joins a modifier to a key on this platform: nothing on a Mac, "+" elsewhere
  const joint = formatForDisplay(`${modifiers}+A`).slice(head.length, -1);
  return `${head}${joint}+`;
};

/** The text of a shortcut, for what cannot hold an element: a title, a label. */
export const hotkeyLabel = (keys: string | readonly string[]) =>
  (typeof keys === "string" ? [keys] : keys).map(formatChord).join(" ");

type HotkeyProps = {
  /** A chord ("Shift+Mod+G"), or a sequence of them (["G", "T"]), as the hotkeys library writes them. */
  keys: string | readonly string[];
  className?: string;
};

/**
 * The one way a keyboard shortcut is drawn: plain text, small and quiet, as the
 * platform writes it (the symbols of the modifiers on a Mac, their names elsewhere).
 * It takes its color from where it is, so it reads on the dark menus and the light ones.
 */
export function Hotkey({ keys, className }: Readonly<HotkeyProps>) {
  return (
    <span
      data-slot="hotkey"
      className={cn("text-[11px] tracking-wide opacity-60", className)}
    >
      {hotkeyLabel(keys)}
    </span>
  );
}
