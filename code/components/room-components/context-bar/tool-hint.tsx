// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useToolHint } from "@/store/tool-hint";
import { ContextBarSlot } from "./context-bar-slot";

/** What the tool in use asks of the user, in the top row of the context bar. */
export function ToolHint() {
  const hint = useToolHint((state) => state.hint);

  if (!hint) {
    return null;
  }

  return (
    <ContextBarSlot row="hint">
      <div className="pointer-events-auto w-[356px] max-w-full border border-zinc-200 bg-white p-4 font-inter font-light drop-shadow">
        <p className="text-sm">{hint.title}</p>
        {hint.description && (
          <div className="mt-1 text-xs">{hint.description}</div>
        )}
      </div>
    </ContextBarSlot>
  );
}
