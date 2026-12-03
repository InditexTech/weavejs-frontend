// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export const STICKY_NOTE_COLORS = [
  { name: "Lemon", value: "#FEF08A" },
  { name: "Peach", value: "#FED7AA" },
  { name: "Coral", value: "#FECACA" },
  { name: "Rose", value: "#FBCFE8" },
  { name: "Lilac", value: "#DDD6FE" },
  { name: "Sky", value: "#BFDBFE" },
  { name: "Mint", value: "#BBF7D0" },
  { name: "Stone", value: "#E5E7EB" },
] as const;

export type StickyNoteColorVariant = "grid" | "menu" | "notes";

type StickyNoteColorSelectProps = {
  value: string;
  onChange: (value: string) => void;
  variant?: StickyNoteColorVariant;
};

const isSame = (a: string | undefined, b: string) =>
  (a ?? "").slice(0, 7).toLowerCase() === b.toLowerCase();

const colorName = (value: string) =>
  STICKY_NOTE_COLORS.find((c) => isSame(value, c.value))?.name ?? "Custom";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0d99ff]";

/* A: flat swatch grid, two rows of four, selected gets a ring + check */
function GridVariant({
  value,
  onChange,
}: Readonly<StickyNoteColorSelectProps>) {
  return (
    <div
      role="radiogroup"
      aria-label="Note color"
      className="grid grid-cols-8 gap-1 w-full"
    >
      {STICKY_NOTE_COLORS.map((c) => {
        const selected = isSame(value, c.value);
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.value)}
            className={`relative aspect-square w-full min-w-0 cursor-pointer border border-black/15 flex items-center justify-center transition-shadow hover:shadow-[0_0_0_1px_#bdbdbd] ${FOCUS} ${
              selected ? "shadow-[0_0_0_2px_#fff,0_0_0_3.5px_#0d99ff]" : ""
            }`}
            style={{ background: c.value }}
          >
            {selected && (
              <Check size={12} strokeWidth={2.5} className="text-[#1a1a1a]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* B: field that matches the other inputs; popover lists named colors */
function MenuVariant({
  value,
  onChange,
}: Readonly<StickyNoteColorSelectProps>) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Note color: ${colorName(value)}`}
          className={`w-full h-7 flex items-center gap-2 px-2 bg-[#f5f5f5] border border-transparent hover:border-[#e0e0e0] cursor-pointer text-left ${FOCUS}`}
        >
          <span className="shrink-0 text-[11px] leading-none font-inter text-[#8c8c8c]">
            Color
          </span>
          <span className="flex-1 min-w-0 flex items-center justify-end gap-2">
            <span
              className="shrink-0 w-4 h-4 border border-black/15"
              style={{ background: value }}
            />
            <span className="truncate text-[12px] font-inter text-[#1a1a1a] text-right">
              {colorName(value)}
            </span>
          </span>
          <ChevronDown size={12} className="shrink-0 text-[#757575]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-[var(--radix-popover-trigger-width)] min-w-[160px] rounded-none border-0 bg-[#1e1e1e] p-1 font-inter text-white shadow-[0_5px_17px_rgba(0,0,0,0.3),0_2px_7px_rgba(0,0,0,0.15)]"
      >
        <ul role="listbox" aria-label="Note color">
          {STICKY_NOTE_COLORS.map((c) => {
            const selected = isSame(value, c.value);
            return (
              <li key={c.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(c.value);
                    setOpen(false);
                  }}
                  className={`w-full h-7 flex items-center gap-2 px-2 text-[12px] cursor-pointer hover:bg-[#0d99ff] ${FOCUS}`}
                >
                  <span
                    className="shrink-0 w-4 h-4 border border-white/20"
                    style={{ background: c.value }}
                  />
                  <span className="flex-1 text-left">{c.name}</span>
                  {selected && <Check size={12} strokeWidth={2} />}
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/* C: mini sticky notes with a folded corner, so the choice previews the object */
function NotesVariant({
  value,
  onChange,
}: Readonly<StickyNoteColorSelectProps>) {
  return (
    <div
      role="radiogroup"
      aria-label="Note color"
      className="grid grid-cols-4 gap-x-2 gap-y-2 w-full"
    >
      {STICKY_NOTE_COLORS.map((c) => {
        const selected = isSame(value, c.value);
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(c.value)}
            className={`group flex flex-col items-center gap-1 cursor-pointer bg-transparent p-0 ${FOCUS}`}
          >
            <span
              className={`relative block w-full aspect-[5/4] border transition-transform group-hover:-translate-y-px ${
                selected
                  ? "border-[#0d99ff] shadow-[0_0_0_1px_#0d99ff]"
                  : "border-black/15"
              }`}
              style={{
                background: `linear-gradient(135deg, ${c.value} 0 78%, rgba(0,0,0,0.12) 78% 100%)`,
                clipPath: "polygon(0 0, 100% 0, 100% 72%, 72% 100%, 0 100%)",
              }}
            />
            <span
              className={`text-[10px] leading-none font-inter ${
                selected ? "text-[#0d99ff]" : "text-[#757575]"
              }`}
            >
              {c.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function StickyNoteColorSelect({
  variant = "grid",
  ...props
}: Readonly<StickyNoteColorSelectProps>) {
  if (variant === "menu") return <MenuVariant {...props} />;
  if (variant === "notes") return <NotesVariant {...props} />;
  return <GridVariant {...props} />;
}
