// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { createPortal } from "react-dom";
import { Toaster } from "@/components/ui/sonner";
import { useNavigate } from "@tanstack/react-router";
import { WeaveUser, WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { useWeave, WeaveProvider } from "@inditextech/weave-react";
import { RoomLayout } from "./room.layout";
import { RoomLoader } from "../room-components/room-loader/room-loader";
import {
  ROOM_LOADER_LEAVE_MS,
  ROOM_LOADER_MIN_MS,
} from "../room-components/room-loader/room-loading-screen";
import useGetAzureWebPubSubProvider from "../room-components/hooks/use-get-azure-web-pubsub-provider";
// import useGetWebsocketsProvider from "../room-components/hooks/use-get-websockets-provider";
import useHandleRouteParams from "../room-components/hooks/use-handle-route-params";
import { useResetRoomOnLeave } from "../room-components/hooks/use-reset-room-on-leave";
import { UploadImage } from "../room-components/upload-image";
import { UploadImages } from "../room-components/upload-images";
import { HelpDrawer } from "../room-components/help/help-drawer";
import { useTasksEvents } from "../room-components/hooks/use-tasks-events";
import { useCommentsHandler } from "../room-components/hooks/use-comments-handler";
import { UploadVideo } from "../room-components/upload-video";
import { AnimatePresence } from "framer-motion";
import ChatBotPromptProvider from "../room-components/ai-components/chatbot.prompt.provider";
import useGetRendererKonvaBase from "../room-components/hooks/use-get-renderer-konva-base";
// import useGetRendererKonvaReactReconciler from "../room-components/hooks/use-get-renderer-konva-react-reconciler";
import { NODES } from "../utils/weave/nodes";
import { PLUGINS } from "../utils/weave/plugins";
import { ACTIONS } from "../utils/weave/actions";
import { FONTS } from "../utils/weave/fonts";
import { useBreakpoint } from "../room-components/overlay/hooks/use-breakpoint";
import { useManageRoomPages } from "../room-components/hooks/use-manage-room-pages";
import { useChangePage } from "../room-components/hooks/use-change-page";
import { useUpdatePageThumbnail } from "../room-components/hooks/use-update-page-thumbnail";
import { useLoadPage } from "../room-components/hooks/use-load-page";
import { useGetSession } from "../room-components/hooks/use-get-session";
import { EditRoomDialog } from "../room-components/overlay/edit-room";
import { DeleteRoomDialog } from "../room-components/overlay/delete-room";
import { EditRoomPageDialog } from "../room-components/overlay/edit-room-page";
import { DeleteRoomPageDialog } from "../room-components/overlay/delete-room-page";
import { useLoadRoom } from "../room-components/hooks/use-load-room";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoomAccessLinkDialog } from "../room-components/overlay/room-acces-link";
import { useLoadRoomImageFallback } from "../room-components/hooks/use-load-room-image-fallback";
import { postRoomImageFallback } from "@/api/post-room-image-fallback";
import { UploadImageWithTitle } from "../room-components/upload-image-with-title";

export const Room = () => {
  return (
    <AnimatePresence>
      <RoomInternal key="internal" />
      <Toasts key="toasts" />
    </AnimatePresence>
  );
};

