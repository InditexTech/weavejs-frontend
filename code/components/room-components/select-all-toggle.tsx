// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Square, SquareCheck, SquareMinus } from "lucide-react";
import { HeaderAction } from "./header-action";

type SelectAllToggleProps = {
  selected: number;
  total: number;
  onSelectAll: () => void;
  onClear: () => void;
};

/**
 * One button for the whole selection, as the one over a list of mails: empty when
 * nothing is selected (it selects all), with a dash when some are (it clears them)
 * and checked when all are (it clears them too).
 */
export const SelectAllToggle = ({
  selected,
  total,
  onSelectAll,
  onClear,
}: Readonly<SelectAllToggleProps>) => {
  const all = total > 0 && selected >= total;
  const some = selected > 0 && !all;
  const label = selected === 0 ? "Select all" : "Select none";

  return (
    <HeaderAction
      icon={all ? <SquareCheck /> : some ? <SquareMinus /> : <Square />}
      ariaLabel={label}
      label={label}
      disabled={total === 0}
      pressed={all}
      onClick={selected === 0 ? onSelectAll : onClear}
    />
  );
};
