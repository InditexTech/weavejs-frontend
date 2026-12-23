// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Indent,
  Italic,
  Link2,
  List,
  ListOrdered,
  Outdent,
  Strikethrough,
  Underline,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import InputSelect from "@/components/room-components/inputs/input-select";
import { InputNumber } from "@/components/room-components/inputs/input-number";
import { ColorPickerInput } from "@/components/room-components/inputs/color-picker";
import { useTextToolbarState } from "@/components/room-components/overlay/text-toolbar/use-text-toolbar-state";
import { useTextToolbarActions } from "@/components/room-components/overlay/text-toolbar/use-text-toolbar-actions";

// Interacting with the bar neither blurs the editor nor ends the edit session.
const KEEP = { "data-weave-text-edit-keep": "" } as const;

const MIXED = "__mixed__";

const FONT_FAMILIES = [
  "Arial",
  "Fuzzy Bubbles",
  "Inter",
  "Noto Sans Mono",
  "Roboto Mono",
  "Sansita",
  "Special Gothic Condensed One",
];

const SWATCHES = [
  "#1a1a1a",
  "#757575",
  "#d32f2f",
  "#ef6c00",
  "#f9a825",
  "#2e7d32",
  "#1565c0",
  "#6a1b9a",
];

const ICON = { size: 15, strokeWidth: 1.5 } as const;

// Keeps focus (and therefore the editor selection) where it is.
const keepFocus = (event: React.MouseEvent) => event.preventDefault();

const BUTTON =
  "flex size-[26px] shrink-0 cursor-pointer items-center justify-center rounded-none transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";

const buttonTone = (pressed: boolean, mixed: boolean) =>
  pressed
    ? "bg-[#1a1a1a] text-white"
    : mixed
      ? "bg-[#ebebeb] text-[#1a1a1a]"
      : "bg-transparent text-[#595959] hover:bg-[#f0f0f0] hover:text-black";

const Divider = () => (
  <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-[#e5e5e5]" />
);

const Group = ({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) => (
  <div role="group" aria-label={label} className="flex items-center">
    {children}
  </div>
);

const IconToggle = ({
  icon,
  label,
  pressed = false,
  mixed = false,
  disabled,
  onClick,
}: Readonly<{
  icon: React.ReactNode;
  label: string;
  pressed?: boolean;
  mixed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}>) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onMouseDown={keepFocus}
        onClick={onClick}
        className={cn(BUTTON, buttonTone(pressed, mixed))}
      >
        {icon}
      </button>
    </TooltipTrigger>
    <TooltipContent side="bottom" className="rounded-none">
      {label}
    </TooltipContent>
  </Tooltip>
);

const PANEL =
  "w-[232px] rounded-none border-0 bg-[#1e1e1e] p-3 font-inter font-light text-white shadow-surface";

const ColorControl = ({
  value,
  mixed,
  disabled,
  onPick,
}: Readonly<{
  value: string;
  mixed: boolean;
  disabled: boolean;
  onPick: (color: string) => void;
}>) => (
  <Popover>
    <PopoverTrigger asChild>
      <button
        type="button"
        aria-label="Text color"
        title="Text color"
        disabled={disabled}
        onMouseDown={keepFocus}
        className={cn(BUTTON, "bg-transparent hover:bg-[#f0f0f0]")}
      >
        <span
          className="block size-[18px] border border-[#c9c9c9]"
          style={{
            background: mixed
              ? "conic-gradient(#d32f2f, #f9a825, #2e7d32, #1565c0, #d32f2f)"
              : value,
          }}
        />
      </button>
    </PopoverTrigger>
    <PopoverContent
      side="bottom"
      align="start"
      className={PANEL}
      onOpenAutoFocus={(event) => event.preventDefault()}
      {...KEEP}
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {SWATCHES.map((color) => {
          const current = !mixed && value.toLowerCase() === color;
          return (
            <button
              key={color}
              type="button"
              aria-label={color}
              aria-pressed={current}
              onMouseDown={keepFocus}
              onClick={() => onPick(color)}
              style={{ background: color }}
              className={cn(
                "size-6 cursor-pointer border border-white/30 outline-offset-2 transition-transform duration-100 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff] motion-reduce:transition-none",
                current && "outline outline-2 outline-[#0d99ff]",
              )}
            />
          );
        })}
      </div>
      <ColorPickerInput value={mixed ? "#ffffff" : value} onChange={onPick} />
    </PopoverContent>
  </Popover>
);

const LinkControl = ({
  value,
  mixed,
  disabled,
  onApply,
}: Readonly<{
  value: string;
  mixed: boolean;
  disabled: boolean;
  onApply: (url: string | undefined) => void;
}>) => {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(value);

  React.useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const apply = (url: string | undefined) => {
    onApply(url);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Link"
          title="Link"
          aria-pressed={value !== ""}
          disabled={disabled}
          onMouseDown={keepFocus}
          className={cn(BUTTON, buttonTone(value !== "", mixed))}
        >
          <Link2 {...ICON} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        className={cn(PANEL, "w-[280px]")}
        {...KEEP}
      >
        <label
          htmlFor="text-bar-link"
          className="mb-2 block text-xs text-white/70"
        >
          Link address
        </label>
        <input
          id="text-bar-link"
          type="url"
          value={draft}
          placeholder="https://"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Enter") {
              const url = draft.trim();
              apply(url === "" ? undefined : url);
            }
          }}
          className="h-7 w-full rounded-none border border-transparent bg-white/10 px-2 font-inter text-xs text-white outline-none placeholder:text-white/40 focus:border-[#0d99ff]"
        />
        <div className="mt-2 flex justify-end gap-1.5">
          {value !== "" && (
            <button
              type="button"
              onClick={() => apply(undefined)}
              className="h-7 cursor-pointer bg-white/10 px-3 font-inter text-xs text-white hover:bg-white/20"
            >
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const url = draft.trim();
              apply(url === "" ? undefined : url);
            }}
            className="h-7 cursor-pointer bg-[#0d99ff] px-3 font-inter text-xs text-white hover:bg-[#0b86e0]"
          >
            Apply
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/**
 * The formatting of a text as a bar at the top-center of the canvas. It works on
 * the selected words while a text is edited, and on the whole text when it is
 * only selected. With no text to format it stays, dimmed, so it can be found.
 */
