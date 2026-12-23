// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import type {
  WeaveImageAdjustments,
  WeaveImageNode,
} from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { WEAVE_IMAGE_CROP_END_TYPE } from "@inditextech/weave-sdk";
import {
  applyAdjustments,
  getAdjustTarget,
  resetAdjustments,
  sameAdjustments,
  withDefaults,
} from "@/lib/image-adjustments/adjustments";
import { uploadTo } from "@/lib/image-adjustments/upload";
import { NEUTRAL_ADJUSTMENTS } from "@/lib/image-adjustments/constants";

export const IMAGE_ADJUST_OPERATION = "image-adjust";

/** The adjustments of one image: local preview, apply and reset. The image is
 * locked only while there are changes, so selecting it blocks nobody. */
export const useImageAdjustments = ({
  nodeId,
  imageURL,
  saved,
}: {
  nodeId: string;
  imageURL: string | undefined;
  saved: WeaveImageAdjustments | undefined;
}) => {
  const instance = useWeave((state) => state.instance);
  const room = useCollaborationRoom((state) => state.room);
  const queryClient = useQueryClient();

  const [draft, setDraft] = React.useState({
    imageURL,
    values: withDefaults(saved),
  });
  const [comparing, setComparing] = React.useState(false);
  const [applying, setApplying] = React.useState(false);
  const applyingRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const previewedRef = React.useRef(false);

  // apply, reset, undo or a collaborator changed the picture: start from it
  if (draft.imageURL !== imageURL) {
    setDraft({ imageURL, values: withDefaults(saved) });
  }
  const values = draft.values;
  const changed = !sameAdjustments(values, saved);

  const setValues = React.useCallback(
    (next: Partial<WeaveImageAdjustments>) => {
      setDraft((actual) => ({
        ...actual,
        values: { ...actual.values, ...next },
      }));
    },
    [],
  );

  const preview = React.useCallback(
    (next: WeaveImageAdjustments | null) => {
      if (!instance) return;

      const imageNode = getAdjustTarget(instance, nodeId)?.imageNode;
      if (!imageNode) return;

      previewedRef.current = next !== null;
      instance
        .getNodeHandler<WeaveImageNode>("image")
        ?.previewAdjustments(imageNode, next);
    },
    [instance, nodeId],
  );

  React.useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      if (previewedRef.current) preview(null);
    };
  }, [preview]);

  const locking = changed || applying;

  React.useEffect(() => {
    if (!instance || !locking) return;

    getAdjustTarget(instance, nodeId)?.imageNode.closeCrop?.(
      WEAVE_IMAGE_CROP_END_TYPE.CANCEL,
    );
    instance.setMutexLock({
      nodeIds: [nodeId],
      operation: IMAGE_ADJUST_OPERATION,
    });

    return () => {
      if (!applyingRef.current) instance.releaseMutexLock();
    };
  }, [instance, nodeId, locking]);

  React.useEffect(() => {
    if (applyingRef.current) return;

    if (comparing) {
      preview(NEUTRAL_ADJUSTMENTS);
    } else if (changed) {
      preview(values);
    } else if (previewedRef.current) {
      preview(null);
    }
  }, [values, comparing, changed, preview]);

  const cancel = React.useCallback(() => {
    setDraft({ imageURL, values: withDefaults(saved) });
  }, [imageURL, saved]);

  const apply = React.useCallback(
    async function run(copy: boolean = false) {
      if (!instance || !room || applyingRef.current) return;

      applyingRef.current = true;
      setApplying(true);

      try {
        const result = await applyAdjustments({
          instance,
          nodeId,
          values,
          upload: uploadTo(room),
          copy,
        });

        queryClient.invalidateQueries({ queryKey: ["getImages", room] });

        // the button shows the progress and the canvas the result
        if (result.status === "discarded") {
          toast.error(
            "The image changed meanwhile, so it was left as it is. The result is in your images.",
          );
        }
      } catch (error) {
        console.error(error);

        const tooLarge =
          error instanceof Error && error.cause === "ImageTooLarge";
        toast.error(
          tooLarge
            ? "This image is too large to adjust (the limit is 16.7 megapixels)."
            : "Couldn't apply the adjustments. Try again.",
          tooLarge
            ? undefined
            : {
                action: {
                  label: "Retry",
                  onClick: () => {
                    if (mountedRef.current) run(copy);
                  },
                },
              },
        );
      } finally {
        applyingRef.current = false;
        if (mountedRef.current) {
          setApplying(false);
        } else {
          instance.releaseMutexLock();
        }
      }
    },
    [instance, room, nodeId, values, queryClient],
  );

  const reset = React.useCallback(() => {
    if (!instance) return;

    preview(null);
    if (resetAdjustments(instance, nodeId)) {
      queryClient.invalidateQueries({ queryKey: ["getImages", room] });
    }
  }, [instance, nodeId, preview, queryClient, room]);

  return {
    values,
    setValues,
    changed,
    applying,
    setComparing,
    apply,
    reset,
    cancel,
  };
};
