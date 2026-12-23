// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { PanelAction } from "@/components/room-components/panel-action";
import React from "react";
import { Download, Eye, Image as ImageIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveExportFormats } from "@inditextech/weave-types";
import { cn } from "@/lib/utils";
import { getPages } from "@/api/pages/get-pages";
import { useCollaborationRoom } from "@/store/store";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ExportAreaReferencePlugin } from "@/components/plugins/export-area-reference/export-area-reference";
import { EXPORT_AREA_REFERENCE_PLUGIN_KEY } from "@/components/plugins/export-area-reference/constants";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { useGetPageThumbnail } from "../room-components/hooks/use-get-page-thumbnail";
import { useExportPageToImageServerSide } from "../room-components/hooks/use-export-page-to-image-server-side";
import { useExportRoomToPDFServerSide } from "../room-components/hooks/use-export-room-to-pdf-server-side";
import {
  useExportItems,
  useItemsPreview,
} from "../room-components/hooks/use-export-items";

// the room as a PDF is a format too: each page of the room is a page of it
const PDF = "application/pdf";
const IMAGE_FORMATS = [
  { value: "image/png", name: "PNG" },
  { value: "image/jpeg", name: "JPEG" },
];
const FORMATS = [...IMAGE_FORMATS, { value: PDF, name: "PDF" }];

const BACKGROUNDS = [
  { value: "#FFFFFF", name: "White" },
  { value: "#D3D3D3", name: "Gray" },
  { value: "#000000", name: "Black" },
  { value: "transparent", name: "None" },
];

const SCALES = Array.from({ length: 10 }, (_, i) => `${i + 1}`);

const toInt = (value: string, fallback: number) => {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
};

const FIELD =
  "w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white has-[:disabled]:opacity-50 has-[:disabled]:pointer-events-none";

const LABEL =
  "pl-2 shrink-0 whitespace-nowrap text-[11px] leading-none font-inter text-[#8c8c8c] select-none";

const TRIGGER =
  "h-full flex-1 min-w-0 px-2 py-0 rounded-none !h-full !border-0 !ring-0 !shadow-none bg-transparent font-inter !text-xs font-normal text-[#1a1a1a] justify-end text-right cursor-pointer disabled:cursor-default focus-visible:!ring-0 [&>span]:flex-1 [&>span]:!flex [&>span]:justify-end [&>span]:text-right";

const Swatch = ({ color }: Readonly<{ color: string }>) => (
  <span
    aria-hidden="true"
    className="inline-block shrink-0 size-4 border border-[#c9c9c9]"
    style={
      color === "transparent"
        ? {
            backgroundColor: "#fff",
            backgroundImage:
              "conic-gradient(#d9d9d9 25%, #fff 0 50%, #d9d9d9 0 75%, #fff 0)",
            backgroundSize: "8px 8px",
          }
        : { background: color }
    }
  />
);

