// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useWeave } from "@inditextech/weave-react";
import React from "react";
import Konva from "konva";
import {
  WEAVE_STORE_CONNECTION_STATUS,
  WeaveElementInstance,
  WeaveSelection,
  WeaveStateElement,
} from "@inditextech/weave-types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Layers,
  Lock,
  EyeOff,
  Copy,
  BringToFront,
  ArrowUp,
  ArrowDown,
  SendToBack,
  Trash,
  FlipVertical2,
  Ruler,
  CircleX,
  PencilRuler,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  WEAVE_IMAGE_TOOL_ACTION_NAME,
  WeaveCopyPasteNodesPlugin,
} from "@inditextech/weave-sdk";
import { ToolbarButton } from "@/components/room-components/toolbar/toolbar-button";
import { ToolbarDivider } from "@/components/room-components/toolbar/toolbar-divider";
import { ToolbarMenuItem } from "@/components/room-components/toolbar/toolbar-menu-item";
import { SelectionBar } from "@/components/room-components/context-bar/selection-bar";
import { useStandaloneUseCase } from "../../store/store";
import { MeasureNode } from "../../nodes/measure/measure";
import { MEASURE_NODE_TYPE } from "../../nodes/measure/constants";
import { formatForDisplay } from "@tanstack/react-hotkeys";

