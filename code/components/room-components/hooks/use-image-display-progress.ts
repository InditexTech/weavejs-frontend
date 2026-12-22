// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type { Weave } from "@inditextech/weave-sdk";
import type { WeaveStateElement } from "@inditextech/weave-types";

type ImageDisplayReadyEvent = { id: string; bitmap: boolean; error: boolean };

const countImages = (instance: Weave): number => {
  const state = instance.getStore()?.getState();
  const root = state?.weave;
  if (!root) return 0;
  const trees: WeaveStateElement[] =
    "key" in root
      ? [root as WeaveStateElement]
      : Object.values(root as Record<string, WeaveStateElement>);
  return trees.reduce(
    (total, tree) => total + instance.findNodesByType(tree, "image").length,
    0,
  );
};

/**
 * How many of the images of the room are ready to be seen: the SDK fires
 * `onImageDisplayReady` when an image is drawn, from its bitmap or from the
 * original, or when it ended in the error state.
 */
export const useImageDisplayProgress = () => {
  const instance = useWeave((state) => state.instance);
  const [progress, setProgress] = React.useState({ ready: 0, total: 0 });

  React.useEffect(() => {
    if (!instance) return;

    const ready = new Set<string>();
    let frame = 0;

    const publish = () => {
      frame = 0;
      const total = countImages(instance);
      setProgress((prev) => {
        const next = { ready: Math.min(ready.size, total), total };
        return prev.ready === next.ready && prev.total === next.total
          ? prev
          : next;
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(publish);
    };

    const onDisplayReady = ({ id }: ImageDisplayReadyEvent) => {
      ready.add(id);
      schedule();
    };

    instance.addEventListener("onImageDisplayReady", onDisplayReady);
    instance.addEventListener("onAsyncElementChange", schedule);
    schedule();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      instance.removeEventListener("onImageDisplayReady", onDisplayReady);
      instance.removeEventListener("onAsyncElementChange", schedule);
    };
  }, [instance]);

  return progress;
};
