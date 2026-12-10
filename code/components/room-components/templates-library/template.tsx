// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useWeave } from "@inditextech/weave-react";
import { TemplateEntity } from "./types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { TileAction, TileActions } from "../tile-actions";

type TemplateProps = {
  template: TemplateEntity;
  selected: boolean;
  onChange: (checked: string | boolean) => void;
  onDelete: () => void;
};

const KINDS_MAP: Record<string, string> = {
  imageTemplate: "Image template",
  template: "Template",
};

export const Template = ({
  template,
  selected,
  onChange,
  onDelete,
}: Readonly<TemplateProps>) => {
  const instance = useWeave((state) => state.instance);

  if (!instance) {
    return null;
  }

  const removing =
    template.removalJobId !== null &&
    template.removalStatus !== null &&
    ["pending", "working"].includes(template.removalStatus);

  return (
    <div className="group flex w-full flex-col gap-2">
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden border-[0.5px] bg-[#fafafa] transition-colors duration-200 motion-reduce:transition-none",
          selected
            ? "border-black"
            : "border-[#c9c9c9] group-hover:border-black",
          { ["cursor-pointer"]: !removing },
        )}
      >
        <img
          className={cn(
            "absolute inset-0 h-full w-full object-contain transition-opacity duration-200 motion-reduce:transition-none",
            { ["opacity-60"]: selected },
          )}
          src={template.templateImage}
          alt={template.name}
          data-template-data={template.templateData}
        />
        <div className="absolute left-[8px] top-[8px] z-20">
          <Checkbox
            aria-label={`Select template ${template.name}`}
            className="bg-white rounded-none cursor-pointer"
            value={template.templateId}
            checked={selected}
            disabled={removing}
            onClick={(e) => e.stopPropagation()}
            onCheckedChange={(checked: boolean) => {
              onChange(checked);
            }}
          />
        </div>
        {!removing && (
          <TileActions>
            <TileAction label="Delete" danger onClick={onDelete}>
              <Trash2 />
            </TileAction>
          </TileActions>
        )}
        {removing && <div className="pulseOverlay"></div>}
      </div>
      <div className="flex items-center justify-between gap-2">
        <div
          title={template.name}
          className="min-w-0 flex-1 truncate font-inter text-[13px] font-normal text-[#1a1a1a]"
        >
          {template.name}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Badge variant="outline" className="rounded text-[11px] font-inter">
            {KINDS_MAP[template.kind]}
          </Badge>
          {template.kind === "imageTemplate" && (
            <Badge className="rounded text-[11px] font-inter tabular-nums">
              {template.imageSlots}{" "}
              {template.imageSlots === 1 ? "slot" : "slots"}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
};
