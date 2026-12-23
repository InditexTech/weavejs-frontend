// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { AnimatePresence } from "framer-motion";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { useIAChat } from "@/store/ia-chat";
import { ImagesLibrary } from "../room-components/images-library/images-library";
import { FramesLibrary } from "../room-components/frames-library/frames-library";
import { ColorTokensLibrary } from "../room-components/color-tokens-library/color-tokens-library";
import { NodeProperties } from "../room-components/overlay/node-properties";
import { Comments } from "../room-components/comment/comments";
import { VideosLibrary } from "../room-components/videos-library/videos-library";
import { TemplatesLibrary } from "../room-components/templates-library/templates-library";
import { Measures } from "../room-components/measures/measures";
import { GuidesLibrary } from "../room-components/guides-library/guides-library";

// Loaded on demand: pulls in markdown, math and diagram renderers.
const ChatBotLazy = React.lazy(() =>
  import("../room-components/ai-components/chatbot").then((m) => ({
    default: m.ChatBot,
  })),
);

const ChatBot = () => (
  <React.Suspense fallback={null}>
    <ChatBotLazy />
  </React.Suspense>
);

/** The libraries, the comments and the chat: one of them shows, the one that is active. */
export const LibraryPanels = () => {
  const aiChatEnabled = useIAChat((state) => state.enabled);

  return (
    <AnimatePresence>
      <ImagesLibrary key={SIDEBAR_ELEMENTS.images} />
      <GuidesLibrary key={SIDEBAR_ELEMENTS.guides} />
      <TemplatesLibrary key={SIDEBAR_ELEMENTS.templates} />
      <VideosLibrary key={SIDEBAR_ELEMENTS.videos} />
      <FramesLibrary key={SIDEBAR_ELEMENTS.frames} />
      <ColorTokensLibrary key={SIDEBAR_ELEMENTS.colorTokens} />
      <Comments key={SIDEBAR_ELEMENTS.comments} />
      <Measures key={SIDEBAR_ELEMENTS.measures} />
      {aiChatEnabled && <ChatBot key={SIDEBAR_ELEMENTS.aiChat} />}
    </AnimatePresence>
  );
};

/** The properties of what is selected, or of the page when nothing is. */
export const PropertiesPanel = () => (
  <AnimatePresence>
    <NodeProperties />
  </AnimatePresence>
);
