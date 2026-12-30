// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { BoundingBox } from "@inditextech/weave-types";
import {
  WeavePlugin,
  Guide,
  GUIDE_KIND,
  GUIDE_ORIENTATION,
} from "@inditextech/weave-sdk";
import {
  ExportAreaReferencePluginConfig,
  ExportAreaReferencePluginParams,
} from "./types";
import { EXPORT_AREA_REFERENCE_PLUGIN_KEY } from "./constants";
import Konva from "konva";
import { getPageSizeLabel } from "@/lib/page-area-label";

// all in screen pixels, so the marks look the same at every zoom
const MARK_GAP = 6;
const MARK_LENGTH = 22;
const MARK_TRAVEL = 28;
const LABEL_INSET = 10;
const LABEL_OFFSET = 8;

export class ExportAreaReferencePlugin extends WeavePlugin {
  private readonly config!: ExportAreaReferencePluginConfig;
  private actualSize!: string;
  private layer!: Konva.Layer | null;
  private leftText!: string | null;
  private rightText!: string | null;
  private marks: Konva.Group[] = [];
  private tweens: Konva.Tween[] = [];
  getLayerName = undefined;
  initLayer = undefined;
  onRender: undefined;

  constructor(params: ExportAreaReferencePluginParams) {
    super();

    this.config = params.config;

    this.initialize();
  }

  initialize(): void {
    this.actualSize = this.config.initialSize;
    this.layer = null;
  }

  getName(): string {
    return EXPORT_AREA_REFERENCE_PLUGIN_KEY;
  }

  getExportAreaReferenceVisibility() {
    return this.layer?.isVisible() ?? false;
  }

  hideExportAreaReference() {
    this.layer?.hide();
  }

  showExportAreaReference() {
    this.layer?.show();
  }

  getExportRect(params?: { relativeTo?: Konva.Container }): BoundingBox | null {
    const stage = this.instance.getStage();

    const renderAreaNode = stage.findOne("#export-area-reference-rect") as
      Konva.Rect | undefined;

    if (!renderAreaNode) {
      return null;
    }

    const box = renderAreaNode.getClientRect({
      skipStroke: true,
      relativeTo: params?.relativeTo,
    });

    return box;
  }

  getRenderRect(): { x: number; y: number; width: number; height: number } {
    const stage = this.instance.getStage();

    const renderAreaNode = stage.findOne("#export-area-reference-rect") as
      Konva.Rect | undefined;

    if (!renderAreaNode) {
      throw new Error("Render area node not found");
    }

    const box = renderAreaNode.getClientRect({
      relativeTo: stage,
      skipStroke: true,
    });

    return box;
  }

  onInit(): void {
    const stage = this.instance.getStage();

    this.layer = new Konva.Layer({
      id: "export-area-reference-layer",
      listening: false,
    });

    stage.add(this.layer);
    this.layer.moveToBottom();

    this.instance.addEventListener("onRender", () => {
      this.renderReference();
    });

    this.instance.addEventListener("onZoomChange", () => {
      this.renderReference();
    });

    this.renderReference();

    const hooks = this.instance.getHooks();
    hooks.callHook("snappingManagerPlugin:onAddCustomGuides", {
      guides: this.getExportAreaGuides(stage),
    });
  }

  changeSize(newSize: string) {
    this.actualSize = newSize;
    this.renderReference();
  }

  private destroyReference(): void {
    const stage = this.instance.getStage();
    this.destroyTweens();
    this.marks = [];

    const elements = stage.find(".export-area-reference");
    for (let i = 0; i < elements.length; i++) {
      elements[i].destroy();
    }
  }

  private renderReference(): void {
    const stage = this.instance.getStage();

    const referenceAreaLayer = this.layer;

    if (!referenceAreaLayer) {
      return;
    }

    this.destroyReference();

    const scale = stage.scaleX();

    const actualSize = this.config.sizes[this.actualSize];

    const left = -actualSize.width / 2;
    const top = -actualSize.height / 2;

    // export and the page guides read their place from this rectangle
    referenceAreaLayer.add(
      new Konva.Rect({
        id: "export-area-reference-rect",
        name: "export-area-reference",
        x: left,
        y: top,
        width: actualSize.width,
        height: actualSize.height,
        stroke: "#000000",
        strokeScaleEnabled: false,
        strokeWidth: 1,
        opacity: 0.12,
        draggable: false,
        listening: false,
      }),
    );

    for (const sideX of [-1, 1]) {
      for (const sideY of [-1, 1]) {
        const mark = this.createCropMark(
          (sideX * actualSize.width) / 2,
          (sideY * actualSize.height) / 2,
          sideX,
          sideY,
          scale,
        );
        this.marks.push(mark);
        referenceAreaLayer.add(mark);
      }
    }

    const label = (id: string, text: string) =>
      new Konva.Text({
        id,
        name: "export-area-reference",
        y: -top + LABEL_OFFSET / scale,
        text,
        fontSize: 12 / scale,
        fontFamily: "Roboto Mono, monospace",
        opacity: 0.75,
        fill: "#1a1a1a",
        draggable: false,
        listening: false,
      });

    const name = label(
      "export-area-reference-text",
      this.leftText ?? "page name",
    );
    name.x(left + LABEL_INSET / scale);
    referenceAreaLayer.add(name);

    const details = label(
      "export-area-reference-text-details",
      `${this.rightText ?? "page 1 of 1"} · ${getPageSizeLabel(actualSize)}`,
    );
    // zoomed far out they would run into each other: one goes under the other
    const room = actualSize.width - (3 * LABEL_INSET) / scale;
    if (name.width() + details.width() <= room) {
      details.x(-left - LABEL_INSET / scale - details.width());
    } else {
      details.position({ x: name.x(), y: name.y() + name.height() * 1.4 });
    }
    referenceAreaLayer.add(details);

    referenceAreaLayer.moveToTop();
  }

