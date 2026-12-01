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
import { GuidesLibrary } from "../room-components/guides-library/guides-library";

export const RoomRightSidebar = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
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

  return (
    <section
      className={cn(
        "z-0 top-0 right-0 w-[var(--room-right-w)] flex flex-col justify-between",
        {
          ["absolute top-[var(--room-toolbar-h)] border-l-[0.5px] border-l-[#c9c9c9]"]:
            layoutMode === "docked",
          ["absolute top-[var(--room-float-top)] right-[var(--room-float-gap)] border-[0.5px] border-[#c9c9c9] drop-shadow"]:
            layoutMode === "floating",
          ["h-[65px]"]: imageCroppingEnabled,
          ["bottom-[var(--room-footer-h)]"]:
            !imageCroppingEnabled && layoutMode === "docked",
          ["bottom-[calc(var(--room-footer-h)+var(--room-float-gap))]"]:
            !imageCroppingEnabled && layoutMode === "floating",
          ["visible pointer-events-auto"]:
            !imageCroppingEnabled && showRightSidebar,
          ["invisible pointer-events-none"]:
            imageCroppingEnabled || !showRightSidebar,
        },
      )}
    >
      <div className="w-full h-full flex flex-col">
        {WEAVE_STORE_CONNECTION_STATUS.CONNECTED === weaveConnectionStatus &&
          showContent &&
          !isRoomSwitching && (
            <div className="w-full flex-1 min-h-0 bg-white">
              <AnimatePresence>
                {WEAVE_STORE_CONNECTION_STATUS.CONNECTED ===
                  weaveConnectionStatus && (
                  <>
                    <NodeProperties />
                    <ImagesLibrary key={SIDEBAR_ELEMENTS.images} />
                    <GuidesLibrary key={SIDEBAR_ELEMENTS.guides} />
                    <TemplatesLibrary key={SIDEBAR_ELEMENTS.templates} />
                    <VideosLibrary key={SIDEBAR_ELEMENTS.videos} />
                    <FramesLibrary key={SIDEBAR_ELEMENTS.frames} />
                    <ColorTokensLibrary key={SIDEBAR_ELEMENTS.colorTokens} />
                    <Comments key={SIDEBAR_ELEMENTS.comments} />
                    {/* <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} /> */}
                    {aiChatEnabled && <ChatBot key={SIDEBAR_ELEMENTS.aiChat} />}
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
      </div>
    </section>
  );
};
