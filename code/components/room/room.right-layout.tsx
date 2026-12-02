// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ImagesLibrary } from "../room-components/images-library/images-library";
import { FramesLibrary } from "../room-components/frames-library/frames-library";
import { ColorTokensLibrary } from "../room-components/color-tokens-library/color-tokens-library";
import { NodeProperties } from "../room-components/overlay/node-properties";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { Comments } from "../room-components/comment/comments";
import { VideosLibrary } from "../room-components/videos-library/videos-library";
import { TemplatesLibrary } from "../room-components/templates-library/templates-library";
import { ChatBot } from "../room-components/ai-components/chatbot";
import { useIAChat } from "@/store/ia-chat";
import { useWeave } from "@inditextech/weave-react";
import { RoomUser } from "./room.user";
import { RoomActions } from "./room.actions";
import { ZoomToolbar } from "../room-components/toolbars/zoom.toolbar";
import { ViewToolbar } from "../room-components/toolbars/view.toolbar";
import { AIToolbar } from "../room-components/toolbars/ai.toolbar";
import { GroupsContextToolbar } from "../room-components/toolbars/groups-context.toolbar";
import { Divider } from "../room-components/overlay/divider";
import { SidebarResizeHandle } from "./room.sidebar-resize-handle";
import { GuidesLibrary } from "../room-components/guides-library/guides-library";

export const RoomRightSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const showRightSidebar = useCollaborationRoom(
    (state) => state.showRightSidebar,
  );
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );

  const aiChatEnabled = useIAChat((state) => state.enabled);

  const afterLoadFit = useCollaborationRoom((state) => state.afterLoadFit);
  const roomPageFetching = useCollaborationRoom(
    (state) => state.pages.fetching,
  );
  const roomPageAdding = useCollaborationRoom((state) => state.pages.adding);
  const roomPageRemoving = useCollaborationRoom(
    (state) => state.pages.removing,
  );

  const showContent = React.useMemo(() => {
    return (
      afterLoadFit && !roomPageFetching && !roomPageAdding && !roomPageRemoving
    );
  }, [afterLoadFit, roomPageFetching, roomPageAdding, roomPageRemoving]);

  if (WEAVE_STORE_CONNECTION_STATUS.CONNECTED !== weaveConnectionStatus) {
    return null;
  }

  const hidden = imageCroppingEnabled || !showRightSidebar;

  return (
    <aside
      aria-label="Properties"
      className={cn(
        "absolute z-[2] top-0 bottom-0 right-0 w-[var(--room-right-w)] bg-white border-l-[0.5px] border-l-[#c9c9c9] flex flex-col",
        {
          ["pointer-events-auto"]: !hidden,
          ["hidden pointer-events-none"]: hidden,
        },
      )}
    >
      <div className="shrink-0 flex flex-col border-b-[0.5px] border-[#c9c9c9]">
        <div className="flex justify-end items-center gap-3 px-[12px] py-[8px] [&>div:first-child:empty]:hidden">
          <RoomActions />
          <Divider className="h-[20px]" />
          <RoomUser />
        </div>
        <div className="flex justify-end items-center gap-1 px-[12px] pb-[8px]">
          {aiChatEnabled && <AIToolbar />}
          <GroupsContextToolbar />
          <ViewToolbar />
          <ZoomToolbar />
        </div>
      </div>
      {showContent && !isRoomSwitching && (
        <div className="w-full flex-1 min-h-0 bg-white">
          <AnimatePresence>
            <NodeProperties />
            <ImagesLibrary key={SIDEBAR_ELEMENTS.images} />
            <GuidesLibrary key={SIDEBAR_ELEMENTS.guides} />
            <TemplatesLibrary key={SIDEBAR_ELEMENTS.templates} />
            <VideosLibrary key={SIDEBAR_ELEMENTS.videos} />
            <FramesLibrary key={SIDEBAR_ELEMENTS.frames} />
            <ColorTokensLibrary key={SIDEBAR_ELEMENTS.colorTokens} />
            <Comments key={SIDEBAR_ELEMENTS.comments} />
            {aiChatEnabled && <ChatBot key={SIDEBAR_ELEMENTS.aiChat} />}
          </AnimatePresence>
        </div>
      )}
      <SidebarResizeHandle side="right" />
    </aside>
  );
};
