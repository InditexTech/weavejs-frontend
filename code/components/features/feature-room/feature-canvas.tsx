// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { createPortal } from "react-dom";
import { WeaveProvider, useWeave } from "@inditextech/weave-react";
import { WeaveStoreStandalone } from "@inditextech/weave-store-standalone/client";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import type { WeaveFont, WeaveUser } from "@inditextech/weave-types";
import {
  AlignHorizontalJustifyCenter,
  ArrowDown,
  ArrowUp,
  BringToFront,
  Brush,
  Circle,
  ClipboardPaste,
  Copy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Frame,
  Group,
  Hand,
  Hexagon,
  Layers,
  Lock,
  LockOpen,
  Maximize,
  Minus,
  MousePointer2,
  MoveUpRight,
  Palette,
  Redo2,
  Ruler,
  SendToBack,
  Sparkles,
  Square,
  Star,
  StickyNote,
  Trash2,
  Type,
  Ungroup,
  Undo2,
  UserMinus,
  UserPlus,
  Users,
  Upload,
  ZoomIn,
  ZoomOut,
  PaintBucket,
  Grid3x3,
  CircleDot,
  Contrast,
  SquareRoundCorner,
  SquareDashed,
  FileDown,
  Image,
  Video,
  Magnet,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  Pencil,
  Move,
  Crosshair,
  MessageSquare,
  Scissors,
  Clipboard,
  Bold,
  Italic,
  Underline,
  List,
  Crop,
  RotateCcw,
  X,
  type LucideIcon,
} from "lucide-react";
import { Check, ChevronDown } from "lucide-react";
import { ToolbarMenu } from "@/components/room-components/toolbar/toolbar-menu";
import { InputNumber } from "@/components/room-components/inputs/input-number";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import { useHotkey } from "@tanstack/react-hotkeys";
import type { WeaveStageZoomPlugin } from "@inditextech/weave-sdk";
import useGetRendererKonvaBase from "@/components/room-components/hooks/use-get-renderer-konva-base";
import {
  uint8ToBase64,
  weavejsToYDoc,
} from "@/components/use-cases/standalone/utils/utils";
import { Hotkey } from "@/components/ui/hotkey";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useIsTouchDevice } from "@/components/room-components/hooks/use-is-touch-device";
import { cn } from "@/lib/utils";
import type {
  FeatureContext,
  FeatureIcon,
  FeatureRoomDefinition,
  FeatureSeed,
  FeatureTool,
} from "@/lib/feature-rooms";
import { FONTS } from "@/components/utils/weave/fonts";
import type { Weave } from "@inditextech/weave-sdk";
import {
  PeerGroup,
  WeaveStoreLocalPeer,
} from "@/lib/feature-rooms/collab-store";
import { PeerPane, PeopleBadge } from "./feature-peer";
import { MeasureBase } from "./measure-base";
import { FeatureControlPanel } from "./feature-control";
import { FeatureInspector } from "./feature-inspector";
import { FeatureLayers } from "./feature-layers";
import { usePens } from "@/store/pens";
import { useCollaborationRoom } from "@/store/store";
import { PenBar } from "@/components/room-components/overlay/pen-bar";
import { TextBar } from "./text-bar";

const ICONS: Record<FeatureIcon, LucideIcon> = {
  MousePointer2,
  Hand,
  Square,
  Circle,
  Star,
  Hexagon,
  Minus,
  MoveUpRight,
  Type,
  StickyNote,
  Frame,
  Ruler,
  Brush,
  Eraser,
  Group,
  Ungroup,
  Lock,
  LockOpen,
  EyeOff,
  Eye,
  Undo2,
  Redo2,
  BringToFront,
  SendToBack,
  ArrowUp,
  ArrowDown,
  Copy,
  ClipboardPaste,
  Palette,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize,
  Layers,
  Trash2,
  AlignHorizontalJustifyCenter,
  Sparkles,
  UserPlus,
  UserMinus,
  Users,
  Upload,
  PaintBucket,
  Grid3x3,
  CircleDot,
  Contrast,
  SquareRoundCorner,
  SquareDashed,
  FileDown,
  Image,
  Video,
  Magnet,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  Pencil,
  Move,
  Crosshair,
  MessageSquare,
  Scissors,
  Clipboard,
  Bold,
  Italic,
  Underline,
  List,
  Crop,
  RotateCcw,
  Check,
  X,
};

