// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/** The map's size in each place, in 16:9. */
export const MINIMAP_SIZES = {
  sidebar: { width: 338, height: 190 },
  corner: { width: 280, height: 158 },
};

let element: HTMLDivElement | null = null;

/**
 * Where the minimap plugin draws. The plugin asks for its container only once,
 * so this one element moves to wherever the map is shown.
 */
export function getMinimapElement() {
  element ??= document.createElement("div");
  return element;
}
