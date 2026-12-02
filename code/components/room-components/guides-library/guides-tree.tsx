// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  Guide,
  WeaveNodesSnappingPlugin,
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
} from "@inditextech/weave-sdk";
import { useWeave } from "@inditextech/weave-react";
import { Eye, EyeOff, Frame, Layers, Minus, Pencil, Trash } from "lucide-react";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { TreeView, type TreeDataItem } from "@/components/ui/tree-view";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { TreeAction } from "../tree-action";

export type GuidesGroup = {
  containerId: string;
  title: string;
  isVisible: boolean;
  isFrame: boolean;
  guides: Guide[];
};

const HorizontalIcon = ({ className }: { className?: string }) => (
  <Minus className={className} />
);
const VerticalIcon = ({ className }: { className?: string }) => (
  <Minus className={cn(className, "rotate-90")} />
);

/** The position of a guide, in a small popover that opens from its row: Enter sets it. */
const PositionAction = ({
  guide,
  onSet,
}: Readonly<{ guide: Guide; onSet: (value: number) => void }>) => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(`${guide.value ?? ""}`);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setValue(`${guide.value ?? ""}`);
      }}
    >
      <PopoverTrigger asChild>
        <TreeAction
          label="Edit the position"
          onClick={(e) => e.stopPropagation()}
        >
          <Pencil />
        </TreeAction>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={4}
        onClick={(e) => e.stopPropagation()}
        className="w-[160px] rounded-none border-[0.5px] border-[#c9c9c9] p-[8px] shadow-none drop-shadow"
      >
        <label className="flex flex-col gap-[4px] font-inter text-[11px] font-normal text-[#595959]">
          Position
          <input
            autoFocus
            inputMode="numeric"
            value={value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              if (/^-?\d*$/.test(e.target.value)) setValue(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value !== "" && value !== "-") {
                onSet(Number(value));
                setOpen(false);
              }
            }}
            className="h-[28px] w-full border-[0.5px] border-[#c9c9c9] px-2 text-right font-mono text-xs outline-none focus-visible:border-black"
          />
        </label>
      </PopoverContent>
    </Popover>
  );
};

/**
 * The guides as the layers are: the room first and then each frame that has them, with
 * the guides of each as its leaves. A guide can be moved to a position or deleted from
 * its row, and a group can be shown or hidden.
 */
export const GuidesTree = ({ groups }: Readonly<{ groups: GuidesGroup[] }>) => {
  const instance = useWeave((state) => state.instance);
  const selectedGuide = useCollaborationRoom((state) => state.guides.selected);

  const manager = React.useMemo(() => {
    if (!instance) return null;
    return (
      instance
        .getPlugin<WeaveNodesSnappingPlugin>(WEAVE_NODES_SNAPPING_PLUGIN_KEY)
        ?.getGuidesManager() ?? null
    );
  }, [instance]);

  const data = React.useMemo<TreeDataItem[]>(
    () =>
      groups.map((group) => ({
        id: group.containerId,
        name: group.title,
        icon: group.isFrame ? Frame : Layers,
        status: [
          <span
            key="count"
            className="px-1 font-inter text-[11px] font-normal text-[#757575] tabular-nums"
          >
            {group.guides.length}
          </span>,
          group.isVisible ? null : (
            <span key="hidden" title="Hidden" className="px-1 text-[#595959]">
              <EyeOff size={16} strokeWidth={1.25} />
            </span>
          ),
        ],
        actions: [
          <TreeAction
            key="visibility"
            label={group.isVisible ? "Hide the guides" : "Show the guides"}
            onClick={(e) => {
              e.stopPropagation();
              manager?.toggleCustomGuides(group.containerId);
            }}
          >
            {group.isVisible ? <EyeOff /> : <Eye />}
          </TreeAction>,
        ],
        children: group.guides.map((guide) => ({
          id: guide.guideId,
          name: `${guide.orientation === "H" ? "Horizontal" : "Vertical"} · ${guide.value}`,
          icon: guide.orientation === "H" ? HorizontalIcon : VerticalIcon,
          actions: [
            <PositionAction
              key="position"
              guide={guide}
              onSet={(value) => {
                manager?.editCustomGuide({ ...guide, value });
                manager?.renderCustomGuides(guide.containerId);
              }}
            />,
            <TreeAction
              key="delete"
              label="Delete the guide"
              danger
              onClick={(e) => {
                e.stopPropagation();
                manager?.deleteGuide(guide);
              }}
            >
              <Trash />
            </TreeAction>,
          ],
        })),
      })),
    [groups, manager],
  );

  const selected = React.useMemo(
    () => (selectedGuide ? [selectedGuide.guideId] : []),
    [selectedGuide],
  );

  return (
    <TreeView
      data={data}
      expandAll
      initialSelectedItems={selected}
      onSelectedItemsChange={(items: string[]) => {
        const guide = groups
          .flatMap((group) => group.guides)
          .find((candidate) => candidate.guideId === items[0]);
        if (guide) manager?.selectGuide(guide);
      }}
    />
  );
};