/** Space the dock takes from the bottom edge, so the pen bar sits above it. */
const DOCK_CLEARANCE = 54;

const VISITOR: WeaveUser = {
  id: "visitor",
  name: "You",
} as WeaveUser;

/** The scene a feature room starts from, and starts over from: an empty canvas on its grid. */
const initialScene = (seed: FeatureSeed[] = []) => {
  const layer = (id: string, children: unknown[] = []) => ({
    key: id,
    type: "layer",
    props: { id, nodeType: "layer", children },
  });
  const node = ({ id, type, props }: FeatureSeed) => ({
    key: id,
    type,
    props: { id, nodeType: type, children: [], ...props },
  });
  return uint8ToBase64(
    weavejsToYDoc({
      weave: {
        key: "stage",
        type: "stage",
        props: {
          id: "stage",
          children: [
            layer("gridLayer"),
            layer("mainLayer", seed.map(node)),
            layer("selectionLayer"),
            layer("usersPointersLayer"),
            layer("utilityLayer"),
          ],
        },
      },
    }),
  );
};

const noFonts = async (): Promise<WeaveFont[]> => [];

/** One button of the dock, and the key that does the same. */
const ToolButton = React.forwardRef<
  HTMLButtonElement,
  Readonly<{
    tool: FeatureTool;
    active: boolean;
    enabled: boolean;
    onTrigger?: () => void;
  }> &
    React.ButtonHTMLAttributes<HTMLButtonElement>
