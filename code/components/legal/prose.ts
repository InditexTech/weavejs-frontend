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
 *   body    14px / 24px light, grey #595959 (the note of Features, same type)
 *   note    14px / 20px light, grey; a line that closes a page of cards
 *   link    full ink, underlined; the underline goes on hover
 *   code    13px mono
 *
 * The layout, the spacing and how to add a page of this kind are in
 * docs/reading-pages.md.
 */
export const prose = {
  h2: "mt-10 mb-3 text-lg font-medium text-foreground",
  h3: "mt-7 mb-2 text-base font-medium text-foreground",
  p: "my-3 text-sm font-light leading-[24px] text-[#595959]",
  ul: "my-3 list-disc pl-6 text-sm font-light leading-[24px] text-[#595959] marker:text-muted-foreground",
  ol: "my-3 list-decimal pl-6 text-sm font-light leading-[24px] text-[#595959] marker:text-muted-foreground",
  li: "my-1",
  tableWrap: "my-3 overflow-x-auto",
  table: "w-full border-collapse text-sm",
  th: "border border-border px-3 py-2 text-left font-medium bg-muted/40",
  td: "border border-border px-3 py-2 font-light text-[#595959]",
  note: "font-inter text-sm font-light leading-5 text-[#595959]",
  link: "text-foreground underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
  code: "font-mono text-[13px]",
  kbd: "border border-border bg-muted/30 px-1.5 py-0.5 font-mono text-xs text-foreground/80",
} as const;
