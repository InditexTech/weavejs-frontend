// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

const BLOCKED_MESSAGE =
  "Your browser is blocking the clipboard. Allow clipboard access in the site settings, or use Ctrl/⌘+C and V.";
const UNAVAILABLE_MESSAGE =
  "The clipboard isn't available here. Use Ctrl/⌘+C and V.";

export type ClipboardAction = "copy" | "paste";

/**
 * What to tell the user when copy or paste fails. The SDK tags a blocked or missing
 * clipboard in `error.cause`; anything else keeps the generic retry message.
 */
export function clipboardErrorMessage(
  error: unknown,
  action: ClipboardAction,
): string {
  const cause = error instanceof Error ? error.cause : undefined;

  if (cause === "ClipboardAccessBlocked") return BLOCKED_MESSAGE;
  if (cause === "ClipboardApiUnavailable") return UNAVAILABLE_MESSAGE;

  return action === "copy"
    ? "Couldn't copy to the clipboard. Try again."
    : "Couldn't read from the clipboard. Try again.";
}
