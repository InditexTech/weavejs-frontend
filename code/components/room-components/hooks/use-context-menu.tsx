// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Hotkey } from "@/components/ui/hotkey";
import { pasteAtPoint } from "@/lib/paste-at-pointer";
import { toast } from "sonner";
import {
  containerOverCursor,
  WeaveContextMenuPlugin,
  WeaveCopyPasteNodesPlugin,
  WeaveStageContextMenuPluginOnNodeContextMenuEvent,
  WEAVE_IMAGE_CROP_END_TYPE,
} from "@inditextech/weave-sdk";
import { Vector2d } from "konva/lib/types";
import {
  WeaveElementInstance,
  WeaveSelection,
  WEAVE_EXPORT_RETURN_FORMAT,
} from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { ContextMenuOption } from "../context-menu";
import {
  ClipboardCopy,
  ClipboardPaste,
  Group,
  Ungroup,
  Trash,
  SendToBack,
  BringToFront,
  ArrowUp,
  ArrowDown,
  ImageDown,
  Lock,
  EyeOff,
  Link,
  PackagePlus,
  PackageOpen,
  Paperclip,
  PanelLeftRightDashed,
  FlipHorizontal,
  FlipVertical,
  SlidersHorizontal,
} from "lucide-react";
import { useExportPageToImageServerSide } from "./use-export-page-to-image-server-side";
import { ImageTemplateNode } from "@/components/nodes/image-template/image-template";
import { setTemplateOnPosition } from "@/components/utils/templates";
import { useTemplates } from "@/store/templates";
import { usePromptInputAttachments } from "@/components/ai-elements/prompt-input";
import { useIAChat } from "@/store/ia-chat";
import Konva from "konva";
import { useHandleGuides } from "./use-handle-guides";
import { useJsonTemplate } from "./use-json-template";
import { addTemplateAtPosition } from "@/lib/utils";
import { getRefusal } from "@/lib/image-adjustments/refusal";
import { getAdjustTarget } from "@/lib/image-adjustments/adjustments";
import { ADJUSTABLE_NODE_TYPES } from "./use-adjust-availability";
import { useOpenImageAdjust } from "./use-open-image-adjust";
import { isCopying } from "./use-copy-mode";
import { flipImage } from "@/lib/image-adjustments/copy";

