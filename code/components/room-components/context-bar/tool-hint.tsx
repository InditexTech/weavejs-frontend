// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Checkbox } from "@/components/ui/checkbox";
import { useToolHint, useToolHintPrefs } from "@/store/tool-hint";
import { ContextBarSlot } from "./context-bar-slot";

/** What the tool in use asks of the user, in the top row of the context bar. */
export function ToolHint() {
  const hint = useToolHint((state) => state.hint);
  const muted = useToolHintPrefs((state) => state.muted);
  const setMuted = useToolHintPrefs((state) => state.setMuted);

  if (!hint || muted) {
    return null;
  }

  return (
    <ContextBarSlot row="hint">
      <div
        role="status"
        className="pointer-events-auto w-[356px] max-w-full border-[0.5px] border-[#c9c9c9] bg-white font-inter shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
      >
        <div className="px-4 pb-3 pt-3">
          <p className="text-[13px] font-medium leading-[18px] text-[#1a1a1a] text-balance">
            {hint.title}
          </p>
          {hint.description && (
            <div className="mt-1 text-[12px] font-normal leading-[16px] text-[#595959] text-pretty">
              {hint.description}
            </div>
          )}
        </div>
        <label className="flex cursor-pointer items-center gap-2 border-t-[0.5px] border-[#e5e5e5] px-4 py-2 text-[11px] text-[#595959] select-none">
          <Checkbox
            checked={false}
            onCheckedChange={(checked) => setMuted(checked === true)}
            className="size-[14px] rounded-none border-[#757575] focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-0"
          />
          Don&apos;t show tool hints again
        </label>
      </div>
    </ContextBarSlot>
  );
}
