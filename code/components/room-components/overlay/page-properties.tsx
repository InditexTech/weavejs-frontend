// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Lightbulb } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { BACKGROUND_COLOR, type BackgroundColor } from "@/store/store";
import { useToolHintPrefs } from "@/store/tool-hint";
import { HeaderAction } from "../header-action";
import { RoomExportSection } from "@/components/room/room.export-section";
import { useRoomView } from "../hooks/use-room-view";

const BACKGROUNDS: { color: BackgroundColor; name: string }[] = [
  { color: BACKGROUND_COLOR.WHITE, name: "White" },
  { color: BACKGROUND_COLOR.GRAY, name: "Gray" },
];

const Swatch = ({ color }: Readonly<{ color: string }>) => (
  <span
    aria-hidden="true"
    className="size-[16px] shrink-0 border border-[#c9c9c9]"
    style={{ background: color }}
  />
);

/**
 * What is of the page and not of a shape, shown while nothing is selected: the
 * page, with its background, as Figma has it, and the export.
 */
export const PageProperties = () => {
  const view = useRoomView();
  const hintsMuted = useToolHintPrefs((state) => state.muted);
  const setHintsMuted = useToolHintPrefs((state) => state.setMuted);
  const current = BACKGROUNDS.find(
    ({ color }) => color === view.backgroundColor,
  );

  return (
    <div className="w-full h-full flex flex-col">
      <ScrollArea className="w-full flex-1 min-h-0">
        <section
          aria-label="Page"
          className="px-[16px] py-[12px] border-b border-[#e5e5e5]"
        >
          <div className="mb-[8px] -mt-[4px] -mr-[8px] flex items-center justify-between">
            <h3 className="font-inter text-xs font-medium">Page</h3>
            <HeaderAction
              icon={<Lightbulb />}
              ariaLabel={hintsMuted ? "Show tool hints" : "Hide tool hints"}
              label={hintsMuted ? "Show tool hints" : "Hide tool hints"}
              pressed={!hintsMuted}
              onClick={() => setHintsMuted(!hintsMuted)}
            />
          </div>
          <div
            className="w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white"
            title="Background"
          >
            <span className="pl-2 shrink-0 text-[11px] leading-none font-inter text-[#8c8c8c] select-none">
              Background
            </span>
            <Select
              value={view.backgroundColor}
              onValueChange={(color) =>
                view.changeBackgroundColor(color as BackgroundColor)
              }
            >
              <SelectTrigger
                aria-label="Background"
                className="h-full flex-1 min-w-0 px-2 py-0 rounded-none !h-full !border-0 !ring-0 !shadow-none bg-transparent font-inter !text-[12px] font-normal text-[#1a1a1a] gap-2 justify-end text-right focus-visible:!ring-0"
              >
                <span className="flex min-w-0 flex-1 items-center justify-end gap-2 text-[#1a1a1a]">
                  <Swatch color={view.backgroundColor} />
                  <span className="truncate">{current?.name}</span>
                </span>
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectGroup>
                  {BACKGROUNDS.map(({ color, name }) => (
                    <SelectItem
                      key={color}
                      value={color}
                      className="font-inter text-xs rounded-none"
                    >
                      <span className="flex items-center gap-2">
                        <Swatch color={color} />
                        {name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </section>
        <RoomExportSection />
      </ScrollArea>
    </div>
  );
};
