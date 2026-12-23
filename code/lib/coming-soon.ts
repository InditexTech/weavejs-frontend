// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { LEGAL_PATHS } from "./legal-pages";

export const COMING_SOON_PATH = "/coming-soon";
export const DOWN_PATH = "/down";

const ALLOWED_PREFIXES = [
  "/v1/",
  "/weavebff/",
  "/fonts/",
  "/assets/",
  "/_build/",
  "/_serverFn/",
  "/@",
  "/node_modules/",
  "/src/",
];

const ALLOWED_EXACT = new Set([
  "/v1",
  "/weavebff",
  COMING_SOON_PATH,
  DOWN_PATH,
  "/favicon.ico",
  "/og-image.png",
  ...LEGAL_PATHS,
]);

export function isComingSoonEnabled(): boolean {
  return import.meta.env.VITE_COMING_SOON === "true";
}

export function isDownEnabled(): boolean {
  return import.meta.env.VITE_DOWN === "true";
}

/**
 * Which page takes the place of the app, when one does. The site being down says more than it
 * not being open yet, so it comes first.
 */
export type SiteGate = "down" | "coming-soon";

export function activeGate(): SiteGate | null {
  if (isDownEnabled()) return "down";
  if (isComingSoonEnabled()) return "coming-soon";
  return null;
}

export function isAllowedPath(pathname: string): boolean {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  if (ALLOWED_EXACT.has(path)) return true;
  return ALLOWED_PREFIXES.some((p) => path.startsWith(p));
}
