// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  WeaveImageAdjustments,
  WeaveImageRecolor,
} from "@inditextech/weave-sdk";

export const NEUTRAL_ADJUSTMENTS: WeaveImageAdjustments = {
  sharpness: 0,
  brightness: 0,
  contrast: 0,
  saturation: 100,
  temperature: 6500,
  recolor: null,
  version: 1,
};

export const ADJUSTMENT_SLIDERS = [
  { key: "sharpness", label: "Sharpness", min: -100, max: 100, step: 1 },
  { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1 },
  { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1 },
  { key: "saturation", label: "Saturation", min: 0, max: 400, step: 1 },
  {
    key: "temperature",
    label: "Temperature",
    min: 1500,
    max: 11500,
    step: 100,
  },
] as const;

export const ADJUSTMENT_PRESETS: {
  label: string;
  values: Partial<WeaveImageAdjustments>;
}[] = [
  { label: "Neutral", values: {} },
  { label: "Warm", values: { temperature: 5000 } },
  { label: "Cool", values: { temperature: 8500 } },
  { label: "Bright", values: { brightness: 15, contrast: 5 } },
  { label: "Crisp", values: { sharpness: 30, contrast: 10 } },
  { label: "Vivid", values: { saturation: 150, contrast: 10 } },
  { label: "Soft", values: { brightness: 8, contrast: -20, sharpness: -10 } },
  { label: "Dramatic", values: { brightness: -10, contrast: 30 } },
];

export const RECOLOR_PRESETS: {
  label: string;
  recolor: WeaveImageRecolor | null;
}[] = [
  { label: "None", recolor: null },
  { label: "Grayscale", recolor: { type: "grayscale" } },
  { label: "Sepia", recolor: { type: "sepia" } },
  { label: "Washout", recolor: { type: "washout" } },
  { label: "Navy tint", recolor: { type: "tint", color: "#27466e" } },
  { label: "Terracotta tint", recolor: { type: "tint", color: "#b5573a" } },
  { label: "Forest tint", recolor: { type: "tint", color: "#2f5d46" } },
];
