// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Hotkey } from "@/components/ui/hotkey";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type RailTab = {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** What is shown next to the name in the tooltip. */
  shortcut?: string;
};

// the same space on each side of a line, the logo's included
const Separator = ({ first = false }: Readonly<{ first?: boolean }>) => (
  <div
    role="separator"
    className={cn("mb-[12px] h-[1px] w-[28px] shrink-0 bg-[#e5e5e5]", {
      ["mt-[12px]"]: !first,
    })}
  />
);

type RailNavProps = {
  /** The menu at the top, over the first line. */
  menu: React.ReactNode;
  /** The tabs that go together, with a thin line between one group and the next. */
  groups: RailTab[][];
  current: string;
  /** Whether a tab can be chosen; when not, the current one stays where it was, dimmed. */
  enabled?: boolean;
  onChoose: (id: string) => void;
  /** What is going on, at the foot. */
  status?: React.ReactNode;
};

/**
 * The strip of tabs at the far left, the same in the room and in the images of
 * the standalone use case: the menu on top, a button of the same size for each
 * tab, and what is going on at the foot. The tabs are icons: their names are in
 * the tooltips.
 */
export const RailNav = ({
  menu,
  groups,
  current,
  enabled = true,
  onChoose,
  status,
}: Readonly<RailNavProps>) => (
  <TooltipProvider delayDuration={300} skipDelayDuration={150}>
    <nav
      aria-label="Navigation"
      className="w-full h-full flex flex-col items-center px-[8px]"
    >
      <div className="shrink-0 h-[44px] flex items-center justify-center">
        {menu}
      </div>
      <div className="w-full min-h-0 flex flex-col items-center overflow-x-hidden overflow-y-auto">
        {groups.map((group, groupIndex) => (
          <React.Fragment key={group[0].id}>
            <Separator first={groupIndex === 0} />
            <div className="w-full flex flex-col items-center gap-[4px]">
              {group.map(({ id, label, icon, shortcut }) => {
                const active = current === id;
                return (
                  <Tooltip key={id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={label}
                        aria-pressed={active}
                        disabled={!enabled}
                        onClick={() => {
                          if (enabled && !active) onChoose(id);
                        }}
                        className={cn(
                          "relative size-[40px] shrink-0 rounded-none flex items-center justify-center cursor-pointer outline-none disabled:cursor-not-allowed",
                          "transition-[background-color,color,transform] duration-100 motion-reduce:transition-none active:scale-[0.96]",
                          "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1 [&_svg]:size-[20px] [&_svg]:stroke-[1.25]",
                          {
                            ["bg-[#2d2d2d] text-white hover:bg-black"]:
                              active && enabled,
                            ["bg-[#e5e5e5] text-[#8f8f8f]"]: active && !enabled,
                            ["text-[#595959] hover:bg-[#f2f2f2] hover:text-black"]:
                              !active && enabled,
                            ["text-[#b3b3b3]"]: !active && !enabled,
                          },
                        )}
                      >
                        {icon}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={10}>
                      {label}
                      {shortcut && (
                        <Hotkey keys={shortcut} className="ml-2 opacity-70" />
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </React.Fragment>
        ))}
      </div>
      <div className="flex-1" />
      {status && <div className="shrink-0 flex justify-center">{status}</div>}
    </nav>
  </TooltipProvider>
);