export const TextBar = ({ className }: Readonly<{ className?: string }>) => {
  const state = useTextToolbarState();
  const actions = useTextToolbarActions(state);

  const props = state?.props;
  const format = state?.rich ? state.format : null;
  const disabled = !state;
  const node = state?.nodeInstance;

  const query = (key: "bold" | "italic" | "underline" | "strike") => {
    if (format) {
      return {
        on: format[key].state === "all",
        mixed: format[key].state === "some",
      };
    }
    const fontStyle = props?.fontStyle ?? "normal";
    const deco = props?.textDecoration ?? "";
    const on =
      key === "bold"
        ? fontStyle.includes("bold")
        : key === "italic"
          ? fontStyle.includes("italic")
          : key === "underline"
            ? deco === "underline"
            : deco === "line-through";
    return { on, mixed: false };
  };

  const familyMixed = format?.family.state === "some";
  const familyRaw =
    typeof format?.family.value === "string"
      ? format.family.value
      : (props?.fontFamily ?? "Inter");
  const familyValue = familyRaw
    .split(",")[0]
    .trim()
    .replace(/^["']|["']$/g, "");
  const familyOptions = [
    ...(familyMixed ? [{ value: MIXED, label: "Mixed" }] : []),
    ...(!familyMixed && !FONT_FAMILIES.includes(familyValue)
      ? [{ value: familyValue, label: familyValue, fontFamily: familyValue }]
      : []),
    ...FONT_FAMILIES.map((name) => ({
      value: name,
      label: name,
      fontFamily: name,
    })),
  ];

  const sizeMixed = format?.size.state === "some";
  const sizeValue =
    typeof format?.size.value === "number"
      ? format.size.value
      : (props?.fontSize ?? 16);

  const colorMixed = format?.color.state === "some";
  const colorValue =
    typeof format?.color.value === "string"
      ? format.color.value
      : (props?.fill ?? "#000000");

  const alignMixed = format?.align.state === "some";
  const align =
    format?.align.state === "all" && format.align.value
      ? format.align.value
      : (props?.align ?? "left");

  const linkMixed = format?.link.state === "some";
  const linkValue =
    typeof format?.link.value === "string" ? format.link.value : "";

  const canList = !!(format && node && actions.handler);

  return (
    <div
      className={cn(
        "pointer-events-none absolute left-1/2 top-3 z-10 flex w-max max-w-[calc(100%-24px)] -translate-x-1/2 flex-col items-center gap-1.5",
        className,
      )}
    >
      <TooltipProvider delayDuration={300}>
        <div
          role="toolbar"
          aria-label="Text formatting"
          {...KEEP}
          className={cn(
            "pointer-events-auto flex min-h-10 max-w-full flex-wrap items-center justify-center gap-y-1 border-[0.5px] border-[#c9c9c9] bg-white px-2 py-1 shadow-surface transition-opacity duration-200 motion-reduce:transition-none",
            disabled && "pointer-events-none opacity-60",
          )}
        >
          <div className="w-[112px] shrink-0">
            <InputSelect
              keepEditorFocus
              hideSearch
              disabled={disabled}
              options={familyOptions}
              value={familyMixed ? MIXED : familyValue}
              onChange={(value) => {
                if (value !== MIXED) actions.setFamily(value);
              }}
            />
          </div>
          <div className="ml-1 w-[48px] shrink-0">
            <InputNumber
              disabled={disabled}
              min={1}
              value={sizeMixed ? undefined : sizeValue}
              placeholder={sizeMixed ? "–" : undefined}
              onChange={(value) => {
                const next = Math.round(value);
                if (sizeMixed ? next > 0 : next !== sizeValue) {
                  actions.setSize(next);
                }
              }}
            />
          </div>
          <Divider />
          <Group label="Style">
            <ColorControl
              value={colorValue}
              mixed={!!colorMixed}
              disabled={disabled}
              onPick={actions.setColor}
            />
            <IconToggle
              label="Bold"
              icon={<Bold {...ICON} />}
              pressed={query("bold").on}
              mixed={query("bold").mixed}
              disabled={disabled}
              onClick={() => actions.toggleFontStyle("bold")}
            />
            <IconToggle
              label="Italic"
              icon={<Italic {...ICON} />}
              pressed={query("italic").on}
              mixed={query("italic").mixed}
              disabled={disabled}
              onClick={() => actions.toggleFontStyle("italic")}
            />
            <IconToggle
              label="Underline"
              icon={<Underline {...ICON} />}
              pressed={query("underline").on}
              mixed={query("underline").mixed}
              disabled={disabled}
              onClick={() => actions.toggleDecoration("underline")}
            />
            <IconToggle
              label="Strikethrough"
              icon={<Strikethrough {...ICON} />}
              pressed={query("strike").on}
              mixed={query("strike").mixed}
              disabled={disabled}
              onClick={() => actions.toggleDecoration("strike")}
            />
          </Group>
          <Divider />
          <Group label="Alignment">
            {(
              [
                ["left", AlignLeft, "Align left"],
                ["center", AlignCenter, "Align center"],
                ["right", AlignRight, "Align right"],
              ] as const
            ).map(([value, Icon, label]) => (
              <IconToggle
                key={value}
                label={label}
                icon={<Icon {...ICON} />}
                pressed={!alignMixed && align === value}
                mixed={alignMixed}
                disabled={disabled}
                onClick={() => actions.setAlign(value)}
              />
            ))}
          </Group>
          <Divider />
          <Group label="Lists">
            <IconToggle
              label="Bulleted list"
              icon={<List {...ICON} />}
              pressed={format?.list.kind === "ul"}
              disabled={!canList}
              onClick={() => actions.handler?.toggleList(node!, "ul")}
            />
            <IconToggle
              label="Numbered list"
              icon={<ListOrdered {...ICON} />}
              pressed={format?.list.kind === "ol"}
              disabled={!canList}
              onClick={() => actions.handler?.toggleList(node!, "ol")}
            />
            <IconToggle
              label="Outdent"
              icon={<Outdent {...ICON} />}
              disabled={
                !canList ||
                (format?.list.kind === "none" &&
                  (format.indent?.state ?? "none") === "none")
              }
              onClick={() => actions.handler?.outdent(node!)}
            />
            <IconToggle
              label="Indent"
              icon={<Indent {...ICON} />}
              disabled={!canList}
              onClick={() => actions.handler?.indent(node!)}
            />
          </Group>
          <Divider />
          <LinkControl
            value={linkMixed ? "" : linkValue}
            mixed={!!linkMixed}
            disabled={disabled || state?.mode !== "update"}
            onApply={(url) => {
              const error = actions.applyLink(url);
              if (error) toast.error(error);
            }}
          />
        </div>
      </TooltipProvider>
      {disabled && (
        <p
          role="status"
          className="rounded-none border-[0.5px] border-[#c9c9c9] bg-white px-3 py-1 font-inter text-xs text-[#595959] shadow-surface"
        >
          Select a text to format it
        </p>
      )}
    </div>
  );
};
