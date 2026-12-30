// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { LockedGuideOffer } from "../room-components/overlay/locked-guide-offer";
import React from "react";
import { useCollaborationRoom } from "@/store/store";
import {
  WEAVE_INSTANCE_STATUS,
  WEAVE_STORE_CONNECTION_STATUS,
} from "@inditextech/weave-types";
import { Logo } from "../utils/logo";
import useContextMenu from "../room-components/hooks/use-context-menu";
import useCopyPaste from "../room-components/hooks/use-copy-paste";
import { MaskSlider } from "../room-components/overlay/mask-slider";
import { useToolsEvents } from "../room-components/hooks/use-tools-events";
import { ImageProcessingOverlay } from "../room-components/overlay/image-processing-overlay";
import { RemoveBackgroundActionPopup } from "../room-components/overlay/remove-background-action-popup";
import { ManageIdleDisconnection } from "../room-components/manage-idle-disconnection";
import { useKeyboardHandler } from "../room-components/hooks/use-keyboard-handler";
import { SaveTemplateDialog } from "../room-components/overlay/save-template";
import { useUserChanges } from "../room-components/hooks/use-user-changes";
import { RoomCanvas } from "./room.canvas";
import { RoomFloatingChrome } from "./room.floating-chrome";
import { useLoadRoomUserConfig } from "../room-components/hooks/use-load-room-user-config";
import { PagesGridView } from "../room-components/pages-library/pages.grid.view";
import { usePagesData } from "../room-components/hooks/use-pages-data";
import { useSidebarsLayout } from "../room-components/hooks/use-sidebars-layout";
import { useWeave, useWeaveEvents } from "@inditextech/weave-react";
import { RoomLeftSidebar } from "./room.left-sidebar";
import { RoomRightSidebar } from "./room.right-layout";
import { LlmSetupDialog } from "../room-components/overlay/llm-setup";
import { AppConfigurationDialog } from "../room-components/overlay/app-configuration";
import { ToolsOverlay } from "../room-components/overlay/tools-overlay";
import { NodeToolbar } from "../room-components/overlay/node-toolbar";
import { ContextBar } from "../room-components/context-bar/context-bar";
import ChatBotPrompt from "../room-components/ai-components/chatbot.prompt";
import { ContextMenuRender } from "../room-components/context-menu";
import { WeaveContextMenuPlugin } from "@inditextech/weave-sdk";
import { useIAChat } from "@/store/ia-chat";
import { useHandleStageResize } from "../room-components/hooks/use-handle-stage-resize";
import { useHandleFontsLoaded } from "../room-components/hooks/use-handle-fonts-loaded";
import { ROOM_RULER_SIZE } from "@/lib/room-layout";
import { useArrangeNotice } from "../room-components/hooks/use-arrange-notice";
import { useHandleRoomEvents } from "../room-components/hooks/use-handle-room-events";
import { ExportFramesToPDFConfigDialog } from "../room-components/overlay/export-frames-to-pdf-config";
import { PresentationMode } from "./presentation-mode/presentation-mode";
import { AddToRoomDialog } from "../room-components/add-template-to-room/add-to-room.dialog";
import { MinimapCorner } from "../room-components/minimap/minimap";

