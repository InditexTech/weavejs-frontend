// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False for SSR and hydration; true at once on later client mounts, so a page
// reached by navigation renders in the same commit instead of one blank frame.
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
