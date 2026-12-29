// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useMutation } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { ExportAreaReferencePlugin } from "@/components/plugins/export-area-reference/export-area-reference";
import { EXPORT_AREA_REFERENCE_PLUGIN_KEY } from "@/components/plugins/export-area-reference/constants";
import { refreshRoomThumbnail } from "./use-handle-room-thumbnail-change";
import { putPageThumbnail } from "@/api/pages/put-page-thumbnail";
import { exportPageThumbnail } from "@/lib/thumbnail";
import { getEmmiter } from "./use-tasks-events";

export const useUpdatePageThumbnail = () => {
  const instance = useWeave((state) => state.instance);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const leaderId = useCollaborationRoom((state) => state.leaderId);
  const clientId = useCollaborationRoom((state) => state.clientId);
  const roomId = useCollaborationRoom((state) => state.room);

  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const actualPageElement = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );

  // changed and not taken yet
  const thumbnailPendingRef = React.useRef(false);
  const takeRef =
    React.useRef<(timeoutMs?: number) => Promise<void>>(undefined);

  // the list of rooms has to ask again for a room that has been open
  React.useEffect(() => {
    if (roomId) refreshRoomThumbnail(roomId);
  }, [roomId]);

  /** Takes now what is waiting, as before leaving the room. */
  const flush = React.useCallback(async () => {
    // leaving must not wait long for a picture
    if (thumbnailPendingRef.current) await takeRef.current?.(1000);
  }, []);

  // a hidden tab may be closed without another chance to take it
  React.useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush().catch(console.error);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [flush]);

  const { mutate: updatePageThumbnail } = useMutation({
    mutationFn: async (params: {
      roomId: string;
      pageId: string;
      thumbnail: Blob;
    }) => {
      if (!params.roomId) {
        throw new Error("Room ID is required to create a page");
      }

      return await putPageThumbnail(
        params.roomId,
        params.pageId,
        params.thumbnail,
      );
    },
    onSuccess: (_data, params) => refreshRoomThumbnail(params.roomId),
    onError: (error) => {
      console.error("Error updating page", error);
    },
  });

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    const takePageThumbnail = async (timeoutMs?: number) => {
      const exportArea = instance
        .getPlugin<ExportAreaReferencePlugin>(EXPORT_AREA_REFERENCE_PLUGIN_KEY)
        ?.getExportRect({ relativeTo: instance.getStage() });

      // still loading: the document settles again once it has
      if (
        isRoomSwitching ||
        !actualPageElement ||
        !exportArea ||
        !instance.asyncElementsLoaded()
      ) {
        return;
      }

      thumbnailPendingRef.current = false;

      const blob = await exportPageThumbnail(instance, exportArea, timeoutMs);

      if (!blob) {
        return;
      }

      const reader = new FileReader();

      reader.onloadend = () => {
        getEmmiter().emit("pageThumbnailUpdated", {
          roomId: roomId ?? "",
          pageId: actualPageId ?? "",
          dataURL: reader.result as string,
        });
      };

      reader.readAsDataURL(blob);

      if (leaderId === clientId) {
        updatePageThumbnail({
          roomId: roomId ?? "",
          pageId: actualPageId ?? "",
          thumbnail: blob,
        });
      }
    };

    takeRef.current = takePageThumbnail;

    const onStateChange = () => {
      thumbnailPendingRef.current = true;
    };
    const onDocumentSettled = () => {
      takePageThumbnail().catch(console.error);
    };

    instance.addEventListener("onStateChange", onStateChange);
    instance.addEventListener("onDocumentSettled", onDocumentSettled);

    return () => {
      instance.removeEventListener("onStateChange", onStateChange);
      instance.removeEventListener("onDocumentSettled", onDocumentSettled);
    };
  }, [
    instance,
    roomId,
    updatePageThumbnail,
    leaderId,
    clientId,
    isRoomSwitching,
    actualPageElement,
    actualPageId,
  ]);

  // a new leader may find changes that nobody has saved
  const isLeader = leaderId === clientId;
  React.useEffect(() => {
    if (isLeader) takeRef.current?.().catch(console.error);
  }, [instance, isLeader, isRoomSwitching, actualPageElement]);

  return { flush };
};
