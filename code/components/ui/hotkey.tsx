// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import * as React from "react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { cn } from "@/lib/utils";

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
  const sequence = typeof keys === "string" ? [keys] : keys;

  return (
    <span
      data-slot="hotkey"
      className={cn("text-[11px] tracking-wide opacity-60", className)}
    >
      {sequence.map((chord) => formatForDisplay(chord)).join(" ")}
    </span>
  );
}
