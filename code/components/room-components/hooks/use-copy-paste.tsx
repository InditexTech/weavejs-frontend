// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveCopyPasteNodesPluginOnCopyEvent,
  WeaveCopyPasteNodesPluginOnPasteEvent,
} from "@inditextech/weave-sdk";
import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { toast } from "sonner";
import { clipboardErrorMessage } from "@/lib/clipboard-errors";

const COPY_TOAST_ID = "copy";
const PASTE_TOAST_ID = "paste";

function useCopyPaste() {
  const instance = useWeave((state) => state.instance);

  const onPrepareCopyHandler = React.useCallback((): void => {
    toast.loading("Copying…", { id: COPY_TOAST_ID });
  }, []);

  const onCopyHandler = React.useCallback(
    (copyInfo: WeaveCopyPasteNodesPluginOnCopyEvent): void => {
      if (copyInfo?.error) {
        console.error("onCopy", copyInfo.error);
        toast.error(clipboardErrorMessage(copyInfo.error, "copy"), {
          id: COPY_TOAST_ID,
        });
      } else {
        toast.success("Copied", { id: COPY_TOAST_ID });
      }
    },
    [],
  );

  const onPasteHandler = React.useCallback(
    (pasteInfo: WeaveCopyPasteNodesPluginOnPasteEvent): void => {
      const { error } = pasteInfo;

      if (error) {
        if (error.cause === "InvalidPasteTarget") {
          toast.warning(
            "Copied elements can't be pasted into the selected target",
            { id: PASTE_TOAST_ID },
          );
        } else {
          console.error("onPaste", error);
          toast.error(clipboardErrorMessage(error, "paste"), {
            id: PASTE_TOAST_ID,
          });
        }
      } else {
        toast.success("Pasted", { id: PASTE_TOAST_ID });
      }
    },
    [],
  );

  React.useEffect(() => {
    if (!instance) return;

    instance.addEventListener("onPrepareCopy", onPrepareCopyHandler);
    instance.addEventListener("onCopy", onCopyHandler);
    instance.addEventListener("onPaste", onPasteHandler);

    return () => {
      instance.removeEventListener("onPrepareCopy", onPrepareCopyHandler);
      instance.removeEventListener("onCopy", onCopyHandler);
      instance.removeEventListener("onPaste", onPasteHandler);
    };
  }, [instance, onPrepareCopyHandler, onCopyHandler, onPasteHandler]);
}

export default useCopyPaste;
