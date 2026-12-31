// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const LEGAL_PAGES = [
  { label: "COOKIES POLICY", title: "Cookies Policy", to: "/cookies-policy" },
  { label: "LEGAL NOTICE", title: "Legal Notice", to: "/legal-notice" },
  { label: "PRIVACY POLICY", title: "Privacy Policy", to: "/privacy-policy" },
] as const;

export const LEGAL_PATHS: string[] = LEGAL_PAGES.map((p) => p.to);

/**
 * Pages that are read more than they are used: the three documents and their
 * archived versions, and the help (see docs/reading-pages.md).
 */
const READING_PAGE =
  /^\/(?:(?:legal-notice|privacy-policy|cookies-policy)(?:\/[\w.-]+)?|help)\/?$/;

export const isReadingPage = (pathname: string): boolean =>
  READING_PAGE.test(pathname);