export const RoomLayout = React.memo(() => {
  useWeaveEvents();
  useUserChanges();
  useContextMenu();
  useArrangeNotice();
  useCopyPaste();
  useHandleRoomEvents();

  const instance = useWeave((state) => state.instance);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const status = useWeave((state) => state.status);
  const roomLoaded = useWeave((state) => state.room.loaded);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const sidebars = useSidebarsLayout();
  const minimalUi = useCollaborationRoom((state) => state.minimalUi);
  const rulersVisible = useCollaborationRoom(
    (state) => state.ui.rulers.visible,
  );
  const addingImages = useCollaborationRoom((state) => state.images.adding);
  const uploadingVideo = useCollaborationRoom(
    (state) => state.videos.uploading,
  );

  const contextMenuShow = useCollaborationRoom(
    (state) => state.contextMenu.show,
  );
  const contextMenuPosition = useCollaborationRoom(
    (state) => state.contextMenu.position,
  );
  const contextMenuOptions = useCollaborationRoom(
    (state) => state.contextMenu.options,
  );
  const setContextMenuShow = useCollaborationRoom(
    (state) => state.setContextMenuShow,
  );
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );

  const aiChatEnabled = useIAChat((state) => state.enabled);

  useHandleFontsLoaded();
  useHandleStageResize();
  useLoadRoomUserConfig();
  usePagesData();

  useToolsEvents();
  useKeyboardHandler();

  const roomFullyLoaded = React.useMemo(() => {
    return status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded;
  }, [status, roomLoaded]);

  return (
    <>
      <div
        data-ui-hidden={sidebars.uiHidden}
        style={
          {
            // what the canvas gives to the sidebars that are docked
            "--room-left-w": `${sidebars.docked ? sidebars.insets.left : 0}px`,
            "--room-right-w": `${sidebars.docked ? sidebars.insets.right : 0}px`,
            // and what is kept clear of them in the middle, floating or not
            "--room-left-i": `${sidebars.insets.left}px`,
            // minimal, the properties are a card at the top: the bottom is free
            "--room-right-i": `${!sidebars.docked && minimalUi ? 0 : sidebars.insets.right}px`,
            // floating cards stand inside the rulers, not over them
            "--room-ruler": `${!sidebars.docked && rulersVisible ? ROOM_RULER_SIZE : 0}px`,
          } as React.CSSProperties
        }
        className="absolute top-0 left-0 right-0 bottom-0 w-full h-full flex flex-col relative overflow-hidden"
      >
        <RoomCanvas />
        {roomLoaded && <ContextBar />}
        {roomLoaded && <NodeToolbar />}
        {<ToolsOverlay />}
        <ImageProcessingOverlay />
        {roomFullyLoaded && (
          <>
            {aiChatEnabled &&
              !imageCroppingEnabled &&
              WEAVE_STORE_CONNECTION_STATUS.CONNECTED ===
                weaveConnectionStatus && <ChatBotPrompt />}
            <ContextMenuRender
              show={contextMenuShow}
              onChanged={(show: boolean) => {
                if (!show) {
                  instance
                    ?.getPlugin<WeaveContextMenuPlugin>("contextMenu")
                    ?.closeContextMenu();
                }
                setContextMenuShow(show);
              }}
              position={contextMenuPosition}
              options={contextMenuOptions}
            />
            <ManageIdleDisconnection />
            <MaskSlider />
            <SaveTemplateDialog />
            <RemoveBackgroundActionPopup />
            <ExportFramesToPDFConfigDialog />
            <LlmSetupDialog />
            <AppConfigurationDialog />
            <AddToRoomDialog />
          </>
        )}
        <RoomLeftSidebar />
        <RoomRightSidebar />
        {roomLoaded && <MinimapCorner />}
        {roomLoaded && <LockedGuideOffer />}
        <RoomFloatingChrome />
        {WEAVE_STORE_CONNECTION_STATUS.CONNECTED === weaveConnectionStatus &&
          !isRoomSwitching && (
            <div className="pointer-events-none [&>*]:pointer-events-auto absolute top-0 bottom-0 left-[var(--room-left-w)] right-[var(--room-right-w)]">
              <PagesGridView key="pagesGrid" />
            </div>
          )}
        {addingImages && (
          <div className="bg-black/5 flex justify-center items-center absolute top-0 left-0 right-0 bottom-0 z-[100]">
            <div className="flex flex-col gap-5 bg-white p-11 py-8 justify-center items-center">
              <Logo kind="large" variant="no-text" />
              <div className="font-inter text-base">
                Adding images, please wait...
              </div>
            </div>
          </div>
        )}
        {uploadingVideo && (
          <div className="bg-black/5 flex justify-center items-center absolute top-0 left-0 right-0 bottom-0 z-[100]">
            <div className="flex flex-col gap-5 bg-white p-11 py-8 justify-center items-center">
              <Logo kind="large" variant="no-text" />
              <div className="font-inter text-base">
                Uploading video, please wait...
              </div>
            </div>
          </div>
        )}
        <PresentationMode key={roomInfo?.roomId} />
      </div>
    </>
  );
});
