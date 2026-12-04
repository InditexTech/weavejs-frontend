// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Lightbulb } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useToolHint, useToolHintPrefs } from "@/store/tool-hint";

/** What the tool in use asks of the user, first in the properties sidebar below the header. */
export function ToolHint() {
  const hint = useToolHint((state) => state.hint);
  const muted = useToolHintPrefs((state) => state.muted);
  const setMuted = useToolHintPrefs((state) => state.setMuted);

  if (!hint || muted) {
    return null;
  }

  return (
    <div
      role="status"
      className="w-full border-b-[0.5px] border-[#e5e5e5] bg-white p-3 font-inter"
    >
      <div className="border border-[#bce0ff] bg-[#f0f8ff] p-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-px flex size-6 shrink-0 items-center justify-center bg-[#d6ecff] text-[#0b6bcb]"
          >
            <Lightbulb className="size-3.5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1 text-[12px] font-normal leading-[17px] text-[#1a1a1a] text-pretty">
            {hint.description ?? hint.title}
          </div>
        </div>
        <label className="mt-3 flex cursor-pointer items-center gap-2 border-t border-[#d6ecff] pt-2.5 text-[11px] leading-[14px] text-[#595959] select-none">
          <Checkbox
            checked={false}
            onCheckedChange={(checked) => setMuted(checked === true)}
            className="size-[14px] shrink-0 rounded-none border-[#757575] bg-white focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-0"
          />
          Don&apos;t show tool hints again
        </label>
      </div>
    </div>
  );
}