  /** The two strokes that mark a corner, just outside of it. */
  private createCropMark(
    x: number,
    y: number,
    sideX: number,
    sideY: number,
    scale: number,
  ): Konva.Group {
    const mark = new Konva.Group({
      name: "export-area-reference",
      listening: false,
    });
    const near = MARK_GAP / scale;
    const far = (MARK_GAP + MARK_LENGTH) / scale;
    const strokes = [
      [x + sideX * near, y, x + sideX * far, y],
      [x, y + sideY * near, x, y + sideY * far],
    ];
    // the light stroke keeps the dark one visible over dark content
    for (const [stroke, strokeWidth] of [
      ["#ffffff", 4],
      ["#1a1a1a", 1.5],
    ] as const) {
      for (const points of strokes) {
        mark.add(
          new Konva.Line({
            points,
            stroke,
            strokeWidth,
            strokeScaleEnabled: false,
            listening: false,
          }),
        );
      }
    }
    mark.setAttrs({ sideX, sideY });
    return mark;
  }

  /** The marks come in from outside, onto their corners. */
  private closeInMarks() {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    this.destroyTweens();
    const travel = MARK_TRAVEL / this.instance.getStage().scaleX();

    for (const mark of this.marks) {
      mark.position({
        x: mark.getAttr("sideX") * travel,
        y: mark.getAttr("sideY") * travel,
      });
      const tween = new Konva.Tween({
        node: mark,
        x: 0,
        y: 0,
        duration: 0.45,
        easing: Konva.Easings.StrongEaseOut,
      });
      this.tweens.push(tween);
      tween.play();
    }
  }

  private destroyTweens() {
    for (const tween of this.tweens) tween.destroy();
    this.tweens = [];
  }

  setRightText(text: string) {
    this.rightText = text;
    this.renderReference();
  }

  setLeftText(text: string) {
    this.leftText = text;
    this.renderReference();
  }

  enable(): void {
    const turnedOn = !this.enabled;
    this.layer?.show();
    this.enabled = true;
    if (turnedOn) this.closeInMarks();
  }

  disable(): void {
    this.layer?.hide();
    this.enabled = false;
  }

  getExportAreaGuides(relativeTo?: Konva.Node | null): Guide[] {
    const stage = this.instance.getStage();
    const renderAreaNode = stage.findOne("#export-area-reference-rect") as
      Konva.Rect | undefined;

    if (!renderAreaNode) {
      return [];
    }

    if (!relativeTo) {
      return [];
    }

    const rect = renderAreaNode.getClientRect({
      ...(relativeTo && {
        relativeTo: relativeTo as unknown as Konva.Container,
      }),
      skipStroke: true,
    });
    return this.rectToGuides("exportArea", rect);
  }

  private rectToGuides(sourceId: string, rect: BoundingBox): Guide[] {
    const mainLayer = this.instance.getMainLayer();
    if (!mainLayer) {
      return [];
    }

    return [
      {
        orientation: GUIDE_ORIENTATION.VERTICAL,
        value: rect.x,
        kind: GUIDE_KIND.STATIC,
        guideId: `${sourceId}-${mainLayer.id()}-vertical-start`,
        containerId: mainLayer.id(),
      },
      {
        orientation: GUIDE_ORIENTATION.VERTICAL,
        value: rect.x + rect.width / 2,
        kind: GUIDE_KIND.STATIC,
        guideId: `${sourceId}-${mainLayer.id()}-vertical-middle`,
        containerId: mainLayer.id(),
      },
      {
        orientation: GUIDE_ORIENTATION.VERTICAL,
        value: rect.x + rect.width,
        kind: GUIDE_KIND.STATIC,
        guideId: `${sourceId}-${mainLayer.id()}-vertical-end`,
        containerId: mainLayer.id(),
      },
      {
        orientation: GUIDE_ORIENTATION.HORIZONTAL,
        value: rect.y,
        kind: GUIDE_KIND.STATIC,
        guideId: `${sourceId}-${mainLayer.id()}-horizontal-start`,
        containerId: mainLayer.id(),
      },
      {
        orientation: GUIDE_ORIENTATION.HORIZONTAL,
        value: rect.y + rect.height / 2,
        kind: GUIDE_KIND.STATIC,
        guideId: `${sourceId}-${mainLayer.id()}-horizontal-middle`,
        containerId: mainLayer.id(),
      },
      {
        orientation: GUIDE_ORIENTATION.HORIZONTAL,
        value: rect.y + rect.height,
        kind: GUIDE_KIND.STATIC,
        guideId: `${sourceId}-${mainLayer.id()}-horizontal-end`,
        containerId: mainLayer.id(),
      },
    ];
  }
}
