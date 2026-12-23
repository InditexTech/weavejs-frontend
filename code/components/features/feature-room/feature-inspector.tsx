// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type { Weave } from "@inditextech/weave-sdk";
import type { WeaveElementInstance } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import type { FeatureControl, FeatureTool } from "@/lib/feature-rooms";
import { FeatureControlPanel, TIPS, readProp } from "./feature-control";

const CHECKER =
  "conic-gradient(#d9d9d9 25%, #fff 0 50%, #d9d9d9 0 75%, #fff 0) 0 0 / 8px 8px";

/** What the selection has now for a control, as the visitor reads it. */
const Value = ({
  control,
  value,
}: Readonly<{ control: FeatureControl; value: unknown }>) => {
  if (control.kind === "color") {
    const color = typeof value === "string" && value ? value : undefined;
    return (
      <>
        <span
          aria-hidden="true"
          className="size-4 border border-black/25"
          style={{ background: color ?? CHECKER }}
        />
        <span className="w-[58px] text-left font-mono text-xs uppercase tabular-nums">
          {color ?? "none"}
        </span>
      </>
    );
  }
  if (control.kind === "tip") {
    return (
      <span className="min-w-[44px] text-left text-xs">
        {TIPS.find((tip) => tip.value === value)?.label ?? "None"}
      </span>
    );
  }
  const number = typeof value === "number" ? value : control.fallback;
  if (control.kind === "slider") {
    return (
      <span className="min-w-[36px] text-right font-mono text-xs tabular-nums">
        {Math.round((number ?? 0) * 100)}%
      </span>
    );
  }
  const option = control.options.find((item) => item.value === number);
  return (
    <span className="min-w-[44px] text-left text-xs">
      {option?.label ?? number}
    </span>
  );
};

/**
 * A bar at the top of the canvas with the controls of the dock, each one showing what the
 * selection has now. It is there so the visitor reads the props they are changing.
 */
export const FeatureInspector = ({
  tools,
  instance,
  selected,
  enabled,
  peer,
  onApply,
}: Readonly<{
  tools: FeatureTool[];
  instance: Weave | null;
  selected: { instance: WeaveElementInstance }[];
  enabled: boolean;
  peer: boolean;
  onApply: (command: string, value: unknown) => void;
}>) => {
  const controls = tools.filter((tool) => tool.control && tool.command);
  const active = enabled && selected.length > 0;
  // re-read after a change: the selection holds the node as it was
  const [, refresh] = React.useReducer((count: number) => count + 1, 0);

  return (
    <div
      role="toolbar"
      aria-label="Appearance of the selection"
      data-weave-text-edit-keep=""
      className={cn(
        "absolute top-3 z-10 flex -translate-x-1/2 items-stretch border-[0.5px] border-[#c9c9c9] bg-white font-inter text-[#1a1a1a] shadow-surface",
        peer ? "left-1/4" : "left-1/2",
      )}
    >
      {controls.map((tool, index) => {
        const control = tool.control as FeatureControl;
        const command = tool.command as string;
        const Trigger = (
          <button
            type="button"
            disabled={!active}
            aria-label={tool.label}
            className={cn(
              "flex h-[40px] cursor-pointer items-center gap-2 px-3 text-left transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent motion-reduce:transition-none",
              index > 0 && "border-l-[0.5px] border-[#c9c9c9]",
            )}
          >
            <span className="text-xs text-[#595959]">{tool.label}</span>
            {active && instance ? (
              <Value
                control={control}
                value={
                  control.kind === "color" && control.read
                    ? control.read({ instance, selected })
                    : readProp(instance, selected, control.prop)
                }
              />
            ) : (
              <span className="text-xs text-[#8f8f8f]">–</span>
            )}
          </button>
        );
        return (
          <FeatureControlPanel
            key={tool.id ?? command}
            control={control}
            instance={instance}
            selected={selected}
            enabled={active}
            side="bottom"
            onApply={(value) => {
              onApply(command, value);
              refresh();
            }}
            trigger={Trigger}
          />
        );
      })}
    </div>
  );
};