function useContextMenu() {
  const instance = useWeave((state) => state.instance);

  const room = useCollaborationRoom((state) => state.room);
  const contextMenuShow = useCollaborationRoom(
    (state) => state.contextMenu.show,
  );
  const setContextMenuShow = useCollaborationRoom(
    (state) => state.setContextMenuShow,
  );
  const setContextMenuPosition = useCollaborationRoom(
    (state) => state.setContextMenuPosition,
  );
  const setContextMenuOptions = useCollaborationRoom(
    (state) => state.setContextMenuOptions,
  );
  const setExportNodes = useCollaborationRoom((state) => state.setExportNodes);
  const setExportConfigVisible = useCollaborationRoom(
    (state) => state.setExportPageToImageConfigVisible,
  );

  const linkedNode = useCollaborationRoom((state) => state.linkedNode);
  const setLinkedNode = useCollaborationRoom((state) => state.setLinkedNode);

  const activeTemplate = useCollaborationRoom(
    (state) => state.templates.active,
  );

  const workloadsEnabled = useCollaborationRoom(
    (state) => state.features.workloads,
  );
  const openImageAdjust = useOpenImageAdjust();

  const aiChatEnabled = useIAChat((state) => state.enabled);
  const addReference = useIAChat((state) => state.addReference);

  const setTemplateData = useTemplates((state) => state.setData);
  const setTemplateSaveDialogVisible = useTemplates(
    (state) => state.setSaveDialogVisible,
  );
  const setTemplateSaveDialogKind = useTemplates(
    (state) => state.setSaveDialogKind,
  );

  const { isExporting } = useExportPageToImageServerSide();
  const { generateTemplate, generateImageTemplate } = useJsonTemplate();

  const promptInputAttachmentsController = usePromptInputAttachments();

  const { copyGuides, pasteGuides, toggleContainerGuides } = useHandleGuides();

  React.useEffect(() => {
    if (!instance) return;

    if (!contextMenuShow) {
      const contextMenuPlugin =
        instance.getPlugin<WeaveContextMenuPlugin>("contextMenu");
      if (contextMenuPlugin) {
        contextMenuPlugin.closeContextMenu();
      }
    }
  }, [instance, contextMenuShow]);

  const getContextMenu = React.useCallback(
    async ({
      actActionActive,
      canUnGroup,
      nodes,
      canGroup,
      clickPoint,
      stageClickPoint,
    }: {
      actActionActive: string | undefined;
      canUnGroup: boolean;
      canGroup: boolean;
      nodes: WeaveSelection[];
      clickPoint: Vector2d;
      stageClickPoint: Vector2d;
    }): Promise<ContextMenuOption[]> => {
      if (!instance) return [];

      const options: ContextMenuOption[] = [];

      const singleLocked =
        nodes.length === 1 && nodes[0].instance.getAttrs().locked;

      const isSingleImage =
        nodes.length === 1 && nodes[0].node?.type === "image";
      const isSingleImageTemplate =
        nodes.length === 1 && nodes[0].node?.type === "image-template";

      const hasLinkedImageNode =
        linkedNode !== null && linkedNode.getAttrs().nodeType === "image";

      const adjustNodeType = nodes[0]?.instance.getAttrs().nodeType;
      if (
        workloadsEnabled &&
        nodes.length === 1 &&
        ADJUSTABLE_NODE_TYPES.includes(adjustNodeType)
      ) {
        const attrs = nodes[0].instance.getAttrs();
        const nodeId = attrs.id ?? "";
        const lock = instance.getNodeMutexLock(nodeId);
        const lockedByOther =
          !!lock && lock.user.id !== instance.getStore().getUser().id;
        const imageNode = getAdjustTarget(instance, nodeId)?.imageNode;
        const refused =
          !!imageNode && !!(await getRefusal(instance, imageNode));

        options.push({
          id: "adjust-image",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Adjust…</div>
            </div>
          ),
          icon: <SlidersHorizontal size={16} />,
          disabled: !!singleLocked || lockedByOther || refused,
          onClick: () => {
            openImageAdjust(nodeId);
            setContextMenuShow(false);
          },
        });
      }

      if (isSingleImage) {
        // NATIVE IMAGE FLIP
        const flipAxes = [
          {
            axis: "horizontal",
            label: "Flip horizontally",
            icon: FlipHorizontal,
          },
          { axis: "vertical", label: "Flip vertically", icon: FlipVertical },
        ] as const;
        for (const { axis, label, icon: Icon } of flipAxes) {
          options.push({
            id: `flip-image-${axis}`,
            type: "button",
            label: (
              <div className="w-full flex justify-between items-center">
                <div>{label}</div>
              </div>
            ),
            icon: <Icon size={16} />,
            disabled: !!singleLocked,
            onClick: () => {
              const imageNode = nodes[0].instance as Konva.Group;
              imageNode.closeCrop(WEAVE_IMAGE_CROP_END_TYPE.CANCEL);
              flipImage(instance, imageNode, axis, isCopying(false));
              setContextMenuShow(false);
            },
          });
        }
        options.push({
          id: "div-flip-image",
          type: "divider",
        });
      }

      if (nodes.length > 0 && aiChatEnabled) {
        // LINK IMAGE AS ATTACHMENT TOOLS
        // if (isSingleImage) {
        options.push({
          id: "set-prompt-attachment-image",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Set as prompt attachment</div>
            </div>
          ),
          icon: <Paperclip size={16} />,
          onClick: async () => {
            setContextMenuShow(false);

            const id = toast.loading("Generating attachment…");

            const selectionImage = (await instance.exportNodes(
              nodes.map((n) => n.instance),
              (nodes: Konva.Node[]) => nodes,
              {
                format: "image/png",
                padding: 0,
                backgroundColor: "#ffffff",
                pixelRatio: 1,
              },
              WEAVE_EXPORT_RETURN_FORMAT.BLOB,
            )) as Blob;

            const file = new File([selectionImage], "image.png", {
              type: "image/png",
            });

            promptInputAttachmentsController.add([file]);

            toast.dismiss(id);
          },
        });
        options.push({
          id: "set-prompt-reference",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Set as prompt reference</div>
            </div>
          ),
          icon: <Paperclip size={16} />,
          onClick: async () => {
            setContextMenuShow(false);

            for (const node of nodes) {
              addReference?.({
                type: "source-document",
                sourceId: node.node?.key ?? "",
                mediaType: node.node?.type ?? "unknown",
                title: `[${node.node?.type ?? "unknown"}] ${node.node?.key ?? "-"}`,
              });
            }
          },
        });
        // LINK IMAGE TOOLS
        if (isSingleImage) {
          options.push({
            id: "set-linked-image",
            type: "button",
            label: (
              <div className="w-full flex justify-between items-center">
                <div>Set as template link</div>
              </div>
            ),
            icon: <Link size={16} />,
            onClick: async () => {
              setLinkedNode(nodes[0].instance);
              setContextMenuShow(false);
              toast.success("Image set as template link");
            },
          });
          // SEPARATOR
          options.push({
            id: "div-link-image-tools",
            type: "divider",
          });
        }

        // IMAGE TEMPLATE TOOLS
        if (isSingleImageTemplate && hasLinkedImageNode) {
          options.push({
            id: "set-image-link",
            type: "button",
            label: (
              <div className="w-full flex justify-between items-center">
                <div>Link image</div>
              </div>
            ),
            icon: <Link size={16} />,
            onClick: async () => {
              if (!instance) return;

              const handler =
                instance.getNodeHandler<ImageTemplateNode>("image-template");

              if (handler) {
                handler.setImage(
                  nodes[0].instance,
                  linkedNode as WeaveElementInstance,
                );
              }

              setLinkedNode(null);
              setContextMenuShow(false);
            },
          });
          // SEPARATOR
          options.push({
            id: "div-image-template-tools",
            type: "divider",
          });
        }

        if (!singleLocked) {
          // EXPORT ON THE SERVER
          options.push({
            id: "export-server",
            type: "button",
            label: (
              <div className="w-full flex justify-between items-center">
                <div>Export as image</div>
                <Hotkey keys={"Shift+Mod+E"} />
              </div>
            ),
            icon: <ImageDown size={16} />,
            disabled: nodes.length <= 0 || isExporting,
            onClick: async () => {
              setExportNodes(nodes.map((n) => n.node?.key ?? ""));
              setExportConfigVisible(true);
              setContextMenuShow(false);
            },
          });
          // SEPARATOR
          options.push({
            id: "div-0",
            type: "divider",
          });
        }

        options.push({
          id: "create-template-instance",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Add template instance here</div>
            </div>
          ),
          icon: <PackageOpen size={16} />,
          disabled: !sessionStorage.getItem(`weave.js_${room}_template`),
          onClick: () => {
            if (!instance) return;
            const templateString = sessionStorage.getItem(
              `weave.js_${room}_template`,
            );
            setTemplateOnPosition(
              instance,
              templateString ? JSON.parse(templateString) : {},
              clickPoint,
              stageClickPoint,
            );
          },
        });
        options.push({
          id: "div-templates",
          type: "divider",
        });

        if (!singleLocked) {
          // COPY
          options.push({
            id: "copy",
            type: "button",
            label: (
              <div className="w-full flex justify-between items-center">
                <div>Copy</div>
                <Hotkey keys={"Mod+C"} />
              </div>
            ),
            icon: <ClipboardCopy size={16} />,
            disabled: !["selectionTool"].includes(actActionActive ?? ""),
            onClick: async () => {
              const weaveCopyPasteNodesPlugin =
                instance.getPlugin<WeaveCopyPasteNodesPlugin>("copyPasteNodes");
              if (weaveCopyPasteNodesPlugin) {
                await weaveCopyPasteNodesPlugin.copy();
              }
              setContextMenuShow(false);
            },
          });
          options.push({
            id: "copy-as-image",
            type: "button",
            label: (
              <div className="w-full flex justify-between items-center">
                <div>Copy as image</div>
              </div>
            ),
            icon: <ClipboardCopy size={16} />,
            disabled: !["selectionTool"].includes(actActionActive ?? ""),
            onClick: async () => {
              setContextMenuShow(false);
              const weaveCopyPasteNodesPlugin =
                instance.getPlugin<WeaveCopyPasteNodesPlugin>("copyPasteNodes");
              if (weaveCopyPasteNodesPlugin) {
                await weaveCopyPasteNodesPlugin.copy(true);
              }
            },
          });
        }
      }

      options.push({
        id: "paste",
        type: "button",
        label: (
          <div className="w-full flex justify-between items-center">
            <div>Paste clipboard here</div>
            <Hotkey keys={"Mod+Alt+V"} />
          </div>
        ),
        icon: <ClipboardPaste size={16} />,
        disabled: !["selectionTool"].includes(actActionActive ?? ""),
        onClick: () => {
          const weaveCopyPasteNodesPlugin =
            instance.getPlugin<WeaveCopyPasteNodesPlugin>("copyPasteNodes");
          if (weaveCopyPasteNodesPlugin) {
            pasteAtPoint(
              weaveCopyPasteNodesPlugin,
              clickPoint,
              stageClickPoint,
            ).catch((error) => console.error("onPaste", error));
            setContextMenuShow(false);
          }
        },
      });

      if (activeTemplate !== null) {
        options.push({
          id: "div-templates-2",
          type: "divider",
        });
        options.push({
          id: "paste-template",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Materialize active template here</div>
            </div>
          ),
          icon: <ClipboardPaste size={16} />,
          disabled: !["selectionTool"].includes(actActionActive ?? ""),
          onClick: () => {
            if (!instance) return;
            const stage = instance.getStage();

            const containerId = instance.getMainLayer()?.id() ?? "";
            let pos: Konva.Vector2d | null | undefined =
              stage.getRelativePointerPosition();

            if (!pos) return;

            const { mousePoint, container } = instance.getMousePointer(pos);
            let position = mousePoint;

            if (!mousePoint) {
              toast.error(
                "Couldn't get the cursor position. Move the pointer over the canvas and try again.",
              );
            }

            if (container !== instance.getMainLayer()) {
              pos = container?.getRelativePointerPosition();

              if (pos) {
                position = pos;
              }
            }

            addTemplateAtPosition({
              instance,
              template: activeTemplate,
              containerId,
              position,
            });
          },
        });
      }

      if (
        nodes.length === 0 ||
        (nodes.length === 1 &&
          nodes[0].instance.getAttrs().nodeType === "frame")
      ) {
        options.push({
          id: "div-guides-1",
          type: "divider",
        });

        options.push({
          id: "toggle-guides",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Toggle container guides</div>
              <Hotkey keys={["G", "T"]} />
            </div>
          ),
          icon: <PanelLeftRightDashed size={16} />,
          disabled: !["selectionTool"].includes(actActionActive ?? ""),
          onClick: async () => {
            setContextMenuShow(false);

            if (!instance) return;

            const node = containerOverCursor(instance, [], stageClickPoint);

            let containerId: string = instance.getMainLayer()?.id() ?? "";
            if (node) {
              containerId = node.id();
            }

            toggleContainerGuides(containerId);
          },
        });

        options.push({
          id: "copy-guides",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Copy guides to clipboard</div>
              <Hotkey keys={["G", "Mod+C"]} />
            </div>
          ),
          icon: <ClipboardCopy size={16} />,
          disabled: !["selectionTool"].includes(actActionActive ?? ""),
          onClick: async () => {
            setContextMenuShow(false);

            if (!instance) return;

            let selectedContainerId: string =
              instance.getMainLayer()?.id() ?? "";

            if (
              nodes.length === 1 &&
              nodes[0].instance.getAttrs().nodeType === "frame"
            ) {
              selectedContainerId = nodes[0].instance.id();
            }
            if (nodes.length === 0) {
              const node = containerOverCursor(instance, [], stageClickPoint);
              if (node) {
                selectedContainerId = node.id();
              }
            }

            await copyGuides(selectedContainerId);
          },
        });

        options.push({
          id: "paste-guides",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Paste guides from clipboard</div>
              <Hotkey keys={["G", "Mod+V"]} />
            </div>
          ),
          icon: <ClipboardPaste size={16} />,
          disabled: !["selectionTool"].includes(actActionActive ?? ""),
          onClick: async () => {
            setContextMenuShow(false);

            if (!instance) return;

            let selectedContainerId: string =
              instance.getMainLayer()?.id() ?? "";

            if (
              nodes.length === 1 &&
              nodes[0].instance.getAttrs().nodeType === "frame"
            ) {
              selectedContainerId = nodes[0].instance.id();
            }
            if (nodes.length === 0) {
              const node = containerOverCursor(instance, [], stageClickPoint);
              if (node) {
                selectedContainerId = node.id();
              }
            }

            await pasteGuides(selectedContainerId);
          },
        });
      }

      if (!singleLocked && nodes.length > 0) {
        options.push({
          id: "div-templates-1",
          type: "divider",
        });
        // SAVE AS TEMPLATE
        options.push({
          id: "save-as-template",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Save selection as template</div>
            </div>
          ),
          icon: <PackagePlus size={16} />,
          disabled: !["selectionTool"].includes(actActionActive ?? ""),
          onClick: async () => {
            try {
              const template = generateTemplate(nodes);

              setTemplateData(template);
              setTemplateSaveDialogKind("template");
              setTemplateSaveDialogVisible(true);
              setContextMenuShow(false);
            } catch (error) {
              console.error(error);
              if (error instanceof Error && error.cause === "NoInstance") {
                toast.error(
                  "The canvas isn't ready yet. Try again in a moment.",
                );
              }
              if (error instanceof Error && error.cause === "NoNodesSelected") {
                toast.error(
                  "Select at least one element to generate a JSON template.",
                );
              }
            }
          },
        });
        // SAVE AS IMAGE TEMPLATE
        options.push({
          id: "save-as-image-template",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Save selection as images template</div>
            </div>
          ),
          icon: <PackagePlus size={16} />,
          disabled: !["selectionTool"].includes(actActionActive ?? ""),
          onClick: async () => {
            try {
              const template = generateImageTemplate(nodes);

              setTemplateData(template);
              setTemplateSaveDialogKind("imageTemplate");
              setTemplateSaveDialogVisible(true);
              setContextMenuShow(false);
            } catch (error) {
              console.error(error);
              if (error instanceof Error && error.cause === "NoInstance") {
                toast.error(
                  "The canvas isn't ready yet. Try again in a moment.",
                );
              }
              if (error instanceof Error && error.cause === "NoNodesSelected") {
                toast.error(
                  "Select at least one element to generate a JSON template.",
                );
              }
            }
          },
        });
      }

      if (!singleLocked && nodes.length > 0) {
        // SEPARATOR
        options.push({
          id: "div-1",
          type: "divider",
        });
      }
      if (!singleLocked && nodes.length > 0) {
        // BRING TO FRONT
        options.push({
          id: "bring-to-front",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Bring to front</div>
              <Hotkey keys={"]"} />
            </div>
          ),
          icon: <BringToFront size={16} />,
          onClick: () => {
            instance.bringToFront(nodes.map((n) => n.instance));
            setContextMenuShow(false);
          },
        });
        // MOVE UP
        options.push({
          id: "move-up",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Move up</div>
              <Hotkey keys={"Mod+]"} />
            </div>
          ),
          icon: <ArrowUp size={16} />,
          disabled: nodes.length !== 1,
          onClick: () => {
            instance.moveUp(nodes[0].instance);
            setContextMenuShow(false);
          },
        });
        // MOVE DOWN
        options.push({
          id: "move-down",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Move down</div>
              <Hotkey keys={"Mod+["} />
            </div>
          ),
          icon: <ArrowDown size={16} />,
          disabled: nodes.length !== 1,
          onClick: () => {
            instance.moveDown(nodes[0].instance);
            setContextMenuShow(false);
          },
        });
        // SEND TO BACK
        options.push({
          id: "send-to-back",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Send to back</div>
              <Hotkey keys={"["} />
            </div>
          ),
          icon: <SendToBack size={16} />,
          onClick: () => {
            instance.sendToBack(nodes.map((n) => n.instance));
            setContextMenuShow(false);
          },
        });
      }
      if (!singleLocked && nodes.length > 0) {
        options.push({
          id: "div-2",
          type: "divider",
        });
      }
      if (!singleLocked && nodes.length > 0) {
        // GROUP
        options.push({
          id: "group",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Group</div>
              <Hotkey keys={"Shift+Mod+G"} />
            </div>
          ),
          icon: <Group size={16} />,
          disabled: !canGroup,
          onClick: () => {
            instance.group(
              nodes
                .map((n) => n?.node)
                .filter((node) => typeof node !== "undefined"),
            );
            setContextMenuShow(false);
          },
        });
        // UNGROUP
        options.push({
          id: "ungroup",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Un-group</div>
              <Hotkey keys={"Shift+Mod+U"} />
            </div>
          ),
          icon: <Ungroup size={16} />,
          disabled: !canUnGroup,
          onClick: () => {
            if (nodes[0].node) {
              instance.unGroup(nodes[0].node);
              setContextMenuShow(false);
            }
          },
        });
      }
      if (nodes.length > 0) {
        // SEPARATOR
        options.push({
          id: "div-3",
          type: "divider",
        });
      }
      if (nodes.length > 0) {
        // LOCK / UNLOCK
        options.push({
          id: "lock-unlock",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Lock / Unlock</div>
            </div>
          ),
          icon: <Lock size={16} />,
          onClick: () => {
            if (!instance) return;

            for (const node of nodes) {
              const isLocked = instance.allNodesLocked([node.instance]);

              if (!isLocked) {
                instance.lockNode(node.instance);
                continue;
              }
              if (isLocked) {
                instance.unlockNode(node.instance);
              }
            }

            setContextMenuShow(false);
          },
        });
        // HIDE
        options.push({
          id: "show-hide",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Hide</div>
            </div>
          ),
          icon: <EyeOff size={16} />,
          onClick: () => {
            if (!instance) return;

            for (const node of nodes) {
              const isVisible = instance.allNodesVisible([node.instance]);

              if (isVisible) {
                instance.hideNode(node.instance);
              }
            }

            setContextMenuShow(false);
          },
        });
      }
      if (!singleLocked && nodes.length > 0) {
        // SEPARATOR
        options.push({
          id: "div-4",
          type: "divider",
        });
      }
      if (!singleLocked && nodes.length > 0) {
        // DELETE
        options.push({
          id: "delete",
          type: "button",
          label: (
            <div className="w-full flex justify-between items-center">
              <div>Delete</div>
              <Hotkey keys={"Del"} />
            </div>
          ),
          icon: <Trash size={16} />,
          onClick: () => {
            const elements = nodes
              .map((n: WeaveSelection) => n.node)
              .filter((n) => n !== undefined);
            instance.removeNodes(elements);

            setContextMenuShow(false);
          },
        });
      }

      return options;
    },
    [
      instance,
      activeTemplate,
      addReference,
      aiChatEnabled,
      promptInputAttachmentsController,
      setLinkedNode,
      setTemplateSaveDialogKind,
      setTemplateSaveDialogVisible,
      setExportConfigVisible,
      setExportNodes,
      isExporting,
      setContextMenuShow,
      room,
      linkedNode,
      workloadsEnabled,
      openImageAdjust,
    ],
  );

  const onNodeContextMenuHandler = React.useCallback(
    async ({
      selection,
      contextMenuPoint,
      clickPoint,
      stageClickPoint,
      visible,
    }: WeaveStageContextMenuPluginOnNodeContextMenuEvent) => {
      if (!instance) return;

      if (!visible) return;

      const canGroup = selection.length > 1;
      const canUnGroup =
        selection.length === 1 && (selection[0]?.node?.type ?? "") === "group";

      const actActionActive = instance.getActiveAction();

      const contextMenu = await getContextMenu({
        actActionActive,
        canUnGroup,
        nodes: selection,
        canGroup,
        clickPoint,
        stageClickPoint,
      });

      if (contextMenu.length > 0) {
        setContextMenuShow(visible);
        setContextMenuPosition(contextMenuPoint);
        setContextMenuOptions(contextMenu);
      } else {
        const contextMenuPlugin =
          instance?.getPlugin<WeaveContextMenuPlugin>("contextMenu");
        contextMenuPlugin?.closeContextMenu();
      }
    },
    [
      instance,
      getContextMenu,
      setContextMenuOptions,
      setContextMenuPosition,
      setContextMenuShow,
    ],
  );

  React.useEffect(() => {
    if (!instance) return;

    instance.addEventListener("onNodeContextMenu", onNodeContextMenuHandler);

    return () => {
      instance.removeEventListener(
        "onNodeContextMenu",
        onNodeContextMenuHandler,
      );
    };
  }, [instance, onNodeContextMenuHandler]);
}

export default useContextMenu;
