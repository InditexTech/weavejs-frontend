// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/**
 * The inputs and buttons of the comments are the ones of the right sidebar
 * (see `room.export-section.tsx`): 28px tall, square, 12px text, grey field
 * that turns white with a blue border when focused.
 */
export const COMMENT_FIELD =
  "w-full min-h-7 rounded-none bg-[#f5f5f5] border border-transparent px-2 py-[5px] font-inter !text-xs !leading-4 font-normal text-[#1a1a1a] placeholder:text-[#8c8c8c] shadow-none transition-colors hover:border-[#e0e0e0] focus:!border-[#0d99ff] focus:bg-white focus-visible:!ring-0 focus-visible:!ring-offset-0 focus-visible:outline-none disabled:opacity-50 [unicode-bidi:plaintext]";

export const COMMENT_BUTTON =
  "h-7 shrink-0 inline-flex items-center justify-center gap-2 px-2 rounded-none border border-transparent font-inter text-xs font-normal cursor-pointer transition-colors focus-visible:outline-none focus-visible:border-[#0d99ff] disabled:cursor-default disabled:opacity-50 [&_svg]:size-[14px]";

export const COMMENT_BUTTON_PRIMARY = "bg-[#2d2d2d] text-white hover:bg-black";

export const COMMENT_BUTTON_SECONDARY =
  "bg-white text-[#1a1a1a] border-[#1a1a1a] hover:bg-[#f5f5f5]";

export const COMMENT_BUTTON_DANGER = "bg-red-600 text-white hover:bg-red-700";

/** A text action in a footer: no fill, grey under the pointer. */
export const COMMENT_ACTION =
  "inline-flex items-center gap-[6px] h-7 px-2 font-inter text-xs cursor-pointer transition-colors hover:bg-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] disabled:cursor-default disabled:opacity-50 [&_svg]:size-[14px]";
