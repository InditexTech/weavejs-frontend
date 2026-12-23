// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { readPreference, savePreference } from "@/lib/onetrust";

export type RoomsView = "captions" | "list";

export const ROOMS_VIEW_STORAGE_KEY = "weave.rooms.view";
export const DEFAULT_ROOMS_VIEW: RoomsView = "captions";

export function readRoomsView(): RoomsView {
  const stored = readPreference(ROOMS_VIEW_STORAGE_KEY);
  return stored === "list" || stored === "captions"
    ? stored
    : DEFAULT_ROOMS_VIEW;
}

/** The way the rooms are laid out; remembered between visits. */
export function useRoomsView() {
  const [view, setViewState] = React.useState<RoomsView>(DEFAULT_ROOMS_VIEW);

  // Read after mount so the server and the first client render agree.
  React.useEffect(() => {
    setViewState(readRoomsView());
  }, []);

  const setView = React.useCallback((next: RoomsView) => {
    setViewState(next);
    savePreference(ROOMS_VIEW_STORAGE_KEY, next);
  }, []);

  return [view, setView] as const;
}
