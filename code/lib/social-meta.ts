// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const SOCIAL_IMAGE_PATH = "/og-image.png";
export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
const SOCIAL_IMAGE_ALT =
  "Weave.js: collaborative visual canvas applications, with a canvas showing shapes and live cursors.";

// Hash of the image file, set at build time, so chat apps that cache the card by URL
// fetch it again whenever the image changes.
const BUILD_IMAGE_VERSION =
  typeof __SOCIAL_IMAGE_VERSION__ === "undefined"
    ? undefined
    : __SOCIAL_IMAGE_VERSION__;

export function socialMeta(opts: {
  origin: string;
  title: string;
  description: string;
  imageVersion?: string;
}) {
  const version = opts.imageVersion ?? BUILD_IMAGE_VERSION;
  const image = `${opts.origin}${SOCIAL_IMAGE_PATH}${
    version ? `?v=${encodeURIComponent(version)}` : ""
  }`;
  return [
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: opts.title },
    { property: "og:title", content: opts.title },
    { property: "og:description", content: opts.description },
    { property: "og:url", content: `${opts.origin}/` },
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(SOCIAL_IMAGE_WIDTH) },
    { property: "og:image:height", content: String(SOCIAL_IMAGE_HEIGHT) },
    { property: "og:image:alt", content: SOCIAL_IMAGE_ALT },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: image },
  ];
}
