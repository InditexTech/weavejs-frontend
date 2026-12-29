// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { WEAVE_IMAGE_DEFAULT_CONFIG } from "@inditextech/weave-sdk";

/** What an image shows while it loads or fails, in the greys of the app. */
export const IMAGE_LOADING_STYLE = {
  ...WEAVE_IMAGE_DEFAULT_CONFIG.style.loading!,
  enabled: true,
  colors: {
    background: "#e5e5e5",
    highlight: "rgba(255,255,255,0.9)",
    icon: "#8c8c8c",
    errorBackground: "#f5f5f5",
    errorIcon: "#c62828",
  },
};
