// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Hotkey, hotkeyLabel } from "@/components/ui/hotkey";
import {
  WEAVE_GRID_DOT_TYPES,
  WEAVE_GRID_TYPES,
  type WeaveStageGridDotType,
} from "@inditextech/weave-sdk";
import { BACKGROUND_COLOR, type BackgroundColor } from "@/store/store";
import { useToolHintPrefs } from "@/store/tool-hint";
import { RoomExportSection } from "@/components/room/room.export-section";
import { PropertySection } from "../node-properties/property-section";
import { useRoomView } from "../hooks/use-room-view";
import { InputText } from "../inputs/input-text";
import { GridSpacing, GridTypeButtons } from "./reference-grid-controls";
import { useMeasureUnits } from "../measures/use-reference-measure";

const BACKGROUNDS: { color: BackgroundColor; name: string }[] = [
  { color: BACKGROUND_COLOR.WHITE, name: "White" },
  { color: BACKGROUND_COLOR.GRAY, name: "Gray" },
];

const FIELD =
  "w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white has-[:disabled]:opacity-50 has-[:disabled]:pointer-events-none";

const LABEL =
  "pl-2 shrink-0 whitespace-nowrap text-[11px] leading-none font-inter text-[#8c8c8c] select-none";

const TRIGGER =
  "h-full flex-1 min-w-0 px-2 py-0 rounded-none !h-full !border-0 !ring-0 !shadow-none bg-transparent font-inter !text-xs font-normal text-[#1a1a1a] justify-end text-right cursor-pointer disabled:cursor-default focus-visible:!ring-0 [&>span]:flex-1 [&>span]:!flex [&>span]:justify-end [&>span]:text-right";

const Swatch = ({ color }: Readonly<{ color: string }>) => (
  <span
    aria-hidden="true"
    className="inline-block size-4 shrink-0 border border-[#c9c9c9]"
    style={{ background: color }}
  />
);

const Toggle = ({
  label,
  checked,
  onChange,
  className = "",
  shortcut,
}: Readonly<{
  label: string;
  checked: boolean;
  onChange: () => void;
  className?: string;
  shortcut?: string;
}>) => (
  <label
    className={`${className} h-7 flex items-center min-w-0 gap-2 cursor-pointer select-none font-inter text-xs text-[#1a1a1a]`}
    title={shortcut ? `${label} (${hotkeyLabel(shortcut)})` : label}
  >
    <Checkbox
      aria-label={label}
      aria-keyshortcuts={
        shortcut &&
        ["Control", "Meta"].map((mod) => shortcut.replace("Mod", mod)).join(" ")
      }
      checked={checked}
      onCheckedChange={onChange}
      className="size-3.5 rounded-none border-[#c9c9c9] bg-white shadow-none focus-visible:ring-0 focus-visible:border-[#1a1a1a] data-[state=checked]:bg-[#1a1a1a] data-[state=checked]:border-[#1a1a1a] data-[state=checked]:text-white"
    />
    <span className="truncate">{label}</span>
    {shortcut && <Hotkey keys={shortcut} className="ml-auto shrink-0" />}
  </label>
);

const Choice = ({
  label,
  value,
  options,
  disabled,
  onChange,
}: Readonly<{
  label: string;
  value: string;
  options: { value: string; name: string }[];
  disabled?: boolean;
  onChange: (value: string) => void;
}>) => (
  <div className={FIELD} title={label}>
    <span className={LABEL}>{label}</span>
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className={TRIGGER}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-none" position="popper">
        <SelectGroup>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="font-inter text-xs rounded-none"
            >
              {option.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>
);

/**
 * What is of the page and not of a shape, shown while nothing is selected: the
 * page, with its background, as Figma has it, and the export.
 */
export const PageProperties = () => {
  const view = useRoomView();
  const { units, setUnits } = useMeasureUnits();
  const hintsMuted = useToolHintPrefs((state) => state.muted);
  const setHintsMuted = useToolHintPrefs((state) => state.setMuted);

  return (
    <div className="w-full h-full flex flex-col">
      <ScrollArea className="w-full flex-1 min-h-0">
        <PropertySection title="Page">
          <div className={FIELD} title="Background">
            <span className={LABEL}>Background</span>
            <Select
              value={view.backgroundColor}
              onValueChange={(color) =>
                view.changeBackgroundColor(color as BackgroundColor)
              }
            >
              <SelectTrigger aria-label="Background" className={TRIGGER}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none" position="popper">
                <SelectGroup>
                  {BACKGROUNDS.map(({ color, name }) => (
                    <SelectItem
                      key={color}
                      value={color}
                      className="font-inter text-xs rounded-none"
                    >
                      <Swatch color={color} />
                      {name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </PropertySection>
        <PropertySection title="Visibility">
          <div className="grid grid-cols-1">
            <Toggle
              label="Collaborator cursors"
              shortcut="Alt+Mod+K"
              checked={view.usersPointersVisible}
              onChange={view.toggleUsersPointers}
            />
            <Toggle
              label="Comments"
              shortcut="Alt+Mod+O"
              checked={view.commentsVisible}
              onChange={view.toggleComments}
            />
            <Toggle
              label="Page area"
              shortcut="Alt+Mod+A"
              checked={view.referenceAreaVisible}
              onChange={view.toggleReferenceArea}
            />
            <Toggle
              label="Guides"
              shortcut="Alt+Mod+G"
              checked={view.guidesVisible}
              onChange={view.toggleGuides}
            />
            <Toggle
              label="Always show static guides"
              checked={view.staticGuidesAlways}
              onChange={view.toggleStaticGuides}
            />
            <Toggle
              label="Rulers"
              checked={view.rulersVisible}
              onChange={view.toggleRulers}
            />
            <Toggle
              label="Show tool hints"
              checked={!hintsMuted}
              onChange={() => setHintsMuted(!hintsMuted)}
            />
          </div>
        </PropertySection>
        <PropertySection title="Reference Grid">
          <div className="grid grid-cols-2 gap-2">
            <Toggle
              className="col-span-2"
              label="Show grid"
              checked={view.gridEnabled}
              onChange={view.toggleGrid}
            />
            <GridTypeButtons
              value={view.gridType}
              disabled={!view.gridEnabled}
              onChange={view.changeGridType}
            />
            {view.gridType === WEAVE_GRID_TYPES.DOTS && (
              <div className="col-span-2">
                <Choice
                  label="Dot shape"
                  value={view.gridDotsKind}
                  disabled={!view.gridEnabled}
                  options={[
                    { value: WEAVE_GRID_DOT_TYPES.CIRCLE, name: "Circle" },
                    { value: WEAVE_GRID_DOT_TYPES.SQUARE, name: "Square" },
                  ]}
                  onChange={(kind) =>
                    view.changeGridDotsKind(kind as WeaveStageGridDotType)
                  }
                />
              </div>
            )}
            <GridSpacing
              mode={view.gridSpacingMode}
              size={view.gridSize}
              disabled={!view.gridEnabled}
              onModeChange={view.changeGridSpacingMode}
              onSizeChange={view.changeGridSize}
            />
          </div>
        </PropertySection>
        <PropertySection title="Units">
          <InputText
            label="Measures unit"
            align="right"
            value={units}
            onChange={setUnits}
          />
        </PropertySection>
        <RoomExportSection />
      </ScrollArea>
    </div>
  );
};
