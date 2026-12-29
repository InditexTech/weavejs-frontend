// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import Konva from "konva";
import { toast } from "sonner";
import { useWeave } from "@inditextech/weave-react";
import { useQueryClient } from "@tanstack/react-query";
import { WEAVE_IMAGE_CROP_END_TYPE } from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { useGetSession } from "./use-get-session";
import { removeImageBackground } from "@/lib/image-adjustments/remove-background";
import { releaseEditLock } from "@/lib/image-adjustments/edit-locks";
import { isCopying } from "./use-copy-mode";
import { useProcessingImages } from "./use-processing-images";
import { flipImage } from "@/lib/image-adjustments/copy";

type ImageOperation = {
  id: string;
  label: string;
  /** The label under the icon in the properties panel. */
  short?: string;
} & (
  | { kind: "flip"; axis: "horizontal" | "vertical" }
  | { kind: "remove-background" }
);

export const IMAGE_OPERATIONS: ImageOperation[] = [
  {
    id: "remove-background",
    label: "Remove background",
    kind: "remove-background",
  },
  {
    id: "flip-horizontal",
    label: "Flip horizontally",
    short: "Flip H",
    kind: "flip",
    axis: "horizontal",
  },
  {
    id: "flip-vertical",
    label: "Flip vertically",
    short: "Flip V",
    kind: "flip",
    axis: "vertical",
  },
];

/** Flips the selected image, or removes its background, there or on a copy. */
export const useImageOperations = () => {
  const instance = useWeave((state) => state.instance);
  const nodes = useWeave((state) => state.selection.nodes);
  const room = useCollaborationRoom((state) => state.room);
  const clientId = useCollaborationRoom((state) => state.clientId);
  const { session } = useGetSession();
  const queryClient = useQueryClient();

  const removeBackground = React.useCallback(
    async (nodeId: string, copy: boolean) => {
      if (!instance || !room) return;

      const { start, finish } = useProcessingImages.getState();
      if (!start(nodeId, { nodeId, label: "Removing background…" })) return;

      releaseEditLock(nodeId);
      const busy = instance.setNodesBusy([nodeId], {
        operation: "remove-background",
      });
      if (!busy) {
        finish(nodeId);
        toast.error("Someone else is working on this image.");
        return;
      }

      // the overlay on the image shows the progress, so only problems are told
      try {
        const result = await removeImageBackground({
          instance,
          nodeId,
          roomId: room,
          userId: session?.user.id ?? "",
          clientId: clientId ?? "",
          copy,
        });
        queryClient.invalidateQueries({ queryKey: ["getImages", room] });

        if (result.status === "discarded") {
          toast.error(
            "The image changed meanwhile, so it was left as it is. The result is in your images.",
          );
        }
      } catch (error) {
        console.error(error);
        toast.error(
          error instanceof Error && error.cause === "ImageTooLarge"
            ? "This image is too large to remove its background."
            : "Couldn't remove the image background. Try again.",
        );
      } finally {
        finish(nodeId);
        busy.release();
      }
    },
    [instance, room, clientId, session, queryClient],
  );

  return React.useCallback(
    async (operation: ImageOperation, altKey: boolean = false) => {
      const nodeImage = nodes[0]?.instance as Konva.Group | undefined;
      if (!instance || !nodeImage) return;

      const nodeId = nodeImage.getAttrs().id ?? "";
      if (instance.isNodeBusy(nodeId)) return;
      nodeImage.closeCrop(WEAVE_IMAGE_CROP_END_TYPE.CANCEL);
      const copy = isCopying(altKey);

      if (operation.kind === "flip") {
        flipImage(instance, nodeImage, operation.axis, copy);
        return;
      }

      await removeBackground(nodeId, copy);
    },
    [instance, nodes, removeBackground],
  );
};
