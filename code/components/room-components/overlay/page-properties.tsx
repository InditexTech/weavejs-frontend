// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BACKGROUND_COLOR, type BackgroundColor } from "@/store/store";
import { useRoomView } from "../hooks/use-room-view";

const BACKGROUNDS: { color: BackgroundColor; name: string }[] = [
  { color: BACKGROUND_COLOR.WHITE, name: "White" },
  { color: BACKGROUND_COLOR.GRAY, name: "Gray" },
];

const Section = ({
  title,
  children,
}: Readonly<{ title: string; children: React.ReactNode }>) => (
  <section className="px-[16px] py-[12px] border-b-[0.5px] border-[#c9c9c9]">
    <h3 className="mb-[8px] font-inter text-xs font-medium">{title}</h3>
    <div className="flex flex-col gap-[8px]">{children}</div>
  </section>
);

const Choice = <T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: Readonly<{
  label: string;
  value: T;
  options: { value: T; name: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}>) => (
  <div
    role="radiogroup"
    aria-label={label}
    className="grid auto-cols-fr grid-flow-col border-[0.5px] border-[#c9c9c9]"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={value === option.value}
        disabled={disabled}
        onClick={() => onChange(option.value)}
        className={cn(
          "h-[28px] font-inter text-xs cursor-pointer disabled:cursor-default disabled:opacity-50",
          {
            ["bg-[#2d2d2d] text-white"]: value === option.value,
            ["hover:bg-[#f4f4f4]"]: value !== option.value,
          },
        )}
      >
        {option.name}
      </button>
    ))}
  </div>
);

/** What is of the page and not of a shape: shown while nothing is selected. */
export const PageProperties = () => {
  const view = useRoomView();
  return (
    <div className="w-full h-full flex flex-col">
      <div className="shrink-0 px-[16px] py-[12px] bg-white border-b-[0.5px] border-[#c9c9c9] font-inter font-light text-lg">
        Page
      </div>
      <ScrollArea className="w-full flex-1 min-h-0">
        <Section title="Background">
          <Choice
            label="Background"
            value={view.backgroundColor}
            options={BACKGROUNDS.map(({ color, name }) => ({
              value: color,
              name,
            }))}
            onChange={view.changeBackgroundColor}
          />
        </Section>
      </ScrollArea>
    </div>
  );
};
