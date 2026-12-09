// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WeaveProvider, useWeave } from "@inditextech/weave-react";
import { WeaveStoreStandalone } from "@inditextech/weave-store-standalone/client";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import type { WeaveFont, WeaveUser } from "@inditextech/weave-types";
import {
  Circle,
  Hand,
  Maximize,
  Minus,
  Plus,
  Hexagon,
  MoveUpRight,
  MousePointer2,
  Square,
  Star,
} from "lucide-react";
import { useHotkey } from "@tanstack/react-hotkeys";
import type { WeaveStageZoomPlugin } from "@inditextech/weave-sdk";
import useGetRendererKonvaBase from "@/components/room-components/hooks/use-get-renderer-konva-base";
import {
  uint8ToBase64,
  weavejsToYDoc,
} from "@/components/use-cases/standalone/utils/utils";
import { cn } from "@/lib/utils";
import type { FeatureRoomDefinition, FeatureTool } from "@/lib/feature-rooms";

const ICONS = {
  MousePointer2,
  Hand,
  Square,
  Circle,
  Star,
  Hexagon,
  Minus,
  MoveUpRight,
} as const;

const VISITOR: WeaveUser = {
  id: "visitor",
  name: "You",
} as WeaveUser;

/** The scene a feature room starts from, and starts over from: an empty canvas on its grid. */
const initialScene = () => {
  const layer = (id: string) => ({
    key: id,
    type: "layer",
    props: { id, nodeType: "layer", children: [] },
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
            layer("mainLayer"),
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
const ToolButton = ({
  tool,
  active,
  enabled,
  onTrigger,
}: Readonly<{
  tool: FeatureTool;
  active: boolean;
  enabled: boolean;
  onTrigger: () => void;
}>) => {
  const Icon = ICONS[tool.icon];

  useHotkey(
    { key: (tool.key ?? "").toUpperCase(), mod: false, shift: false },
    onTrigger,
    { enabled: enabled && !!tool.key },
  );

  return (
    <button
      type="button"
      aria-label={tool.label}
      aria-pressed={active}
      title={tool.key ? `${tool.label} (${tool.key})` : tool.label}
      disabled={!enabled}
      onClick={onTrigger}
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
};

/**
 * Zoom and pan, always there whatever the tool is: the plugin is used straight, not
 * through a tool, so a visitor in the middle of drawing can still come closer or step back.
 */
const ViewControls = ({ enabled }: Readonly<{ enabled: boolean }>) => {
  const instance = useWeave((state) => state.instance);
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

  const BUTTON =
    "flex size-[32px] cursor-pointer items-center justify-center text-[#595959] transition-colors hover:bg-[#f2f2f2] hover:text-black disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-[16px] [&_svg]:stroke-[1.25]";

  return (
    <div className="absolute bottom-3 right-3 z-10 flex">
      <div
        role="group"
        aria-label="Zoom"
        className="flex border-[0.5px] border-[#c9c9c9] bg-white shadow-surface"
      >
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={!enabled}
          className={BUTTON}
          onClick={() => plugin()?.zoomOut()}
        >
          <Minus />
        </button>
        <button
          type="button"
          aria-label="Zoom to 100%"
          title="Zoom to 100%"
          disabled={!enabled}
          className="min-w-[52px] cursor-pointer px-2 font-mono text-xs tabular-nums text-[#1a1a1a] transition-colors hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
          onClick={() => plugin()?.setZoom(1)}
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={!enabled}
          className={BUTTON}
          onClick={() => plugin()?.zoomIn()}
        >
          <Plus />
        </button>
        <button
          type="button"
          aria-label="Fit to the screen"
          title="Fit to the screen"
          disabled={!enabled}
          className={BUTTON}
          onClick={() => plugin()?.fitToScreen({ overrideZoom: true })}
        >
          <Maximize />
        </button>
      </div>
    </div>
  );
};

/** What is inside the provider: the container of the canvas, the dock, and the events of the steps. */
const FeatureStage = ({
  definition,
  onStepDone,
  onReady,
}: Readonly<{
  definition: FeatureRoomDefinition;
  onStepDone: (stepId: string) => void;
  onReady: () => void;
}>) => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const actualAction = useWeave((state) => state.actions.actual);
  const running = status === WEAVE_INSTANCE_STATUS.RUNNING;

  React.useEffect(() => {
    if (instance && running) {
      instance.triggerAction("selectionTool");
      onReady();
    }
  }, [instance, running, onReady]);

  // each step is done by the event that says so
  React.useEffect(() => {
    if (!instance) return;
    const listeners = definition.steps.map((step) => {
      const listener = (payload: unknown) => {
        if (!step.matches || step.matches(payload)) onStepDone(step.id);
      };
      instance.addEventListener(step.event, listener);
      return [step.event, listener] as const;
    });
    return () => {
      for (const [event, listener] of listeners) {
        instance.removeEventListener(event, listener);
      }
    };
  }, [instance, definition, onStepDone]);

  return (
    <>
      <div
        id="feature-weave"
        tabIndex={0}
        style={{ background: "#d6d6d6" }}
        className="absolute inset-0 overflow-hidden"
      />
      <ViewControls enabled={!!instance && running} />
      <div
        role="toolbar"
        aria-label="Tools"
        className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 border-[0.5px] border-[#c9c9c9] bg-white shadow-surface"
      >
        {definition.tools.map((tool) => (
          <ToolButton
            key={tool.action}
            tool={tool}
            active={actualAction === tool.action}
            enabled={!!instance && running}
            onTrigger={() => {
              if (!instance) return;
              // the tool of the selection is where every other one returns: it is not toggled off
              if (
                actualAction === tool.action &&
                tool.action !== "selectionTool"
              ) {
                instance.cancelAction(tool.action);
                instance.triggerAction("selectionTool");
                return;
              }
              instance.triggerAction(tool.action);
            }}
          />
        ))}
      </div>
    </>
  );
};

/** The Weave.js instance of a feature: its own store, its own nodes, tools and plugins. Nothing is kept. */
export const FeatureCanvas = ({
  definition,
  onStepDone,
  onReady,
}: Readonly<{
  definition: FeatureRoomDefinition;
  onStepDone: (stepId: string) => void;
  onReady: () => void;
}>) => {
  const renderer = useGetRendererKonvaBase();

  const store = React.useMemo(
    () =>
      new WeaveStoreStandalone(
        { roomData: initialScene() },
        {
          getUser: () => VISITOR,
          undoManagerOptions: { captureTimeout: 500 },
        },
      ),
    [],
  );
  const parts = React.useMemo(() => definition.create(), [definition]);

  if (!renderer) return null;

  return (
    <WeaveProvider
      getContainer={() =>
        document.getElementById("feature-weave") as HTMLDivElement
      }
      store={store}
      renderer={renderer}
      fonts={noFonts}
      nodes={parts.nodes}
      plugins={parts.plugins}
      actions={parts.actions}
    >
      <FeatureStage
        definition={definition}
        onStepDone={onStepDone}
        onReady={onReady}
      />
    </WeaveProvider>
  );
};
