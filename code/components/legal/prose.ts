// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/**
 * The type of the pages that are read (legal, help), in one place so that the
 * markdown ones and the ones written in code look the same.
 *
 *   title   24px / 32px light (PAGE_TITLE, in lib/page-title.ts)
 *   h2      18px medium
 *   h3      16px medium
 *   body    15px / 24px, 80% ink
 *   code    13px mono
 *
 * The layout, the spacing and how to add a page of this kind are in
 * docs/reading-pages.md.
 */
export const prose = {
  h2: "mt-10 mb-3 text-lg font-medium text-foreground",
  h3: "mt-7 mb-2 text-base font-medium text-foreground",
  p: "my-3 text-[15px] leading-[24px] text-foreground/80",
  ul: "my-3 list-disc pl-6 text-[15px] leading-[24px] text-foreground/80 marker:text-muted-foreground",
  ol: "my-3 list-decimal pl-6 text-[15px] leading-[24px] text-foreground/80 marker:text-muted-foreground",
  li: "my-1",
  tableWrap: "my-3 overflow-x-auto",
  table: "w-full border-collapse text-sm",
  th: "border border-border px-3 py-2 text-left font-medium bg-muted/40",
  td: "border border-border px-3 py-2 text-foreground/80",
  link: "underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2",
  code: "font-mono text-[13px]",
  kbd: "border border-border bg-muted/30 px-1.5 py-0.5 font-mono text-xs text-foreground/80",
} as const;
