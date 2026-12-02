// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  usePromptInputAttachments,
  PromptInputTools,
  PromptInputSelect,
  PromptInputSelectItem,
  PromptInputSelectContent,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputHeader,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector";
import React from "react";
import { useIAChat } from "@/store/ia-chat";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { Label } from "@/components/ui/label";
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { sidebarInsets } from "@/lib/room-layout";
import { useRoomSidebars } from "@/store/room-sidebars";
import { useWeave } from "@inditextech/weave-react";
import {
  Attachment,
  AttachmentData,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ai-elements/attachments";
import { usePromptInputReferencedSources } from "@/components/ai-elements/prompt-input";
import { SourceDocumentUIPart } from "ai";
import { toast } from "sonner";

const GEMINI_IMAGE_ASPECT_RATIOS = [
  "1:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "9:16",
  "16:9",
  "21:9",
] as const;

const CHATGPT_IMAGE_ASPECT_RATIOS = ["1:1", "1:5", "5:1"] as const;

const GEMINI_IMAGE_SIZES = ["1K", "2K", "4K"] as const;
const CHATGPT_IMAGE_SIZES = ["256x256", "512x512", "1024x1024"] as const;

const CHATGPT_IMAGE_QUALITIES = ["low", "medium", "high"] as const;

const MODELS = [
  // {
  //   id: "openai/gpt-image-1",
  //   name: "GPT-4o",
  //   chef: "OpenAI",
  //   chefSlug: "openai",
  //   providers: ["openai"],
  // },
  {
    id: "gemini-3.1-flash-image-preview",
    name: "Gemini 3 Pro (Preview)",
    provider: "Gemini",
    slug: "google",
    providers: ["google"],
  },
];

/** The least space between the prompt and the edge of the window. */
const PROMPT_MARGIN = 16;

const ChatBotPrompt = () => {
  const [open, setOpen] = React.useState(false);

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const promptRef = React.useRef<HTMLDivElement>(null);

  const selectionActive = useWeave((state) => state.selection.active);

  const room = useCollaborationRoom((state) => state.room);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const threadId = useIAChat((state) => state.threadId);
  const hidden = useIAChat((state) => state.hidden);
  const setPromptHeight = useIAChat((state) => state.setPromptHeight);
  const leftWidth = useRoomSidebars((state) => state.leftWidth);
  const rightWidth = useRoomSidebars((state) => state.rightWidth);
  const leftSidebarOpen = useCollaborationRoom(
    (state) => state.showLeftSidebar,
  );
  const rightSidebarOpen = useCollaborationRoom(
    (state) => state.showRightSidebar,
  );
  const imageModel = useIAChat((state) => state.imageOptions.model);
  const imagesSamples = useIAChat((state) => state.imageOptions.samples);
  const imageAspectRatio = useIAChat((state) => state.imageOptions.aspectRatio);
  const imagesSize = useIAChat((state) => state.imageOptions.size);
  const imageQuality = useIAChat((state) => state.imageOptions.quality);
  const status = useIAChat((state) => state.status);
  const sendMessage = useIAChat((state) => state.sendMessage);
  const setAiView = useIAChat((state) => state.setView);
  const setImageModel = useIAChat((state) => state.setImageModel);
  const setImagesSamples = useIAChat((state) => state.setImageSamples);
  const setImageAspectRatio = useIAChat((state) => state.setImageAspectRatio);
  const setImageSize = useIAChat((state) => state.setImageSize);
  const setImageQuality = useIAChat((state) => state.setImageQuality);
  const scrollToBottom = useIAChat((state) => state.scrollToBottom);

  const selectedModelData = MODELS.find((model) => model.id === imageModel);
  const models = Array.from(new Set(MODELS.map((model) => model.provider)));

  const [references, setReferences] = React.useState<SourceDocumentUIPart[]>(
    [],
  );

  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const setShowRightSidebar = useCollaborationRoom(
    (state) => state.setShowRightSidebar,
  );

  const AI_AVAILABLE = import.meta.env.VITE_AI_AVAILABLE === "true";

  const handleSubmit = React.useCallback(
    async (message: PromptInputMessage) => {
      const hasText = Boolean(message.text);
      const hasAttachments = Boolean(message.files?.length);
      const hasReferences = Boolean(references?.length);

      if (!(hasText || hasAttachments || hasReferences)) {
        return;
      }

      if (!sendMessage) {
        console.warn("sendMessage function is not set.");
        return;
      }

      if (scrollToBottom) {
        scrollToBottom();
      }

      if (!room || !actualPageId) {
        console.error("Room or actualPageId is not available.");
        toast.error("No active room or page available, please try again.");
        return;
      }

      if (threadId === "not-defined") {
        return;
      }

      if (!AI_AVAILABLE) {
        return;
      }

      sendMessage(message, {
        body: {
          pageId: actualPageId,
          referenceNodes: references,
          imageOption: {
            model: imageModel,
            samples: imagesSamples,
            aspectRatio: imageAspectRatio,
            quality: imageQuality,
            size: imagesSize,
          },
        },
      });
      setAiView("chat");
      setSidebarActive(SIDEBAR_ELEMENTS.aiChat);
      setShowRightSidebar(true);
    },
    [
      room,
      actualPageId,
      threadId,
      AI_AVAILABLE,
      references,
      imageModel,
      imagesSamples,
      imageAspectRatio,
      imagesSize,
      imageQuality,
      sendMessage,
      setAiView,
      setSidebarActive,
      setShowRightSidebar,
      scrollToBottom,
    ],
  );

  // What else stands at the bottom centre (the pen bar, the mask size) keeps
  // above the prompt, so it has to know how tall it is. Hidden, it is 0.
  React.useEffect(() => {
    const element = promptRef.current;
    if (!element) return;

    const publish = () => setPromptHeight(element.offsetHeight);
    publish();

    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => {
      observer.disconnect();
      setPromptHeight(0);
    };
  }, [setPromptHeight]);

  // It stands between the sidebars that are open, not under them.
  const insets = sidebarInsets({
    leftWidth,
    rightWidth,
    leftSidebarOpen,
    rightSidebarOpen,
  });

  return (
    <div
      ref={promptRef}
      style={{
        left: Math.max(PROMPT_MARGIN, insets.left),
        right: Math.max(PROMPT_MARGIN, insets.right),
      }}
      className={cn("pointer-events-none fixed justify-center items-center", {
        ["hidden"]: hidden,
        ["flex drop-shadow bottom-[66px]"]: !hidden,
      })}
    >
      <div
        className={cn(
          "relative w-[800px] max-w-full pointer-events-auto border-[0.5px] border-[#c9c9c9]",
          {
            ["pointer-events-none"]: selectionActive,
            ["pointer-events-auto"]: !selectionActive,
          },
        )}
      >
        <PromptInput
          globalDrop
          multiple
          onSubmit={handleSubmit}
          className="bg-white flex flex-col"
        >
          <PromptInputHeaderDisplay setReferences={setReferences} />
          <PromptInputBody>
            <PromptInputTextarea
              ref={textareaRef}
              className="rounded-none"
              placeholder="What do you want to create..."
              onFocus={() => {
                window.weaveOnFieldFocus = true;
              }}
              onBlurCapture={() => {
                window.weaveOnFieldFocus = false;
              }}
            />
          </PromptInputBody>
          <PromptInputFooter className="flex-wrap">
            <PromptInputTools className="flex-wrap gap-1">
              <ModelSelector onOpenChange={setOpen} open={open}>
                <ModelSelectorTrigger asChild>
                  <Button
                    className="w-[140px] h-[40px] px-3 border-0 border-[#c9c9c9] shadow-none rounded-none font-inter text-xs cursor-pointer"
                    variant="outline"
                  >
                    <Label className="font-inter text-xs text-[#c9c9c9]">
                      Model
                    </Label>
                    {selectedModelData?.name && (
                      <ModelSelectorName>
                        {selectedModelData.name}
                      </ModelSelectorName>
                    )}
                  </Button>
                </ModelSelectorTrigger>
                <ModelSelectorContent>
                  <ModelSelectorInput placeholder="Search models..." />
                  <ModelSelectorList>
                    <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                    {models.map((model) => (
                      <ModelSelectorGroup heading={model} key={model}>
                        {MODELS.filter(
                          (actModel) => model === actModel.provider,
                        ).map((model) => (
                          <ModelSelectorItem
                            key={model.id}
                            onSelect={() => {
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              setImageModel(model.id as any);
                              setOpen(false);
                            }}
                            value={model.id}
                          >
                            <ModelSelectorName>{model.name}</ModelSelectorName>
                            {imageModel === model.id ? (
                              <CheckIcon className="ml-auto size-4" />
                            ) : (
                              <div className="ml-auto size-4" />
                            )}
                          </ModelSelectorItem>
                        ))}
                      </ModelSelectorGroup>
                    ))}
                  </ModelSelectorList>
                </ModelSelectorContent>
              </ModelSelector>
              <PromptInputSelect
                value={`${imagesSamples}`}
                onValueChange={(value) => setImagesSamples(parseInt(value, 10))}
              >
                <PromptInputSelectTrigger className="cursor-pointer font-inter text-xs !h-[40px] rounded-none">
                  <div className="flex justify-start items-center gap-3">
                    <Label className="font-inter text-xs text-[#c9c9c9]">
                      Amount
                    </Label>
                    <PromptInputSelectValue
                      placeholder="Amount"
                      className="font-inter text-black text-xs"
                    />
                  </div>
                </PromptInputSelectTrigger>
                <PromptInputSelectContent className="rounded-none">
                  <PromptInputSelectItem
                    className="cursor-pointer rounded-none font-inter text-xs"
                    value="1"
                  >
                    1
                  </PromptInputSelectItem>
                  <PromptInputSelectItem
                    className="cursor-pointer rounded-none font-inter text-xs"
                    value="2"
                  >
                    2
                  </PromptInputSelectItem>
                  <PromptInputSelectItem
                    className="cursor-pointer rounded-none font-inter text-xs"
                    value="3"
                  >
                    3
                  </PromptInputSelectItem>
                  <PromptInputSelectItem
                    className="cursor-pointer rounded-none font-inter text-xs"
                    value="4"
                  >
                    4
                  </PromptInputSelectItem>
                </PromptInputSelectContent>
              </PromptInputSelect>
              <PromptInputSelect
                value={imageAspectRatio}
                onValueChange={setImageAspectRatio}
              >
                <PromptInputSelectTrigger className="cursor-pointer font-inter text-xs !h-[40px] rounded-none">
                  <div className="flex justify-start items-center gap-3">
                    <Label className="font-inter text-xs text-[#c9c9c9]">
                      Aspect Ratio
                    </Label>
                    <PromptInputSelectValue
                      placeholder="Aspect Ratio"
                      className="font-inter text-black text-xs"
                    />
                  </div>
                </PromptInputSelectTrigger>
                <PromptInputSelectContent className="rounded-none">
                  {imageModel === "gemini-3.1-flash-image-preview" &&
                    GEMINI_IMAGE_ASPECT_RATIOS.map((ratio) => (
                      <PromptInputSelectItem
                        key={ratio}
                        className="cursor-pointer rounded-none font-inter text-xs"
                        value={ratio}
                      >
                        {ratio}
                      </PromptInputSelectItem>
                    ))}
                  {imageModel === "openai/gpt-image-1" &&
                    CHATGPT_IMAGE_ASPECT_RATIOS.map((ratio) => (
                      <PromptInputSelectItem
                        key={ratio}
                        className="cursor-pointer rounded-none font-inter text-xs"
                        value={ratio}
                      >
                        {ratio}
                      </PromptInputSelectItem>
                    ))}
                </PromptInputSelectContent>
              </PromptInputSelect>
              <PromptInputSelect
                value={imagesSize}
                onValueChange={(value) => {
                  if (value === "") return;
                  setImageSize(value);
                }}
              >
                <PromptInputSelectTrigger className="cursor-pointer font-inter text-xs !h-[40px] rounded-none">
                  <div className="flex justify-start items-center gap-3">
                    <Label className="font-inter text-xs text-[#c9c9c9]">
                      Size
                    </Label>
                    <PromptInputSelectValue
                      placeholder="Size"
                      className="font-inter text-black text-xs"
                    />
                  </div>
                </PromptInputSelectTrigger>
                <PromptInputSelectContent className="rounded-none">
                  {imageModel === "gemini-3.1-flash-image-preview" &&
                    GEMINI_IMAGE_SIZES.map((size) => (
                      <PromptInputSelectItem
                        key={size}
                        className="cursor-pointer rounded-none font-inter text-xs"
                        value={size}
                      >
                        {size}
                      </PromptInputSelectItem>
                    ))}
                  {imageModel === "openai/gpt-image-1" &&
                    CHATGPT_IMAGE_SIZES.map((size) => (
                      <PromptInputSelectItem
                        key={size}
                        className="cursor-pointer rounded-none font-inter text-xs"
                        value={size}
                      >
                        {size}
                      </PromptInputSelectItem>
                    ))}
                </PromptInputSelectContent>
              </PromptInputSelect>
              {imageModel === "openai/gpt-image-1" && (
                <PromptInputSelect
                  value={imageQuality}
                  onValueChange={setImageQuality}
                >
                  <PromptInputSelectTrigger className="cursor-pointer font-inter text-xs">
                    <div className="flex justify-start items-center gap-3">
                      <Label className="font-inter text-xs text-[#c9c9c9]">
                        Quality
                      </Label>
                      <PromptInputSelectValue
                        placeholder="Size"
                        className="font-inter text-black text-xs"
                      />
                    </div>
                  </PromptInputSelectTrigger>
                  <PromptInputSelectContent className="rounded-none">
                    {CHATGPT_IMAGE_QUALITIES.map((quality) => (
                      <PromptInputSelectItem
                        key={quality}
                        className="cursor-pointer rounded-none font-inter text-xs"
                        value={quality}
                      >
                        {quality}
                      </PromptInputSelectItem>
                    ))}
                  </PromptInputSelectContent>
                </PromptInputSelect>
              )}
            </PromptInputTools>
            <PromptInputSubmit
              className="cursor-pointer rounded-none"
              disabled={threadId === "not-defined" || threadId === "undefined"}
              status={threadId === "not-defined" ? undefined : status}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
};

const PromptInputAttachmentsDisplay = () => {
  const attachments = usePromptInputAttachments();
  const refs = usePromptInputReferencedSources();

  const handleRemove = React.useCallback(
    (id: string) => refs.remove(id),
    [refs],
  );

  if (attachments.files.length === 0 && refs.sources.length === 0) {
    return null;
  }

  return (
    <Attachments variant="inline">
      {attachments.files.map((attachment) => (
        <Attachment
          data={attachment}
          key={attachment.id}
          onRemove={() => attachments.remove(attachment.id)}
        >
          <AttachmentPreview />
          <AttachmentRemove />
        </Attachment>
      ))}
      {refs.sources.map((source) => (
        <SourceItem
          key={source.id}
          onRemove={handleRemove}
          source={source as AttachmentData}
        />
      ))}
    </Attachments>
  );
};

interface SourceItemProps {
  source: AttachmentData;
  onRemove: (id: string) => void;
}

const SourceItem = React.memo(({ source, onRemove }: SourceItemProps) => {
  const handleRemove = React.useCallback(
    () => onRemove(source.id),
    [onRemove, source.id],
  );
  return (
    <Attachment data={source} key={source.id} onRemove={handleRemove}>
      <AttachmentPreview />
      <AttachmentInfo />
      <AttachmentRemove />
    </Attachment>
  );
});

type PromptInputHeaderDisplayProps = {
  setReferences: React.Dispatch<React.SetStateAction<SourceDocumentUIPart[]>>;
};

const PromptInputHeaderDisplay = ({
  setReferences,
}: Readonly<PromptInputHeaderDisplayProps>) => {
  const refs = usePromptInputReferencedSources();
  const attachments = usePromptInputAttachments();

  const setAddReference = useIAChat((state) => state.setAddReference);

  React.useEffect(() => {
    setReferences(refs.sources);
  }, [refs.sources]);

  React.useEffect(() => {
    setAddReference(refs.add);
  }, []);

  if (refs.sources.length === 0 && attachments.files.length === 0) {
    return null;
  }

  return (
    <PromptInputHeader className="w-full p-3 border-b-[0.5px] border-[#c9c9c9] flex gap-1">
      <PromptInputAttachmentsDisplay />
    </PromptInputHeader>
  );
};

export default ChatBotPrompt;
