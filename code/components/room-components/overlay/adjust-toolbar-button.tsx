// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { SlidersHorizontal } from "lucide-react";
import { useAdjustAvailability } from "../hooks/use-adjust-availability";
import { useOpenImageAdjust } from "../hooks/use-open-image-adjust";
import { ToolbarButton } from "../toolbar/toolbar-button";

export function AdjustToolbarButton({
  nodeId,
}: Readonly<{ nodeId: string | undefined }>) {
  const { adjustable, reason } = useAdjustAvailability(nodeId);
  const open = useOpenImageAdjust();

  if (!adjustable || !nodeId) return null;

  return (
    <ToolbarButton
      className="rounded-none"
      size="mini"
      tone="soft"
      icon={<SlidersHorizontal className="px-0" size={20} strokeWidth={1} />}
      disabled={!!reason}
      onClick={() => open(nodeId)}
      label={
        <div className="flex gap-3 justify-start items-center">
          <p>{reason ?? "Adjust"}</p>
        </div>
      }
      tooltipSide="bottom"
      tooltipAlign="center"
    />
  );
}