const Choose = ({
  label,
  value,
  onChange,
  disabled,
  options,
  className,
  swatches = false,
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  options: { value: string; name: string; disabled?: boolean }[];
  className?: string;
  swatches?: boolean;
}>) => (
  <div className={cn(FIELD, className)} title={label}>
    <span className={LABEL}>{label}</span>
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className={cn(TRIGGER, "gap-2")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-none">
        <SelectGroup>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="font-inter text-xs rounded-none"
            >
              {swatches ? (
                <span className="flex items-center gap-2">
                  <Swatch color={option.value} />
                  {option.name}
                </span>
              ) : (
                option.name
              )}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>
);

const Padding = ({
  label = "Padding",
  value,
  onChange,
  disabled,
}: Readonly<{
  label?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}>) => (
  <div className={FIELD} title={`${label} (px)`}>
    <span className={LABEL}>{label}</span>
    <Input
      aria-label={`${label} (px)`}
      className="h-full flex-1 min-w-0 px-2 py-0 rounded-none !border-0 !ring-0 !text-xs font-normal tabular-nums text-[#1a1a1a] text-right bg-transparent shadow-none focus:outline-none"
      value={value}
      disabled={disabled}
      inputMode="numeric"
      onFocus={(event) => {
        window.weaveOnFieldFocus = true;
        event.currentTarget.select();
      }}
      onBlurCapture={() => {
        window.weaveOnFieldFocus = false;
      }}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);

/**
 * What can be taken out of the room, the last section of the properties as in
 * Figma: the page area, the selection or all items as an image, with a preview of
 * what will be exported, and the whole room as a PDF. It is all here, with nothing to open.
 */
export const RoomExportSection = ({
  pdf = true,
  alwaysVisible = false,
  disabled = false,
  nodeId,
  onExportingChange,
}: Readonly<{
  pdf?: boolean;
  /** Where there is no export area (standalone), the area is that of this node. */
  nodeId?: string | null;
  alwaysVisible?: boolean;
  disabled?: boolean;
  onExportingChange?: (exporting: boolean) => void;
}>) => {
  const sectionRef = React.useRef<HTMLElement>(null);

  const [format, setFormat] = React.useState("image/png");
  const [padding, setPadding] = React.useState("0");
  const [background, setBackground] = React.useState("#FFFFFF");
  const [scale, setScale] = React.useState("1");
  const [content, setContent] = React.useState("page");

  const instance = useWeave((state) => state.instance);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const roomId = useCollaborationRoom((state) => state.room);
  const previewing = useCollaborationRoom(
    (state) => state.export.page.image.visible,
  );
  const setPreviewing = useCollaborationRoom(
    (state) => state.setExportPageToImageConfigVisible,
  );
  const exporting = useCollaborationRoom((state) => state.images.exporting);
  const isRoomReady = useIsRoomReady();

  const { handleExportPageToImageServerSide, isExporting } =
    useExportPageToImageServerSide();
  const { handleExportRoomToPDFServerSide, isExporting: isExportingPdf } =
    useExportRoomToPDFServerSide();
  const { roomState, generationState, pageThumbnail } =
    useGetPageThumbnail(nodeId);

  const { data: roomPages } = useQuery({
    queryKey: ["getPages", roomId ?? ""],
    queryFn: () => getPages(roomId ?? "", "active", 0, 5),
    staleTime: 0,
    retry: false,
    enabled: pdf && !!roomId,
  });

  const { selected, all, revision } = useExportItems();
  const isPdf = format === PDF;
  // a PDF is of the room and a standalone image is of its node: nothing to choose
  const canChoose = !isPdf && !nodeId;
  // with the selection gone, it is back to the page area
  const scope =
    !canChoose || (content === "selection" && selected.length === 0)
      ? "page"
      : content;
  let items: typeof selected | null = null;
  if (scope === "selection") items = selected;
  if (scope === "all") items = all;

  const itemsPreview = useItemsPreview({
    items: previewing ? items : null,
    padding: toInt(padding, 0),
    backgroundColor: background,
    revision,
  });

  const busyNow = isExporting || isExportingPdf;
  React.useEffect(() => {
    onExportingChange?.(busyNow);
  }, [busyNow, onExportingChange]);

  const preview = React.useMemo(
    () => (pageThumbnail ? URL.createObjectURL(pageThumbnail) : null),
    [pageThumbnail],
  );
  React.useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  // asked for from elsewhere, such as the menu of a shape, it shows itself
  React.useEffect(() => {
    if (previewing) {
      sectionRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [previewing]);

  const exportRect = React.useCallback(() => {
    if (!instance) return undefined;

    if (nodeId) {
      const stage = instance.getStage();
      return stage
        .findOne(`#${nodeId}`)
        ?.getClientRect({ relativeTo: stage, skipStroke: true });
    }

    const plugin = instance.getPlugin<ExportAreaReferencePlugin>(
      EXPORT_AREA_REFERENCE_PLUGIN_KEY,
    );
    return plugin?.getExportRect({ relativeTo: instance.getStage() });
  }, [instance, nodeId]);

  if (!alwaysVisible && (!isRoomReady || isRoomSwitching)) {
    return null;
  }

  const busy =
    disabled ||
    (alwaysVisible && (!isRoomReady || isRoomSwitching)) ||
    exporting ||
    isExporting ||
    isExportingPdf;
  const formatName =
    FORMATS.find((f) => f.value === format)?.name ?? format.toUpperCase();

  let exportLabel = `Export page as ${formatName}`;
  if (scope === "selection") exportLabel = `Export selection as ${formatName}`;
  if (scope === "all") exportLabel = `Export all items as ${formatName}`;
  if (isPdf) exportLabel = "Export room as PDF";

  const imageOptions = () => ({
    format: format as WeaveExportFormats,
    padding: toInt(padding, 0),
    backgroundColor: background,
    pixelRatio: toInt(scale, 1),
  });

  const nothingToExport = items ? items.length === 0 : !exportRect();
  const previewSrc = items ? itemsPreview : preview;
  const previewReady = items ? !!itemsPreview : generationState === "generated";
  let previewStatus =
    roomState === "loaded" ? "preparing the preview" : "loading the page";
  if (items?.length === 0) previewStatus = "no items on this page yet";

  const doExport = () => {
    if (items) {
      if (items.length === 0) return;
      handleExportPageToImageServerSide({
        type: "nodes",
        nodes: items.map((node) => node.getAttrs().id ?? ""),
        ...imageOptions(),
      });
      return;
    }

    const area = exportRect();
    if (!area) return;

    if (isPdf) {
      handleExportRoomToPDFServerSide({
        type: "area",
        area,
        padding: toInt(padding, 0),
        pixelRatio: toInt(scale, 1),
      });
      return;
    }

    handleExportPageToImageServerSide({
      type: "area",
      area,
      ...imageOptions(),
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Export"
      className="shrink-0 px-[16px] py-[12px]"
    >
      <h3 className="mb-[8px] font-inter text-xs font-medium">Export</h3>

      <div className="flex flex-col gap-[8px]">
        <div className="grid grid-cols-2 gap-[8px]">
          {canChoose && (
            <Choose
              label="Content"
              value={scope}
              onChange={setContent}
              disabled={busy}
              options={[
                { value: "page", name: "Page area" },
                {
                  value: "selection",
                  name: selected.length
                    ? `Selection (${selected.length})`
                    : "Selection",
                  disabled: selected.length === 0,
                },
                { value: "all", name: `All items (${all.length})` },
              ]}
              className="col-span-2"
            />
          )}
          <Choose
            label="Format"
            value={format}
            onChange={setFormat}
            disabled={busy}
            options={pdf ? FORMATS : IMAGE_FORMATS}
          />
          <Choose
            label="Scale"
            value={scale}
            onChange={setScale}
            disabled={busy}
            options={SCALES.map((value) => ({ value, name: `${value}x` }))}
          />
          <Padding value={padding} onChange={setPadding} disabled={busy} />
          {!isPdf && (
            <Choose
              label="Background"
              value={background}
              onChange={setBackground}
              disabled={busy}
              options={BACKGROUNDS}
              className="col-span-2"
              swatches
            />
          )}
        </div>

        {isPdf && (
          <p className="font-inter text-[10px] font-light text-zinc-500">
            The whole room, A4 · {roomPages?.total ?? "-"} pages, one for each
            page of the room.
          </p>
        )}

        {!isPdf && (
          <button
            type="button"
            aria-pressed={previewing}
            onClick={() => setPreviewing(!previewing)}
            className="self-start inline-flex items-center gap-1 font-inter text-xs text-black underline underline-offset-2 cursor-pointer hover:no-underline focus-visible:outline-none focus-visible:no-underline [&_svg]:size-[12px]"
          >
            <Eye strokeWidth={1} />
            {previewing ? "Hide preview" : "Preview"}
          </button>
        )}
        {!isPdf && previewing && (
          <div
            aria-label="Preview of the export"
            className="aspect-video w-full border border-[#e0e0e0] flex justify-center items-center overflow-hidden"
            style={{
              background:
                isPdf || background === "transparent" ? "#FFFFFF" : background,
            }}
          >
            {previewSrc && previewReady ? (
              <img
                src={previewSrc}
                alt="What will be exported"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col gap-1 items-center text-xs text-[#757575]">
                <ImageIcon size={18} strokeWidth={1} />
                {previewStatus}
              </div>
            )}
          </div>
        )}

        <PanelAction
          primary
          className="mt-[8px]"
          disabled={busy || nothingToExport}
          onClick={doExport}
        >
          <Download strokeWidth={1} />
          {exportLabel}
        </PanelAction>
      </div>
    </section>
  );
};
