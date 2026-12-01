// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { createPortal } from "react-dom";
import { type ContextBarRow, useContextBar } from "@/store/context-bar";

type ContextBarSlotProps = React.ComponentProps<"div"> & {
  row: ContextBarRow;
};

/**
 * What a surface puts in the context bar. It is rendered where the surface is,
 * so it keeps its state and its hooks, and shows in the row of the bar. It has
 * no box of its own: what is passed to it, such as a data attribute, goes to
 * the element that holds the children.
 */
export function ContextBarSlot({
  row,
  children,
  ...rest
}: Readonly<ContextBarSlotProps>) {
  const target = useContextBar((state) => state.rows[row]);
  const occupy = useContextBar((state) => state.occupy);

  React.useLayoutEffect(() => occupy(row), [row, occupy]);

  return target
    ? createPortal(
        <div {...rest} className="contents">
          {children}
        </div>,
        target,
      )
    : null;
}