const RoomInternal = React.memo(() => {
  const navigate = useNavigate();

  const [initialized, setInitialized] = React.useState(false);
  const [loaderRemoved, setLoaderRemoved] = React.useState(false);

  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const roomLoaded = useWeave((state) => state.room.loaded);

  const comBusConnected = useCollaborationRoom(
    (state) => state.commBus.connected,
  );
  const clientId = useCollaborationRoom((state) => state.clientId);
  const room = useCollaborationRoom((state) => state.room);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const errorFetchConnectionUrl = useCollaborationRoom(
    (state) => state.fetchConnectionUrl.error,
  );
  const setFetchConnectionUrlError = useCollaborationRoom(
    (state) => state.setFetchConnectionUrlError,
  );
  const setMeasurement = useCollaborationRoom((state) => state.setMeasurement);
  const setReferenceMeasurePixels = useCollaborationRoom(
    (state) => state.setReferenceMeasurePixels,
  );
  const setViewType = useCollaborationRoom((state) => state.setViewType);
  const setPagesListVisible = useCollaborationRoom(
    (state) => state.setPagesListVisible,
  );
  const setPagesGridVisible = useCollaborationRoom(
    (state) => state.setPagesGridVisible,
  );
  const setPresentationVisible = useCollaborationRoom(
    (state) => state.setPresentationVisible,
  );
  const setShowRightSidebarFloating = useCollaborationRoom(
    (state) => state.setShowRightSidebarFloating,
  );
  const roomImageFallback = useCollaborationRoom(
    (state) => state.roomImageFallback,
  );
  const roomImageFallbackLoaded = useCollaborationRoom(
    (state) => state.roomImageFallbackLoaded,
  );
  const setAfterLoadFit = useCollaborationRoom(
    (state) => state.setAfterLoadFit,
  );

  const { loadedParams } = useHandleRouteParams();
  useResetRoomOnLeave();

  const pagesManaged = useManageRoomPages(room ?? "");

  const { session } = useGetSession();

  const afterLoadFit = useCollaborationRoom((state) => state.afterLoadFit);
  const prevPageRef = React.useRef<{
    room: string | null | undefined;
    pageId: string | null | undefined;
  }>({ room: undefined, pageId: undefined });

  React.useEffect(() => {
    const prev = prevPageRef.current;
    prevPageRef.current = { room, pageId: actualPageId };
    // only reset on a real page/room switch, not the initial null -> id load
    if (prev.pageId && (prev.pageId !== actualPageId || prev.room !== room)) {
      setAfterLoadFit(false);
    }
  }, [room, actualPageId, setAfterLoadFit]);

  React.useEffect(() => {
    if (roomInfo) {
      document.title = `${roomInfo.room.name} | Showcase | Weave.js`;
    } else {
      document.title = `Room | Showcase | Weave.js`;
    }
  }, [roomInfo]);

  React.useEffect(() => {
    setPagesListVisible(false);
    setPagesGridVisible(false);
    setPresentationVisible(false);
    setShowRightSidebarFloating(false);
  }, [
    setPagesListVisible,
    setPagesGridVisible,
    setPresentationVisible,
    setShowRightSidebarFloating,
  ]);

  const getUser = React.useCallback(() => {
    return {
      id: `${session?.user.id}-${clientId}`,
      userId: session?.user.id,
      clientId: clientId,
      name: session?.user.name,
      email: session?.user.email,
      image: session?.user.image,
    } as WeaveUser;
  }, [session, clientId]);

  const getCachedImageFallback = React.useCallback(
    (imageId: string) => {
      return roomImageFallback[imageId];
    },
    [roomImageFallback],
  );

  const mutateAddRoomImageFallback = useMutation({
    mutationFn: async ({
      userId,
      clientId,
      roomId,
      pageId,
      imageFallbackId,
      imageFallbackDataURL,
    }: {
      userId: string;
      clientId: string;
      roomId: string;
      pageId: string;
      imageFallbackId: string;
      imageFallbackDataURL: string;
    }) => {
      return await postRoomImageFallback(
        userId,
        clientId,
        roomId,
        pageId,
        imageFallbackId,
        imageFallbackDataURL,
      );
    },
  });

  const addImageFallback = React.useCallback(
    async (imageId: string, dataURL: string) => {
      if (!clientId) {
        return;
      }

      mutateAddRoomImageFallback.mutate({
        clientId,
        userId: session?.user.id ?? "",
        roomId: room ?? "",
        pageId: actualPageId ?? "",
        imageFallbackId: imageId,
        imageFallbackDataURL: dataURL,
      });
    },
    [clientId, session, room, actualPageId],
  );

  const upscaleConfiguration = useCollaborationRoom(
    (state) => state.configuration.upscale,
  );

  const performanceConfiguration = React.useMemo(() => {
    return {
      upscale: {
        enabled: upscaleConfiguration.enabled,
        baseWidth: upscaleConfiguration.baseWidth,
        baseHeight: upscaleConfiguration.baseHeight,
        multiplier: upscaleConfiguration.multiplier,
      },
    };
  }, [upscaleConfiguration]);

  const breakpoint = useBreakpoint();

  const queryClient = useQueryClient();

  React.useEffect(() => {
    const queryKey = ["roomData"];
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient]);

  React.useEffect(() => {
    if (["2xl"].includes(breakpoint)) {
      setViewType("floating");
    } else {
      setViewType("floating");
    }
  }, [breakpoint, setViewType]);

  React.useEffect(() => {
    if (room) {
      const actualSavedConfig = JSON.parse(
        sessionStorage.getItem(`weave_measurement_config_${room}`) || "{}",
      );

      setMeasurement(
        actualSavedConfig?.units ?? "cms",
        Number.parseFloat(actualSavedConfig?.referenceMeasureUnits ?? "10"),
      );

      setReferenceMeasurePixels(
        actualSavedConfig?.referenceMeasurePixels ?? null,
      );
    }
  }, [room, setMeasurement, setReferenceMeasurePixels]);

  const rendererProvider = useGetRendererKonvaBase();
  // const rendererProvider = useGetRendererKonvaReactReconciler();

  const storeProvider = useGetAzureWebPubSubProvider({
    loadedParams,
    pagesManaged,
    getUser,
  });

  // const storeProvider = useGetWebsocketsProvider({
  //   loadedParams,
  //   getUser,
  // });

  React.useEffect(() => {
    setFetchConnectionUrlError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (instance && status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded) {
      instance.triggerAction("selectionTool");
    }
  }, [instance, status, roomLoaded]);

  React.useEffect(() => {
    if (status === WEAVE_INSTANCE_STATUS.CONNECTING_ERROR) {
      navigate({
        to: "/error",
        search: { errorCode: "room-failed-connection" },
      });
    }

    if (!room && !session && loadedParams) {
      navigate({
        to: "/error",
        search: { errorCode: "room-required-parameters" },
      });
    }

    if (errorFetchConnectionUrl) {
      navigate({ to: "/error", search: { errorCode: "room-connection-url" } });
    }
  }, [navigate, room, session, status, loadedParams, errorFetchConnectionUrl]);

  // The loader is seen for a while even when the room is quick to load, so
  // that its animation plays whole instead of flashing by. The first moment
  // the room is ready is latched: the conditions can drop again later (a page
  // change makes the fit start over) and that must not take the way out away.
  const enteredAt = React.useRef(Date.now());
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (
      !ready &&
      pagesManaged &&
      status === WEAVE_INSTANCE_STATUS.RUNNING &&
      roomLoaded &&
      afterLoadFit
    ) {
      setReady(true);
    }
  }, [status, ready, pagesManaged, roomLoaded, afterLoadFit]);

  React.useEffect(() => {
    if (!ready) return;
    const remaining = Math.max(
      0,
      ROOM_LOADER_MIN_MS - (Date.now() - enteredAt.current),
    );
    const timeout = setTimeout(() => setInitialized(true), remaining);
    return () => clearTimeout(timeout);
  }, [ready]);

  React.useEffect(() => {
    if (!initialized) return;
    const timeout = setTimeout(
      () => setLoaderRemoved(true),
      ROOM_LOADER_LEAVE_MS,
    );
    return () => clearTimeout(timeout);
  }, [initialized]);

  useLoadRoom();
  useLoadRoomImageFallback();
  useTasksEvents();
  useCommentsHandler();
  useLoadPage();
  useUpdatePageThumbnail();
  useChangePage();

  const isBrowser =
    typeof window !== "undefined" && typeof window.document !== "undefined";

  if (!isBrowser) {
    throw new Error("Weave.js can only be used in a browser environment");
  }

  if (status === WEAVE_INSTANCE_STATUS.CONNECTING_ERROR) {
    return null;
  }

  if (!room && !session && loadedParams) {
    return null;
  }

  if (errorFetchConnectionUrl) {
    return null;
  }

  const gatesOpen =
    !!roomInfo &&
    loadedParams &&
    !!room &&
    !!session &&
    !!storeProvider &&
    !!rendererProvider &&
    roomImageFallbackLoaded &&
    pagesManaged &&
    comBusConnected;

  // once initialized keep Weave mounted even if a gate transiently drops
  const keepMounted =
    !!storeProvider && !!rendererProvider && !!session && !!room;

  return (
    <>
      {(gatesOpen || (initialized && keepMounted)) && (
        <ChatBotPromptProvider>
          <WeaveProvider
            getContainer={() => {
              return document?.getElementById("weave") as HTMLDivElement;
            }}
            renderer={rendererProvider}
            store={storeProvider}
            fonts={FONTS}
            nodes={NODES(getCachedImageFallback, addImageFallback)}
            plugins={PLUGINS(getUser)}
            actions={ACTIONS(getUser)}
            performance={performanceConfiguration}
            logModules={[]}
          >
            <UploadImage />
            <UploadImageWithTitle />
            <UploadImages />
            <UploadVideo />
            <RoomLayout inShadowDom={false} />
            <HelpDrawer />
          </WeaveProvider>
        </ChatBotPromptProvider>
      )}
      {!loaderRemoved && (
        <main
          id="room-loader-animation"
          style={{ pointerEvents: initialized ? "none" : "auto" }}
          className="absolute top-0 left-0 right-0 bottom-0 w-full h-full block flex justify-center items-center z-[200]"
        >
          <RoomLoader leaving={initialized} />
        </main>
      )}
      <EditRoomDialog />
      <DeleteRoomDialog />
      <RoomAccessLinkDialog />
      <EditRoomPageDialog />
      <DeleteRoomPageDialog />
    </>
  );
});

const Toasts = () => {
  const viewType = useCollaborationRoom((state) => state.viewType);

  const toasterContent = (
    <>
      <Toaster
        expand
        visibleToasts={3}
        offset={{ bottom: 48, right: 8 }}
        // mobileOffset={viewType === "floating" ? 56 : 8}
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "w-full !font-light text-xs drop-shadow",
            content: "w-full",
            title: "w-full !font-light text-sm",
            description: "w-full !font-light text-xs !text-black",
          },
          style: {
            borderRadius: "0px",
            boxShadow: "none",
          },
        }}
      />
      <Toaster
        id="info"
        offset={viewType === "floating" ? 63 : 8}
        mobileOffset={viewType === "floating" ? 63 : 8}
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "w-full !font-light text-xs drop-shadow",
            content: "w-full",
            title: "w-full !font-light text-sm",
            description: "w-full !font-light text-xs !text-black",
          },
          style: {
            borderRadius: "0px",
            boxShadow: "none",
          },
        }}
      />
    </>
  );

  // Only render in the browser
  if (typeof window === "undefined") return null;

  return createPortal(toasterContent, document.body);
};
