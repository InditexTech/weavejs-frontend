// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";

type FrameCardProps = {
  image: HTMLImageElement;
  title: string;
  size?: string;
  selected: boolean;
  onToggle: () => void;
  /** The frame last gone to. */
  current: boolean;
  onGoTo: () => void;
};

/**
 * A frame as a room is in the list of rooms: its picture with a hairline that turns
 * black under the pointer, and its name and size underneath. Nothing hides behind hover.
 */
export const FrameCard = ({
  image,
  title,
  size,
  selected,
  onToggle,
  current,
  onGoTo,
}: Readonly<FrameCardProps>) => (
  <div
    role="button"
    tabIndex={0}
    aria-current={current || undefined}
    aria-label={`Go to frame ${title}`}
    onClick={onGoTo}
    onKeyDown={(e) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onGoTo();
      }
    }}
    className="group flex w-full cursor-pointer flex-col gap-2 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
  >
    <div
      className={`relative aspect-video overflow-hidden border-[0.5px] bg-[#fafafa] transition-colors duration-200 motion-reduce:transition-none ${selected || current ? "border-black" : "border-[#c9c9c9] group-hover:border-black"}`}
    >
      <img
        src={image.src}
        alt=""
        className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
      />
      <div className="absolute left-[8px] top-[8px]">
        <Checkbox
          aria-label={`Select frame ${title}`}
          className="cursor-pointer rounded-none bg-white"
          checked={selected}
          onClick={(e) => e.stopPropagation()}
          onCheckedChange={onToggle}
        />
      </div>
    </div>
    <div className="flex items-baseline justify-between gap-2">
      <div
        title={title}
        className="min-w-0 flex-1 truncate font-inter text-[13px] font-normal text-[#1a1a1a]"
      >
        {title}
      </div>
      {size && (
        <div className="shrink-0 whitespace-nowrap font-inter text-xs font-light text-[#757575] tabular-nums">
          {size}
        </div>
      )}
    </div>
  </div>
);
