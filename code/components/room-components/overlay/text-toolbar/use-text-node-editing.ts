// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";

/**
 * Whether a text is being edited. The selection of the room is not announced while
 * a text that has just been made is edited, so the properties of the text cannot
 * depend on it: the events of the edition are what says it.
 */
export function useTextNodeEditing() {
  const instance = useWeave((state) => state.instance);
  const [editing, setEditing] = React.useState(false);

  React.useEffect(() => {
    if (!instance) return;
    const onEnter = () => setEditing(true);
    const onExit = () => setEditing(false);
    instance.addEventListener("onEnterTextNodeEditMode", onEnter);
    instance.addEventListener("onExitTextNodeEditMode", onExit);
    return () => {
      instance.removeEventListener("onEnterTextNodeEditMode", onEnter);
      instance.removeEventListener("onExitTextNodeEditMode", onExit);
    };
  }, [instance]);

  return editing;
}
