// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

/** True only once `flag` has been true for `delay` ms; false again as soon as it is not. */
export function useDelayedFlag(flag: boolean, delay: number) {
  const [delayed, setDelayed] = React.useState(false);

  React.useEffect(() => {
    if (!flag) {
      setDelayed(false);
      return;
    }
    const timeout = window.setTimeout(() => setDelayed(true), delay);
    return () => window.clearTimeout(timeout);
  }, [flag, delay]);

  return flag && delayed;
}
