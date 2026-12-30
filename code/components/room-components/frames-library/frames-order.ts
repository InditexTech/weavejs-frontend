// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave } from "@inditextech/weave-sdk";

const KEY = "framesOrder";

export const readFramesOrder = (appState: unknown): unknown =>
  (appState as { weaveMetadata?: Record<string, unknown> } | undefined)
    ?.weaveMetadata?.[KEY];

/**
 * Kept with the room, for everybody in it, and apart from how the frames are
 * stacked on the canvas. Only this key is written, so what else the metadata
 * holds, such as the guides, is left alone.
 */
export function saveFramesOrder(instance: Weave, ids: string[]) {
  instance.stateTransactional(() => {
    instance.getStore().getDocument().getMap("weaveMetadata").set(KEY, ids);
  });
}
