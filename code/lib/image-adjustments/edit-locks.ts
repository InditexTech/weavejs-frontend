// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave } from "@inditextech/weave-sdk";

export const IMAGE_ADJUST_OPERATION = "image-adjust";

const locks = new Map<string, { release: () => void }>();

/** Gives up the lock held on an image while it has unapplied changes. */
export const releaseEditLock = (nodeId: string) => {
  locks.get(nodeId)?.release();
  locks.delete(nodeId);
};

export const holdEditLock = (instance: Weave, nodeId: string) => {
  const lock = instance.acquireNodesLock([nodeId], {
    operation: IMAGE_ADJUST_OPERATION,
  });
  if (lock) locks.set(nodeId, lock);
};
