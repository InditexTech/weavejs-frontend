// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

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

// the room as a PDF is a format too: each page of the room is a page of it
const PDF = "application/pdf";
const FORMATS = [
  { value: "image/png", name: "PNG" },
  { value: "image/jpeg", name: "JPEG" },
  { value: PDF, name: "PDF" },
];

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

const TRIGGER =
  "font-inter text-xs rounded-none !h-[28px] w-full !border-[#c9c9c9] !shadow-none";

const Field = ({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) => (
  <label className="min-w-0 flex flex-col gap-[2px] font-inter text-[10px] font-light text-zinc-500">
    {label}
    {children}
  </label>
);

const Choose = ({
  label,
  value,
  onChange,
  disabled,
  options,
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  options: { value: string; name: string }[];
}>) => (
  <Field label={label}>
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className={TRIGGER}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-none p-0 border-[#c9c9c9]">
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
  </Field>
);

const Padding = ({
  label = "Padding (px)",
  value,
  onChange,
  disabled,
}: Readonly<{
  label?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}>) => (
  <Field label={label}>
    <Input
      aria-label={label}
      className="font-inter !py-1 !pt-[2px] text-right text-xs rounded-none !h-[28px] !border-[#c9c9c9] !shadow-none"
      value={value}
      disabled={disabled}
      inputMode="numeric"
      onFocus={() => {
        window.weaveOnFieldFocus = true;
      }}
      onBlurCapture={() => {
        window.weaveOnFieldFocus = false;
      }}
      onChange={(event) => onChange(event.target.value)}
    />
  </Field>
);

const Action = ({
  children,
  primary = false,
  ...props
}: Readonly<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }
>) => (
  <button
    type="button"
    {...props}
    className={cn(
      "h-[30px] w-full flex items-center justify-center gap-2 px-2 font-inter text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black disabled:cursor-default disabled:opacity-50 [&_svg]:size-[14px]",
      {
        ["bg-[#2d2d2d] text-white hover:bg-black"]: primary,
        ["border-[0.5px] border-[#c9c9c9] font-light hover:bg-[#f4f4f4]"]:
          !primary,
      },
    )}
  >
    {children}
  </button>
);

/**
 * What can be taken out of the room, the last section of the properties as in
 * Figma: the page as an image, with a preview of what will be exported, and the
 * whole room as a PDF. It is all here, with nothing to open.
 */
export const RoomExportSection = () => {
  const sectionRef = React.useRef<HTMLElement>(null);

  const [format, setFormat] = React.useState("image/png");
  const [padding, setPadding] = React.useState("0");
  const [background, setBackground] = React.useState("#FFFFFF");
  const [scale, setScale] = React.useState("1");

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
  const { roomState, generationState, pageThumbnail } = useGetPageThumbnail();

  const { data: roomPages } = useQuery({
    queryKey: ["getPages", roomId ?? ""],
    queryFn: () => getPages(roomId ?? "", "active", 0, 5),
    staleTime: 0,
    retry: false,
    enabled: !!roomId,
  });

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

    const plugin = instance.getPlugin<ExportAreaReferencePlugin>(
      EXPORT_AREA_REFERENCE_PLUGIN_KEY,
    );
    return plugin?.getExportRect({ relativeTo: instance.getStage() });
  }, [instance]);

  if (!isRoomReady || isRoomSwitching) {
    return null;
  }

  const isPdf = format === PDF;
  const busy = exporting || isExporting || isExportingPdf;
  const formatName =
    FORMATS.find((f) => f.value === format)?.name ?? format.toUpperCase();

  const doExport = () => {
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
      format: format as WeaveExportFormats,
      padding: toInt(padding, 0),
      backgroundColor: background,
      pixelRatio: toInt(scale, 1),
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Export"
      className="shrink-0 px-[16px] py-[12px] border-t-[0.5px] border-[#c9c9c9]"
    >
      <h3 className="mb-[8px] font-inter text-xs font-medium">Export</h3>

      <div className="flex flex-col gap-[8px]">
        <div className="grid grid-cols-2 gap-[8px]">
          <Choose
            label="Format"
            value={format}
            onChange={setFormat}
            disabled={busy}
            options={FORMATS}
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
              label="Background color"
              value={background}
              onChange={setBackground}
              disabled={busy}
              options={BACKGROUNDS}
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
          <Action
            aria-pressed={previewing}
            onClick={() => setPreviewing(!previewing)}
          >
            <Eye strokeWidth={1} />
            {previewing ? "Hide preview" : "Preview"}
          </Action>
        )}
        {!isPdf && previewing && (
          <div
            aria-label="Preview of the export"
            className="aspect-video w-full border-[0.5px] border-[#c9c9c9] flex justify-center items-center overflow-hidden"
            style={{
              background:
                isPdf || background === "transparent" ? "#FFFFFF" : background,
            }}
          >
            {preview && generationState === "generated" ? (
              <img
                src={preview}
                alt="What will be exported"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col gap-1 items-center text-xs text-[#757575]">
                <ImageIcon size={18} strokeWidth={1} />
                {roomState === "loaded"
                  ? "preparing the preview"
                  : "loading the page"}
              </div>
            )}
          </div>
        )}

        <Action primary disabled={busy || !exportRect()} onClick={doExport}>
          <Download strokeWidth={1} />
          {isPdf ? "Export room as PDF" : `Export page as ${formatName}`}
        </Action>
      </div>
    </section>
  );
};
