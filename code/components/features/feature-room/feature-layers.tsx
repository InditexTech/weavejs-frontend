// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Eye, EyeOff, Lock, LockOpen } from "lucide-react";
import type { Weave, WeaveNode } from "@inditextech/weave-sdk";
import type Konva from "konva";
import { cn } from "@/lib/utils";

const label = (node: Konva.Node) => {
  const id = String(node.getAttrs().id ?? "");
  const text = id.replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * A list of the nodes of the canvas, each with its own lock and eye. A locked or a hidden node cannot be
 * picked, so this is where the visitor reaches it to bring it back.
 */
export const FeatureLayers = ({
  instance,
  enabled,
  onCommand,
}: Readonly<{
  instance: Weave | null;
  enabled: boolean;
  onCommand?: (command: "lock" | "unlock" | "hide" | "show") => void;
}>) => {
  const [, refresh] = React.useReducer((count: number) => count + 1, 0);

  React.useEffect(() => {
    if (!instance) return;
    instance.addEventListener("onStateChange", refresh);
    return () => instance.removeEventListener("onStateChange", refresh);
  }, [instance]);

  let nodes: Konva.Node[] = [];
  try {
    if (instance && enabled)
      nodes = instance.getMainLayer()?.getChildren() ?? [];
  } catch {
    // the stage is not ready yet
  }
  const handlerOf = (node: Konva.Node) =>
    instance?.getNodeHandler<WeaveNode>(node.getAttrs().nodeType);

  const button =
    "flex size-[28px] cursor-pointer items-center justify-center transition-colors duration-100 hover:bg-[#0d99ff] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent motion-reduce:transition-none";

  return (
    <div
      role="group"
      aria-label="Layers"
      data-weave-text-edit-keep=""
      className="absolute left-3 top-3 z-10 w-[200px] bg-[#1e1e1e] p-2 font-inter text-xs font-light text-white shadow-surface"
    >
      <p className="px-2 pb-1 text-[#bdbdbd]">Layers</p>
      {[...nodes].reverse().map((node) => {
        const handler = handlerOf(node);
        const locked = handler?.isLocked(node) ?? false;
        const visible = handler?.isVisible(node) ?? true;
        const name = label(node);
        return (
          <div
            key={String(node.getAttrs().id)}
            className="flex h-[28px] items-center pl-2"
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                !visible && "opacity-50",
              )}
            >
              {name}
            </span>
            <button
              type="button"
              disabled={!enabled}
              aria-pressed={locked}
              aria-label={`${locked ? "Unlock" : "Lock"} ${name}`}
              className={button}
              onClick={() => {
                if (!instance) return;
                if (locked) instance.unlockNode(node);
                else instance.lockNode(node);
                onCommand?.(locked ? "unlock" : "lock");
                refresh();
              }}
            >
              {locked ? (
                <Lock className="size-4" aria-hidden="true" />
              ) : (
                <LockOpen className="size-4 opacity-60" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              disabled={!enabled}
              aria-pressed={!visible}
              aria-label={`${visible ? "Hide" : "Show"} ${name}`}
              className={button}
              onClick={() => {
                if (!instance) return;
                if (visible) instance.hideNode(node);
                else instance.showNode(node);
                onCommand?.(visible ? "hide" : "show");
                refresh();
              }}
            >
              {visible ? (
                <Eye className="size-4 opacity-60" aria-hidden="true" />
              ) : (
                <EyeOff className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
};