export const NodeToolbar = () => {
  const actualNodeRef = React.useRef<WeaveStateElement | undefined>(undefined);

  const [dontRender, setDontRender] = React.useState(false);
  const [movingImageTemplate, setMovingImageTemplate] =
    React.useState<Konva.Group | null>(null);

  const [actualMenusOpen, setActualMenusOpen] = React.useState<string[]>([]);

  const [isSelecting] = React.useState(false);

  const instance = useWeave((state) => state.instance);
  const roomLoaded = useWeave((state) => state.room.loaded);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const actualAction = useWeave((state) => state.actions.actual);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const nodePropertiesAction: "create" | "update" | undefined =
    useStandaloneUseCase((state) => state.nodeProperties.action);
  const setNodePropertiesAction = useStandaloneUseCase(
    (state) => state.setNodePropertiesAction,
  );
  const setMeasureId = useStandaloneUseCase((state) => state.setMeasureId);
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );
  const nodeCreateProps = useStandaloneUseCase(
    (state) => state.nodeProperties.createProps,
  );

  // Handle drag & transform
  React.useEffect(() => {
    if (!instance) return;

    function handleOnDrag(node: Konva.Node | null = null) {
      if (node) {
        setDontRender(true);
      } else {
        setDontRender(false);
      }
    }

    function handleOnTransform(node: Konva.Node | null = null) {
      if (node) {
        setDontRender(true);
      } else {
        setDontRender(false);
      }
    }

    instance.addEventListener("onDrag", handleOnDrag);
    instance.addEventListener("onTransform", handleOnTransform);

    return () => {
      instance.addEventListener("onDrag", handleOnDrag);
      instance.addEventListener("onTransform", handleOnTransform);
    };
  }, [instance]);

  React.useEffect(() => {
    if (!instance) return;

    function handleOnEnterTextEditMode() {
      setDontRender(true);
    }

    function handleOnExitTextEditMode() {
      setDontRender(false);
    }

    instance.addEventListener(
      "onEnterTextNodeEditMode",
      handleOnEnterTextEditMode,
    );
    instance.addEventListener(
      "onExitTextNodeEditMode",
      handleOnExitTextEditMode,
    );

    return () => {
      instance.removeEventListener(
        "onEnterTextNodeEditMode",
        handleOnEnterTextEditMode,
      );
      instance.removeEventListener(
        "onExitTextNodeEditMode",
        handleOnExitTextEditMode,
      );
    };
  }, [instance]);

  React.useEffect(() => {
    if (!instance) return;

    function handleImageTemplateFreed({ template }: { template: Konva.Group }) {
      setMovingImageTemplate(template as Konva.Group);
    }

    function handleImageTemplateLocked({
      template,
    }: {
      template: Konva.Group;
    }) {
      if (
        movingImageTemplate?.getAttrs()?.id === (template.getAttrs().id ?? "")
      ) {
        setMovingImageTemplate(null);
      }
    }

    instance.addEventListener("onImageTemplateFreed", handleImageTemplateFreed);
    instance.addEventListener(
      "onImageTemplateLocked",
      handleImageTemplateLocked,
    );

    return () => {
      instance.removeEventListener(
        "onImageTemplateFreed",
        handleImageTemplateFreed,
      );
      instance.removeEventListener(
        "onImageTemplateLocked",
        handleImageTemplateLocked,
      );
    };
  }, [instance, movingImageTemplate]);

  React.useEffect(() => {
    if (
      actualAction &&
      [
        "rectangleTool",
        "ellipseTool",
        "regularPolygonTool",
        "brushTool",
        WEAVE_IMAGE_TOOL_ACTION_NAME,
        "videoTool",
        "starTool",
        "strokeTool",
        "arrowTool",
        "colorTokenTool",
        "frameTool",
        "textTool",
        "fuzzyMaskTool",
      ].includes(actualAction)
    ) {
      setNodePropertiesAction("create");
      return;
    }

    if (!actualAction || !node) {
      setNodePropertiesAction(undefined);
      return;
    }

    if (node) {
      setNodePropertiesAction("update");
    }
  }, [actualAction, node, setNodePropertiesAction]);

  const actualNode = React.useMemo(() => {
    if (!node && actualAction && nodePropertiesAction === "create") {
      return {
        key: "creating",
        type: "undefined",
        props: {
          ...nodeCreateProps,
        },
      };
    }
    if (node && nodePropertiesAction === "update") {
      return node;
    }
    return undefined;
  }, [actualAction, node, nodePropertiesAction, nodeCreateProps]);

  React.useEffect(() => {
    if (actualNode?.key !== actualNodeRef.current?.key) {
      actualNodeRef.current = actualNode;
      setActualMenusOpen([]);
    }
    if (typeof actualNode === "undefined") {
      actualNodeRef.current = undefined;
      setActualMenusOpen([]);
    }
  }, [actualNode]);

  const isSingleNodeSelected = React.useMemo(() => {
    return nodes.length === 1;
  }, [nodes]);

  const isMeasureNode = React.useMemo(
    () => actualNode && (actualNode.type ?? "") === MEASURE_NODE_TYPE,
    [actualNode],
  );

  const isMeasureRealValueDefined = React.useMemo(
    () =>
      actualNode && isMeasureNode && actualNode.props.realMeasure !== undefined,
    [actualNode, isMeasureNode],
  );

  if (dontRender) {
    return null;
  }

  if (!roomLoaded) {
    return null;
  }

  if (isSelecting) {
    return null;
  }

  if (nodes.length === 0) {
    return null;
  }

  return (
    <>
      {isMeasureNode && (
        <SelectionBar placement="bottom" shiftX={-8}>
          <div className="pointer-events-auto flex items-center bg-white border rounded-none border-zinc-200 shadow-surface">
            <div className="flex gap-[2px] h-[26px] justify-end items-center px-0.5 my-0.5">
              <>
                <ToolbarButton
                  className="rounded-none"
                  size="mini"
                  tone="soft"
                  icon={
                    <FlipVertical2 className="px-0" size={20} strokeWidth={1} />
                  }
                  disabled={
                    weaveConnectionStatus !==
                    WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                  }
                  onClick={() => {
                    if (!instance) {
                      return;
                    }

                    const nodeInstance = instance
                      .getStage()
                      .findOne(`#${node?.key}`);

                    const measureHandler =
                      instance.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);
                    if (nodeInstance && measureHandler) {
                      measureHandler.flipOrientation(
                        nodeInstance as Konva.Group,
                      );
                    }
                  }}
                  label={
                    <div className="flex gap-3 justify-start items-center">
                      <p>Flip</p>
                    </div>
                  }
                  tooltipSide="bottom"
                  tooltipAlign="center"
                />
                <ToolbarButton
                  className="rounded-none"
                  size="mini"
                  tone="soft"
                  icon={
                    !isMeasureRealValueDefined ? (
                      <Ruler className="px-0" size={20} strokeWidth={1} />
                    ) : (
                      <PencilRuler className="px-0" size={20} strokeWidth={1} />
                    )
                  }
                  disabled={
                    weaveConnectionStatus !==
                    WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                  }
                  onClick={() => {
                    if (!instance) {
                      return;
                    }

                    const nodeInstance = instance
                      .getStage()
                      .findOne(`#${node?.key}`);

                    const measureHandler =
                      instance.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);

                    if (nodeInstance && measureHandler) {
                      setMeasureId(nodeInstance.getAttrs().id as string);
                      setMeasurementDefinitionOpen(true);
                    }
                  }}
                  label={
                    <div className="flex gap-3 justify-start items-center">
                      <p>
                        {isMeasureRealValueDefined
                          ? "Edit explicit measure"
                          : "Set explicit measure"}
                      </p>
                    </div>
                  }
                  tooltipSide="bottom"
                  tooltipAlign="center"
                />
                {isMeasureRealValueDefined && (
                  <ToolbarButton
                    className="rounded-none"
                    size="mini"
                    tone="soft"
                    icon={
                      <CircleX className="px-0" size={20} strokeWidth={1} />
                    }
                    disabled={
                      weaveConnectionStatus !==
                      WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                    }
                    onClick={() => {
                      if (!instance) {
                        return;
                      }

                      const nodeInstance = instance
                        .getStage()
                        .findOne(`#${node?.key}`);

                      const measureHandler =
                        instance.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);

                      if (nodeInstance && measureHandler) {
                        const actualSavedConfig = JSON.parse(
                          sessionStorage.getItem(
                            `weave.js_standalone_${instanceId}_${managingImageId}_config`,
                          ) || "{}",
                        );

                        instance.emitEvent("onMeasureChange", {
                          nodeId: nodeInstance.getAttrs().id,
                          unit: actualSavedConfig.measurement.unit,
                        });
                      }
                    }}
                    label={
                      <div className="flex gap-3 justify-start items-center">
                        <p>Clear explicit measure</p>
                      </div>
                    }
                    tooltipSide="bottom"
                    tooltipAlign="center"
                  />
                )}
              </>
            </div>
          </div>
        </SelectionBar>
      )}
      <SelectionBar shiftX={-8}>
        <div className="pointer-events-auto flex items-center bg-white border rounded-none border-zinc-200 shadow-surface">
          <div className="flex gap-[2px] h-[26px] justify-end items-center px-0.5 my-0.5">
            {
              <DropdownMenu
                modal={false}
                open={actualMenusOpen.includes("layering")}
              >
                <DropdownMenuTrigger
                  disabled={
                    weaveConnectionStatus !==
                    WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                  }
                  className={cn(
                    "relative rounded-none cursor-pointer h-[26px] hover:text-[#666666] focus:outline-none",
                    {
                      ["disabled:cursor-default disabled:opacity-50"]:
                        weaveConnectionStatus !==
                        WEAVE_STORE_CONNECTION_STATUS.CONNECTED,
                    },
                  )}
                  asChild
                >
                  <ToolbarButton
                    className="rounded-none"
                    size="mini"
                    tone="soft"
                    icon={<Layers className="px-0" size={20} strokeWidth={1} />}
                    disabled={
                      weaveConnectionStatus !==
                      WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                    }
                    active={actualMenusOpen.includes("layering")}
                    onClick={(e) => {
                      e.preventDefault();
                      setActualMenusOpen((prev) =>
                        prev.length > 0 ? [] : ["layering"],
                      );
                    }}
                    label={
                      <div className="flex gap-3 justify-start items-center">
                        <p>Layering</p>
                      </div>
                    }
                    tooltipSide="top"
                    tooltipAlign="center"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  onCloseAutoFocus={(e) => {
                    e.preventDefault();
                  }}
                  align="start"
                  side="bottom"
                  alignOffset={-4}
                  sideOffset={4}
                  className="min-w-[200px] font-inter"
                >
                  <ToolbarMenuItem
                    icon={<BringToFront />}
                    label="Bring to front"
                    shortcut={formatForDisplay("]")}
                    disabled={
                      weaveConnectionStatus !==
                      WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                    }
                    onClick={() => {
                      setActualMenusOpen([]);

                      if (!instance) {
                        return;
                      }

                      const nodeInstance = instance
                        .getStage()
                        .findOne(`#${node?.key}`);

                      if (!nodeInstance) {
                        return;
                      }

                      instance.bringToFront(
                        nodeInstance as WeaveElementInstance,
                      );
                    }}
                  />
                  <ToolbarMenuItem
                    icon={<ArrowUp />}
                    label="Move up"
                    shortcut={formatForDisplay("Mod+]")}
                    disabled={
                      weaveConnectionStatus !==
                      WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                    }
                    onClick={() => {
                      setActualMenusOpen([]);

                      if (!instance) {
                        return;
                      }

                      const nodeInstance = instance
                        .getStage()
                        .findOne(`#${node?.key}`);

                      if (!nodeInstance) {
                        return;
                      }

                      instance.moveUp(nodeInstance as WeaveElementInstance);
                    }}
                  />
                  <ToolbarMenuItem
                    icon={<ArrowDown />}
                    label="Move down"
                    shortcut={formatForDisplay("Mod+[")}
                    disabled={
                      weaveConnectionStatus !==
                      WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                    }
                    onClick={() => {
                      setActualMenusOpen([]);

                      if (!instance) {
                        return;
                      }

                      const nodeInstance = instance
                        .getStage()
                        .findOne(`#${node?.key}`);

                      if (!nodeInstance) {
                        return;
                      }

                      instance.moveDown(nodeInstance as WeaveElementInstance);
                    }}
                  />
                  <ToolbarMenuItem
                    icon={<SendToBack />}
                    label="Send to back"
                    shortcut={formatForDisplay("[")}
                    disabled={
                      weaveConnectionStatus !==
                      WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                    }
                    onClick={() => {
                      setActualMenusOpen([]);

                      if (!instance) {
                        return;
                      }

                      const nodeInstance = instance
                        .getStage()
                        .findOne(`#${node?.key}`);

                      if (!nodeInstance) {
                        return;
                      }

                      instance.sendToBack(nodeInstance as WeaveElementInstance);
                    }}
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            }
            <ToolbarDivider orientation="vertical" compact />
            <ToolbarButton
              className="rounded-none"
              size="mini"
              tone="soft"
              icon={<Lock className="px-0" size={20} strokeWidth={1} />}
              disabled={
                weaveConnectionStatus !==
                WEAVE_STORE_CONNECTION_STATUS.CONNECTED
              }
              onClick={() => {
                setActualMenusOpen([]);

                if (!instance) {
                  return;
                }

                const nodeInstance = instance
                  .getStage()
                  .findOne(`#${node?.key}`);

                if (!nodeInstance) {
                  return;
                }

                if (isSingleNodeSelected) {
                  instance.lockNode(nodeInstance as WeaveElementInstance);
                }
              }}
              label={
                <div className="flex gap-3 justify-start items-center">
                  <p>Lock</p>
                </div>
              }
              tooltipSide="top"
              tooltipAlign="center"
            />
            <ToolbarButton
              className="rounded-none"
              size="mini"
              tone="soft"
              icon={<EyeOff className="px-0" size={20} strokeWidth={1} />}
              disabled={
                weaveConnectionStatus !==
                WEAVE_STORE_CONNECTION_STATUS.CONNECTED
              }
              onClick={() => {
                setActualMenusOpen([]);

                if (!instance) {
                  return;
                }

                if (isSingleNodeSelected) {
                  const nodeInstance = instance
                    .getStage()
                    .findOne(`#${node?.key}`);

                  if (!nodeInstance) {
                    return;
                  }

                  instance.hideNode(nodeInstance as WeaveElementInstance);
                }
              }}
              label={
                <div className="flex gap-3 justify-start items-center">
                  <p>Hide</p>
                </div>
              }
              tooltipSide="top"
              tooltipAlign="center"
            />
            <ToolbarButton
              className="rounded-none"
              size="mini"
              tone="soft"
              icon={<Copy className="px-0" size={20} strokeWidth={1} />}
              disabled={
                weaveConnectionStatus !==
                WEAVE_STORE_CONNECTION_STATUS.CONNECTED
              }
              onClick={async () => {
                setActualMenusOpen([]);

                if (!instance) {
                  return;
                }

                const weaveCopyPasteNodesPlugin =
                  instance.getPlugin<WeaveCopyPasteNodesPlugin>(
                    "copyPasteNodes",
                  );
                if (weaveCopyPasteNodesPlugin) {
                  await weaveCopyPasteNodesPlugin.copy();
                }
              }}
              label={
                <div className="flex gap-3 justify-start items-center">
                  <p>Copy</p>
                  {formatForDisplay("Mod+C")}
                </div>
              }
              tooltipSide="top"
              tooltipAlign="center"
            />
            <ToolbarButton
              className="rounded-none"
              size="mini"
              tone="soft"
              icon={<Trash className="px-0" size={20} strokeWidth={1} />}
              disabled={
                weaveConnectionStatus !==
                WEAVE_STORE_CONNECTION_STATUS.CONNECTED
              }
              onClick={() => {
                setActualMenusOpen([]);

                if (!instance) {
                  return;
                }

                if (actualNode) {
                  instance.removeNode(actualNode);
                  return;
                }

                if (!actualNode && nodes.length > 1) {
                  const elements = nodes
                    .map((n: WeaveSelection) => n.node)
                    .filter((n) => n !== undefined);
                  instance.removeNodes(elements);
                }
              }}
              label={
                <div className="flex gap-3 justify-start items-center">
                  <p>Remove</p>
                  {formatForDisplay("Del")}
                </div>
              }
              tooltipSide="top"
              tooltipAlign="center"
            />
          </div>
        </div>
      </SelectionBar>
    </>
  );
};
