// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { flipImage } from "@/lib/image-adjustments/copy";
import { isCopying } from "./use-copy-mode";
import { useOpenImageAdjust } from "./use-open-image-adjust";

// the event comes from inside the shadow root of the room
const isFrom = (event: KeyboardEvent, selector: string) => {
  const target = event.composedPath()[0];
  return target instanceof Element && !!target.closest(selector);
};

const FIELDS = "input, textarea, select, [contenteditable='true']";

/** Shift+H and Shift+V flip the selected image, Shift+A goes to Adjust. */
export const useImageShortcuts = () => {
  const instance = useWeave((state) => state.instance);
  const openImageAdjust = useOpenImageAdjust();

  React.useEffect(() => {
    if (!instance) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (!["KeyH", "KeyV", "KeyA"].includes(e.code)) return;
      if (window.weaveOnFieldFocus || isFrom(e, FIELDS)) return;

      const { connection, selection } = useWeave.getState();
      const node = selection.nodes[0]?.instance as Konva.Group | undefined;
      if (
        selection.nodes.length !== 1 ||
        node?.getAttrs().nodeType !== "image" ||
        node.getAttrs().locked ||
        connection.status !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
        useCollaborationRoom.getState().images.cropping.enabled
      ) {
        return;
      }

      const nodeId = node.getAttrs().id ?? "";
      if (instance.isNodeBusy(nodeId)) return;
      if (e.code === "KeyA") {
        if (e.altKey) return;
        openImageAdjust(nodeId);
      } else {
        flipImage(
          instance,
          node,
          e.code === "KeyH" ? "horizontal" : "vertical",
          isCopying(e.altKey),
        );
      }
      e.preventDefault();
    };

    // on the way down: the Videos shortcut, also Shift+V, stops the event
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [instance, openImageAdjust]);
};

/** While there are unapplied changes, Enter applies them and Escape drops them. */
export const useApplyShortcuts = ({
  nodeId,
  changed,
  apply,
  cancel,
}: {
  nodeId: string;
  changed: boolean;
  apply: (copy: boolean) => void;
  cancel: () => void;
}) => {
  React.useEffect(() => {
    if (!changed) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.weaveOnFieldFocus || isFrom(e, FIELDS)) return;
      if (useCollaborationRoom.getState().images.cropping.enabled) return;

      if (e.key === "Escape") {
        cancel();
      } else if (e.key === "Enter" && (e.altKey || !isFrom(e, "button"))) {
        e.preventDefault();
        apply(isCopying(e.altKey));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nodeId, changed, apply, cancel]);
};