>(function ToolButton({ tool, active, enabled, onTrigger, ...rest }, ref) {
  const Icon = ICONS[tool.icon];
  const isTouchDevice = useIsTouchDevice();

  useHotkey(
    { key: (tool.key ?? "").toUpperCase(), mod: false, shift: false },
    () => onTrigger?.(),
    { enabled: enabled && !!tool.key },
  );

  const button = (
    <button
      {...rest}
      ref={ref}
      type="button"
      aria-label={tool.label}
      aria-pressed={active}
      aria-keyshortcuts={tool.key?.toUpperCase()}
      disabled={!enabled}
      onClick={onTrigger ?? rest.onClick}
      className={cn(
        "relative flex size-[42px] cursor-pointer items-center justify-center transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-[20px] [&_svg]:stroke-[1.25]",
        active
          ? "bg-[#2d2d2d] text-white"
          : "text-[#595959] hover:bg-[#f2f2f2]",
      )}
    >
      <Icon />
      {tool.key && (
        <em className="absolute bottom-[2px] right-1 font-mono text-[9px] not-italic opacity-60">
          {tool.key}
        </em>
      )}
    </button>
  );

  if (isTouchDevice || !enabled) return button;

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip disableHoverableContent>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="top" sideOffset={12} className="rounded-none">
          <div className="flex items-center justify-start gap-3 text-xs">
            <p>{tool.label}</p>
            {tool.key && <Hotkey keys={tool.key.toUpperCase()} />}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

/**
 * The zoom of the rooms, with the same menu: the plugin is used straight, not through a
 * tool, so a visitor in the middle of drawing can still come closer or step back.
 */
const ViewControls = ({ enabled }: Readonly<{ enabled: boolean }>) => {
  const instance = useWeave((state) => state.instance);
  const hasSelection = useWeave((state) => state.selection.nodes.length > 0);
  // the zoom of this instance is read from its own events: the percentage is always its own
  const [zoom, setZoom] = React.useState(1);
  React.useEffect(() => {
    if (!instance) return;
    const onZoom = ({ scale }: { scale: number }) => setZoom(scale);
    setZoom(instance.getStage()?.scaleX() ?? 1);
    instance.addEventListener("onZoomChange", onZoom);
    return () => instance.removeEventListener("onZoomChange", onZoom);
  }, [instance]);

  const plugin = () => instance?.getPlugin<WeaveStageZoomPlugin>("stageZoom");
  const percent = Math.round(zoom * 100);
  const setPercent = (value: number) =>
    plugin()?.setZoom(Math.min(5000, Math.max(1, value)) / 100);

  return (
    <ToolbarMenu
      label="Zoom"
      disabled={!enabled}
      text={
        <span className="flex min-w-[56px] items-center justify-end gap-1 pl-2 pr-1 font-mono text-xs tabular-nums">
          {percent}%
          <ChevronDown aria-hidden="true" size={12} strokeWidth={1} />
        </span>
      }
      side="bottom"
      align="end"
      contentClassName={`${MENU_SURFACE} min-w-[220px]`}
    >
      <div onKeyDown={(event) => event.stopPropagation()}>
        <InputNumber
          tone="dark"
          label="Zoom"
          suffix="%"
          min={1}
          max={5000}
          value={percent}
          onChange={setPercent}
        />
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={MENU_ITEM}
        onSelect={() => plugin()?.zoomIn()}
      >
        Zoom in
      </DropdownMenuItem>
      <DropdownMenuItem
        className={MENU_ITEM}
        onSelect={() => plugin()?.zoomOut()}
      >
        Zoom out
      </DropdownMenuItem>
      {[50, 100, 200].map((preset) => (
        <DropdownMenuItem
          key={preset}
          className={`${MENU_ITEM} justify-between`}
          onSelect={() => setPercent(preset)}
        >
          Zoom to {preset}%
          {percent === preset && (
            <Check aria-hidden="true" size={14} strokeWidth={1.5} />
          )}
        </DropdownMenuItem>
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={MENU_ITEM}
        onSelect={() => plugin()?.fitToScreen({ overrideZoom: true })}
      >
        Fit to screen
      </DropdownMenuItem>
      <DropdownMenuItem
        className={MENU_ITEM}
        disabled={!hasSelection}
        onSelect={() => plugin()?.fitToSelection({ overrideZoom: true })}
      >
        Fit to selection
      </DropdownMenuItem>
    </ToolbarMenu>
  );
};

/** What is inside the provider: the container of the canvas, the dock, and the events of the steps. */
const FeatureStage = ({
  definition,
  onStepDone,
  onReady,
  zoomSlot,
  listening,
  peer,
}: Readonly<{
  definition: FeatureRoomDefinition;
  onStepDone: (stepId: string) => void;
  onReady: () => void;
  zoomSlot: HTMLElement | null;
  listening: boolean;
  /** The other person, when the room has one: the canvas is then half of the space. */
  peer: FeatureContext["peer"] | null;
}>) => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const actualAction = useWeave((state) => state.actions.actual);
  const canUndo = useWeave((state) => state.undoRedo.canUndo);
  const canRedo = useWeave((state) => state.undoRedo.canRedo);
  const [selected, setSelected] = React.useState<FeatureContext["selected"]>(
    [],
  );
  const [armed, setArmed] = React.useState<string>();
  const armedRef = React.useRef<string>();
  armedRef.current = armed;
  const running = status === WEAVE_INSTANCE_STATUS.RUNNING;

  React.useEffect(() => {
    if (instance && running) {
      instance.triggerAction("selectionTool");
      // two canvases share the space: each one shows all of the scene
      if (peer) {
        window.setTimeout(
          () =>
            instance
              .getPlugin<WeaveStageZoomPlugin>("stageZoom")
              ?.fitToScreen({ overrideZoom: true }),
          150,
        );
      }
      // a lone canvas opens with its seed in the middle of the view, not at its coordinates
      else if (definition.seed?.length) {
        const stage = instance.getStage();
        const layer = stage.findOne("#mainLayer");
        const rect = layer?.getClientRect({ relativeTo: stage });
        if (rect && rect.width > 0 && rect.height > 0) {
          const scale = stage.scaleX();
          stage.position({
            x: stage.width() / 2 - (rect.x + rect.width / 2) * scale,
            y: stage.height() / 2 - (rect.y + rect.height / 2) * scale,
          });
          stage.batchDraw();
        }
      }
      onReady();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance, running, onReady, peer]);

  // the wiring that a room needs between its events and its own state
  React.useEffect(() => {
    if (!instance || !running || !definition.onInstance) return;
    return definition.onInstance(instance) ?? undefined;
  }, [instance, running, definition]);

  // the props a tool will create with, which the text bar edits before creation
  const setCreateProps = useCollaborationRoom(
    (state) => state.setNodePropertiesCreateProps,
  );
  React.useEffect(() => {
    if (!instance) return;
    const onProps = ({ props }: { props: Record<string, unknown> }) =>
      setCreateProps(props as Parameters<typeof setCreateProps>[0]);
    instance.addEventListener("onPropsChange", onProps);
    return () => instance.removeEventListener("onPropsChange", onProps);
  }, [instance, setCreateProps]);

  // what is selected, for the buttons that work on it
  React.useEffect(() => {
    if (!instance) return;
    const onNodes = (nodes: FeatureContext["selected"]) =>
      setSelected(Array.isArray(nodes) ? nodes : []);
    instance.addEventListener("onNodesChange", onNodes);
    return () => instance.removeEventListener("onNodesChange", onNodes);
  }, [instance]);

  // the menu of a node, when the instance asks for one
  const [menu, setMenu] = React.useState<{
    x: number;
    y: number;
    selection: FeatureContext["selected"];
  } | null>(null);
  React.useEffect(() => {
    if (!instance || !definition.contextMenu) return;
    const onMenu = (event: {
      visible: boolean;
      contextMenuPoint: { x: number; y: number };
      selection: FeatureContext["selected"];
    }) =>
      setMenu(
        event.visible
          ? {
              x: event.contextMenuPoint.x,
              y: event.contextMenuPoint.y,
              selection: event.selection,
            }
          : null,
      );
    instance.addEventListener("onNodeContextMenu", onMenu);
    return () => instance.removeEventListener("onNodeContextMenu", onMenu);
  }, [instance, definition.contextMenu]);

  React.useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // a file dropped on the canvas, in the rooms that take them
  React.useEffect(() => {
    const onDrop = definition.onDrop;
    if (!instance || !onDrop) return;
    const handler = (event: DragEvent) => {
      void onDrop({ instance, selected, peer: peer ?? undefined }, event);
    };
    instance.addEventListener("onStageDrop", handler);
    return () => instance.removeEventListener("onStageDrop", handler);
  }, [instance, definition.onDrop, selected, peer]);

  // each step is done by the event that says so
  React.useEffect(() => {
    if (!instance || !listening) return;
    const listeners = definition.steps.flatMap((step) => {
      if (!step.event || step.from === "peer") return [];
      const listener = (payload: unknown) => {
        if (step.tool && step.tool !== armedRef.current) return;
        if (!step.matches || step.matches(payload)) onStepDone(step.id);
      };
      instance.addEventListener(step.event, listener);
      return [[step.event, listener] as const];
    });
    return () => {
      for (const [event, listener] of listeners) {
        instance.removeEventListener(event, listener);
      }
    };
  }, [instance, listening, definition, onStepDone]);

  // the step of choosing a pen is done by the pen bar
  React.useEffect(() => {
    const penSteps = definition.steps.filter((step) => step.pen);
    if (!listening || penSteps.length === 0) return;
    return usePens.subscribe((state, previous) => {
      if (state.pen && state.pen !== previous.pen) {
        for (const step of penSteps) onStepDone(step.id);
      }
    });
  }, [listening, definition, onStepDone]);

  const runCommand = (command: string, value?: unknown, file?: File) => {
    if (!instance) return;
    void definition.commands?.[command]?.({
      instance,
      selected,
      peer: peer ?? undefined,
      file,
      value,
    });
    for (const step of definition.steps) {
      if ([step.command ?? []].flat().includes(command)) {
        onStepDone(step.id);
      }
    }
  };

  return (
    <>
      <div
        id="feature-weave"
        tabIndex={0}
        style={{ background: "#d6d6d6" }}
        className={cn(
          "absolute inset-y-0 left-0 overflow-hidden",
          peer ? "w-1/2" : "right-0",
        )}
      />
      {peer && <PeopleBadge instance={instance} user={VISITOR} />}
      {zoomSlot &&
        createPortal(
          <ViewControls enabled={!!instance && running} />,
          zoomSlot,
        )}
      {menu && instance && definition.contextMenu && (
        <div
          role="menu"
          aria-label="Node"
          style={{ left: menu.x, top: menu.y }}
          className="absolute z-20 min-w-[168px] bg-[#1e1e1e] p-2 font-inter text-xs font-light text-white shadow-surface"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {definition.contextMenu.map((entry) => (
            <button
              key={entry.command}
              type="button"
              role="menuitem"
              onClick={() => {
                void definition.commands?.[entry.command]?.({
                  instance,
                  selected: menu.selection,
                  peer: peer ?? undefined,
                });
                for (const step of definition.steps) {
                  if ([step.command ?? []].flat().includes("menu")) {
                    onStepDone(step.id);
                  }
                }
                setMenu(null);
              }}
              className="flex h-[28px] w-full cursor-pointer items-center px-2 text-left hover:bg-[#0d99ff]"
            >
              {entry.label}
            </button>
          ))}
        </div>
      )}
      {definition.inspector && (
        <FeatureInspector
          tools={definition.tools}
          instance={instance ?? null}
          selected={selected}
          enabled={!!instance && running}
          peer={!!peer}
          onApply={runCommand}
        />
      )}
      {definition.layers && (
        <FeatureLayers
          instance={instance ?? null}
          enabled={!!instance && running}
          onCommand={(command) => {
            for (const step of definition.steps) {
              if ([step.command ?? []].flat().includes(command)) {
                onStepDone(step.id);
              }
            }
          }}
        />
      )}
      {definition.baseDistance && running && (
        <MeasureBase className="absolute left-3 top-3 z-10 border-[0.5px] border-[#c9c9c9] bg-white p-3 shadow-surface" />
      )}
      {definition.textBar && <TextBar />}
      {definition.penBar && <PenBar enabled footerHeight={DOCK_CLEARANCE} />}
      <div
        role="toolbar"
        aria-label="Tools"
        data-weave-text-edit-keep=""
        className={cn(
          "absolute bottom-3 z-10 flex -translate-x-1/2 border-[0.5px] border-[#c9c9c9] bg-white shadow-surface",
          peer ? "left-1/4" : "left-1/2",
        )}
      >
        {definition.tools.map((tool) => {
          const enabled =
            !!instance &&
            running &&
            (tool.requires !== "selection" || selected.length > 0) &&
            (tool.requires !== "selection-many" || selected.length > 1) &&
            (tool.requires !== "undo" || canUndo) &&
            (tool.requires !== "redo" || canRedo);
          if (tool.control && tool.command) {
            if (definition.inspector) return null;
            const command = tool.command;
            return (
              <FeatureControlPanel
                key={tool.id ?? command}
                control={tool.control}
                instance={instance ?? null}
                selected={selected}
                enabled={enabled}
                onApply={(value) => runCommand(command, value)}
                trigger={
                  <ToolButton tool={tool} active={false} enabled={enabled} />
                }
              />
            );
          }
          return (
            <ToolButton
              key={tool.id ?? tool.command ?? tool.action}
              tool={tool}
              active={
                !tool.command &&
                actualAction === tool.action &&
                (!tool.props || armed === (tool.id ?? tool.action))
              }
              enabled={enabled}
              onTrigger={() => {
                if (!instance) return;
                if (tool.command) {
                  const command = tool.command;
                  if (tool.pick) {
                    // the file is chosen from the computer of the visitor, and goes no further than the page
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = tool.pick.accept;
                    input.onchange = () => {
                      const file = input.files?.[0];
                      if (file) runCommand(command, undefined, file);
                    };
                    input.click();
                    return;
                  }
                  runCommand(command);
                  return;
                }
                // the tool of the selection is where every other one returns: it is not toggled off
                const id = tool.id ?? tool.action;
                if (
                  actualAction === tool.action &&
                  tool.action !== "selectionTool" &&
                  (!tool.props || armed === id)
                ) {
                  instance.cancelAction(tool.action);
                  instance.triggerAction("selectionTool");
                  return;
                }
                instance.triggerAction(tool.action, tool.params);
                setArmed(id);
                armedRef.current = id;
                if (tool.props) {
                  instance.updatePropsAction(tool.action, tool.props);
                }
              }}
            />
          );
        })}
      </div>
    </>
  );
};

/** The Weave.js instance of a feature: its own store, its own nodes, tools and plugins. Nothing is kept. */
export const FeatureCanvas = ({
  definition,
  onStepDone,
  onReady,
  zoomSlot,
  listening,
}: Readonly<{
  definition: FeatureRoomDefinition;
  onStepDone: (stepId: string) => void;
  onReady: () => void;
  /** Where the zoom controls are drawn: the sidebar of the room, outside the instance. */
  zoomSlot: HTMLElement | null;
  /** The steps count only once the loader is gone: what the instance says while it starts is not a step. */
  listening: boolean;
}>) => {
  const renderer = useGetRendererKonvaBase();

  // a room about people has a second canvas, and the two share one document and who is where
  const group = React.useMemo(() => new PeerGroup(), []);
  const [youReady, setYouReady] = React.useState(false);
  const [peerHere, setPeerHere] = React.useState(true);
  const handleReady = React.useCallback(() => {
    setYouReady(true);
    onReady();
  }, [onReady]);
  const peerContext = React.useMemo<FeatureContext["peer"] | null>(
    () =>
      definition.peer
        ? {
            present: peerHere,
            join: () => setPeerHere(true),
            leave: () => setPeerHere(false),
          }
        : null,
    [definition.peer, peerHere],
  );

  const store = React.useMemo(
    () =>
      definition.peer
        ? new WeaveStoreLocalPeer(group, initialScene(definition.seed), {
            getUser: () => VISITOR,
            undoManagerOptions: { captureTimeout: 500 },
          })
        : new WeaveStoreStandalone(
            { roomData: initialScene(definition.seed) },
            {
              getUser: () => VISITOR,
              undoManagerOptions: { captureTimeout: 500 },
            },
          ),
    [],
  );

  // the steps that are about what the other canvas receives
  const [, setPeerInstance] = React.useState<Weave | null>(null);
  const watchPeer = React.useCallback(
    (weave: Weave) => {
      if (!listening) return () => {};
      const listeners = definition.steps.flatMap((step) => {
        if (!step.event || step.from !== "peer") return [];
        const listener = (payload: unknown) => {
          if (!step.matches || step.matches(payload)) onStepDone(step.id);
        };
        weave.addEventListener(step.event, listener);
        return [[step.event, listener] as const];
      });
      return () => {
        for (const [event, listener] of listeners) {
          weave.removeEventListener(event, listener);
        }
      };
    },
    [listening, definition, onStepDone],
  );
  const parts = React.useMemo(
    () => definition.create({ user: VISITOR }),
    [definition],
  );

  if (!renderer) return null;

  return (
    <WeaveProvider
      getContainer={() =>
        document.getElementById("feature-weave") as HTMLDivElement
      }
      store={store}
      renderer={renderer}
      fonts={definition.fonts ? FONTS : noFonts}
      nodes={parts.nodes}
      plugins={parts.plugins}
      actions={parts.actions}
    >
      <FeatureStage
        definition={definition}
        onStepDone={onStepDone}
        onReady={handleReady}
        zoomSlot={zoomSlot}
        listening={listening}
        peer={peerContext}
      />
      {definition.peer && youReady && peerHere && (
        <PeerPane
          definition={definition}
          group={group}
          onInstance={setPeerInstance}
          onStepEvent={watchPeer}
        />
      )}
      {definition.peer && !peerHere && (
        <div className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-center border-l border-[#9a9a9a] bg-[#e5e5e5] font-inter text-sm font-light text-[#757575]">
          {definition.peer.user.name} is not here
        </div>
      )}
    </WeaveProvider>
  );
};
