// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

type InspectorState = {
  hadSelection: boolean;
  hasSelection: boolean;
  /** The sidebar at the right is open. */
  open: boolean;
  /** It was this rule that opened it, and not the user. */
  autoOpened: boolean;
};

type InspectorChange = {
  open: boolean;
  autoOpened: boolean;
  /** The sidebar shows the properties of the selection. */
  showProperties: boolean;
};

/**
 * The inspector opens when something is selected and closes when the selection
 * goes, but only a sidebar that it opened itself: one the user opened, or
 * closed, stays as the user left it.
 */
export function inspectorOnSelection({
  hadSelection,
  hasSelection,
  open,
  autoOpened,
}: InspectorState): InspectorChange {
  if (!hadSelection && hasSelection && !open) {
    return { open: true, autoOpened: true, showProperties: true };
  }
  if (hadSelection && !hasSelection && open && autoOpened) {
    return { open: false, autoOpened: false, showProperties: false };
  }
  return { open, autoOpened: open && autoOpened, showProperties: false };
}
