// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { changeGuides } from "../hooks/guides-preference";
import React from "react";
import {
  Guide,
  WeaveNodesSnappingPlugin,
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
} from "@inditextech/weave-sdk";
import { useWeave } from "@inditextech/weave-react";
import { Eye, EyeOff, Frame, Minus, Trash } from "lucide-react";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { TreeView, type TreeDataItem } from "@/components/ui/tree-view";
import { TreeAction } from "../tree-action";

export type GuidesGroup = {
  containerId: string;
  title: string;
  isVisible: boolean;
  isFrame: boolean;
  guides: Guide[];
};

// painted on the row itself: what the tree draws behind it is hidden by the sidebar
const ROW =
  "transition-colors duration-100 motion-reduce:transition-none [&_[data-slot=tree-actions]]:bg-transparent";
const IDLE_ROW = "hover:bg-[#f2f2f2]";
const SELECTED_ROW =
  "bg-[#dff0ff] [&>svg]:stroke-2 [&>svg]:text-[#006bbd] [&_input]:border-[#0d99ff]";

const HorizontalIcon = ({ className }: { className?: string }) => (
  <Minus className={className} />
);
const VerticalIcon = ({ className }: { className?: string }) => (
  <Minus className={cn(className, "rotate-90")} />
);

/** The position of a guide, always a text box: Enter or leaving it sets it, Escape puts it back. */
const GuideValue = ({
  guide,
  onSet,
}: Readonly<{ guide: Guide; onSet: (value: number) => void }>) => {
  const current = `${guide.value ?? ""}`;
  const [value, setValue] = React.useState(current);

  React.useEffect(() => {
    setValue(current);
  }, [current]);

  const apply = () => {
    if (value === "" || value === "-") {
      setValue(current);
      return;
    }
    if (value !== current) onSet(Number(value));
  };

  return (
    <input
      aria-label={`Position of the ${guide.orientation === "H" ? "horizontal" : "vertical"} guide`}
      inputMode="numeric"
      value={value}
      onClick={(e) => e.stopPropagation()}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        if (/^-?\d*$/.test(e.target.value)) setValue(e.target.value);
      }}
      onBlur={apply}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          setValue(current);
          e.currentTarget.blur();
        }
      }}
      className="mr-[26px] h-[22px] w-[64px] border-[0.5px] border-[#c9c9c9] bg-white px-[6px] text-right font-mono text-[11px] outline-none transition-colors duration-100 hover:border-[#8c8c8c] focus-visible:border-black motion-reduce:transition-none"
    />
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

  const data = React.useMemo<TreeDataItem[]>(() => {
    const leaf = (guide: Guide): TreeDataItem => ({
      id: guide.guideId,
      name: guide.orientation === "H" ? "Horizontal" : "Vertical",
      icon: guide.orientation === "H" ? HorizontalIcon : VerticalIcon,
      className: cn(
        ROW,
        guide.guideId === selectedGuide?.guideId ? SELECTED_ROW : IDLE_ROW,
      ),
      status: [
        <GuideValue
          key="value"
          guide={guide}
          onSet={(value) => {
            manager?.editCustomGuide({ ...guide, value });
            manager?.renderCustomGuides(guide.containerId);
          }}
        />,
      ],
      actions: [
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
    });

    // the guides of the room are at the first level, and each frame is a group of its own
    const room = groups.filter((group) => !group.isFrame);
    const frames = groups.filter((group) => group.isFrame);

    return [
      ...room.flatMap((group) => group.guides.map(leaf)),
      ...frames.map((group): TreeDataItem => ({
        id: group.containerId,
        name: group.title,
        icon: Frame,
        status: [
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
              if (!manager) return;
              changeGuides(manager, () =>
                manager.toggleCustomGuides(group.containerId),
              );
            }}
          >
            {group.isVisible ? <EyeOff /> : <Eye />}
          </TreeAction>,
        ],
        children: group.guides.map(leaf),
      })),
    ];
  }, [groups, manager, selectedGuide]);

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
        // nothing left selected: the row of the selected guide was clicked again
        manager?.selectGuide(guide ?? null);
      }}
    />
  );
};
