// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  Bold,
  Indent,
  Italic,
  List,
  ListOrdered,
  Outdent,
  Strikethrough,
  Underline,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PropertySection } from "./property-section";
import InputSelect from "../inputs/input-select";
import { InputNumber } from "../inputs/input-number";
import { InputColor } from "../inputs/input-color";
import { InputText } from "../inputs/input-text";
import { useTextToolbarState } from "../overlay/text-toolbar/use-text-toolbar-state";
import { useTextToolbarActions } from "../overlay/text-toolbar/use-text-toolbar-actions";
import { isRichTextNode } from "../overlay/text-toolbar/types";

// Marks the element as part of the text editor chrome: interacting with it
// neither blurs the editor nor ends the edit session.
const KEEP = { "data-weave-text-edit-keep": "" } as const;

const MIXED = "__mixed__";

// Keeps focus (and therefore the editor selection) where it is.
const keepFocus = (e: React.MouseEvent) => e.preventDefault();

function IconToggle({
  icon,
  label,
  pressed,
  mixed = false,
  disabled,
  onClick,
}: Readonly<{
  icon: React.ReactNode;
  label: string;
  pressed: boolean;
  mixed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}>) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={pressed}
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={onClick}
          className={cn(
            "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-none transition-colors",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff]",
            {
              "bg-[#1a1a1a] text-white": pressed,
              "bg-[#ebebeb] text-[#1a1a1a]": !pressed && mixed,
              "bg-[#f5f5f5] text-[#595959] hover:bg-[#ebebeb] hover:text-black":
                !pressed && !mixed,
            },
          )}
        >
          {icon}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="rounded-none">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function Row({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) {
  return (
    <div className="col-span-2 flex w-full items-center justify-between gap-2">
      <span className="font-inter text-[11px] text-[#8c8c8c] select-none">
        {label}
      </span>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

const ICON = { size: 14, strokeWidth: 1.5 } as const;

/**
 * The formatting of a text, in the sidebar of its properties: the family, the
 * size, the colour and the rest of what the floating bar of the text had.
 * It works on the selection of the text while it is edited, and on the whole
 * text otherwise.
 */
export function TypographyProperties() {
  const state = useTextToolbarState();
  const actions = useTextToolbarActions(state);
  const fonts = useCollaborationRoom((s) => s.fonts.values);

  if (!state) return null;

  const { props, format, rich, mode, shapeLabel } = state;

  const query = (key: "bold" | "italic" | "underline" | "strike") => {
    if (rich && format) {
      return {
        on: format[key].state === "all",
        mixed: format[key].state === "some",
      };
    }
    const fontStyle = props.fontStyle ?? "normal";
    const deco = props.textDecoration ?? "";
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

  const familyMixed = rich && format?.family.state === "some";
  const familyValue =
    rich && typeof format?.family.value === "string"
      ? format.family.value
      : (props.fontFamily ?? "");

  const colorMixed = rich && format?.color.state === "some";
  const colorValue =
    rich && typeof format?.color.value === "string"
      ? format.color.value
      : (props.fill ?? "#000000");

  const sizeMixed = rich && format?.size.state === "some";
  const sizeValue =
    rich && typeof format?.size.value === "number"
      ? format.size.value
      : (props.fontSize ?? 16);

  const lineHeightMixed = rich && format?.lineHeight.state === "some";
  const lineHeightValue =
    rich && typeof format?.lineHeight.value === "number"
      ? format.lineHeight.value
      : (props.lineHeight ?? 1);

  const linkMixed = rich && format?.link.state === "some";
  const linkValue =
    rich && typeof format?.link.value === "string" ? format.link.value : "";

  const alignMixed = rich && format?.align.state === "some";
  const align =
    rich && format?.align.state === "all" && format.align.value
      ? format.align.value
      : (props.align ?? "left");
  const vAlign = props.verticalAlign ?? "top";

  const hasRich = Boolean(
    rich &&
    isRichTextNode(props) &&
    format &&
    state.nodeInstance &&
    actions.handler,
  );

  const fontOptions = [
    ...(familyMixed ? [{ value: MIXED, label: "Mixed" }] : []),
    // a family that the room has no font for is still shown, by its name
    ...(!familyMixed &&
    familyValue &&
    !fonts.some((font) => font.name === familyValue)
      ? [{ value: familyValue, label: familyValue, fontFamily: familyValue }]
      : []),
    ...fonts.map((font) => ({
      value: font.name,
      label: font.id,
      fontFamily: font.name,
    })),
  ];

  return (
    <div {...KEEP}>
      <TooltipProvider delayDuration={300}>
        <PropertySection title="Typography">
          <div className="grid w-full grid-cols-2 gap-2">
            <div className="col-span-2">
              <InputSelect
                label="Font"
                options={fontOptions}
                value={familyMixed ? MIXED : familyValue}
                onChange={(value) => {
                  if (value !== MIXED) actions.setFamily(value);
                }}
              />
            </div>
            <InputNumber
              label="Size"
              min={1}
              value={sizeMixed ? undefined : sizeValue}
              placeholder={sizeMixed ? "Mixed" : undefined}
              onChange={(value) => actions.setSize(Math.round(value))}
            />
            <InputNumber
              label="Line %"
              min={10}
              value={
                lineHeightMixed ? undefined : Math.round(lineHeightValue * 100)
              }
              placeholder={lineHeightMixed ? "Mixed" : undefined}
              onChange={(value) => actions.setLineHeight(value / 100)}
            />
            <div className="col-span-2">
              <InputColor
                label="Color"
                value={colorMixed ? "#ffffff" : colorValue}
                onChange={(value) => actions.setColor(value)}
              />
            </div>
            <Row label="Style">
              <IconToggle
                label="Bold"
                icon={<Bold {...ICON} />}
                pressed={query("bold").on}
                mixed={query("bold").mixed}
                onClick={() => actions.toggleFontStyle("bold")}
              />
              <IconToggle
                label="Italic"
                icon={<Italic {...ICON} />}
                pressed={query("italic").on}
                mixed={query("italic").mixed}
                onClick={() => actions.toggleFontStyle("italic")}
              />
              <IconToggle
                label="Underline"
                icon={<Underline {...ICON} />}
                pressed={query("underline").on}
                mixed={query("underline").mixed}
                onClick={() => actions.toggleDecoration("underline")}
              />
              <IconToggle
                label="Strikethrough"
                icon={<Strikethrough {...ICON} />}
                pressed={query("strike").on}
                mixed={query("strike").mixed}
                onClick={() => actions.toggleDecoration("strike")}
              />
            </Row>
            <Row label="Align">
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
                  onClick={() => actions.setAlign(value)}
                />
              ))}
            </Row>
            <Row label="Vertical">
              {(
                [
                  ["top", AlignStartHorizontal, "Align top"],
                  ["middle", AlignCenterHorizontal, "Align middle"],
                  ["bottom", AlignEndHorizontal, "Align bottom"],
                ] as const
              ).map(([value, Icon, label]) => (
                <IconToggle
                  key={value}
                  label={label}
                  icon={<Icon {...ICON} />}
                  pressed={vAlign === value}
                  onClick={() => actions.patchProps({ verticalAlign: value })}
                />
              ))}
            </Row>
            {hasRich && format && (
              <Row label="List">
                <IconToggle
                  label="Bulleted list"
                  icon={<List {...ICON} />}
                  pressed={format.list.kind === "ul"}
                  onClick={() =>
                    actions.handler?.toggleList(state.nodeInstance!, "ul")
                  }
                />
                <IconToggle
                  label="Numbered list"
                  icon={<ListOrdered {...ICON} />}
                  pressed={format.list.kind === "ol"}
                  onClick={() =>
                    actions.handler?.toggleList(state.nodeInstance!, "ol")
                  }
                />
                <IconToggle
                  label="Outdent"
                  icon={<Outdent {...ICON} />}
                  pressed={false}
                  disabled={
                    format.list.kind === "none" &&
                    (format.indent?.state ?? "none") === "none"
                  }
                  onClick={() => actions.handler?.outdent(state.nodeInstance!)}
                />
                <IconToggle
                  label="Indent"
                  icon={<Indent {...ICON} />}
                  pressed={false}
                  onClick={() => actions.handler?.indent(state.nodeInstance!)}
                />
              </Row>
            )}
            {mode === "update" && (
              <div className="col-span-2">
                <InputText
                  label="Link"
                  value={linkMixed ? "" : linkValue}
                  onChange={(value) => {
                    const url = value.trim();
                    const error = actions.applyLink(
                      url === "" ? undefined : url,
                    );
                    if (error) toast.error(error);
                  }}
                />
              </div>
            )}
            {shapeLabel && (
              <>
                <InputNumber
                  label="Padding X"
                  min={0}
                  value={props.paddingX ?? 8}
                  onChange={(value) => actions.patchProps({ paddingX: value })}
                />
                <InputNumber
                  label="Padding Y"
                  min={0}
                  value={props.paddingY ?? 8}
                  onChange={(value) => actions.patchProps({ paddingY: value })}
                />
              </>
            )}
          </div>
        </PropertySection>
      </TooltipProvider>
    </div>
  );
}
