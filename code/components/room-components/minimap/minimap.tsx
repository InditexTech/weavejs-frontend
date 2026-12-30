// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveStageMinimapPlugin } from "@inditextech/weave-sdk";
import { ChevronDown, ChevronUp, Map as MapIcon, X } from "lucide-react";
import { ROOM_FLOAT_GAP } from "@/lib/room-layout";
import { useCollaborationRoom } from "@/store/store";
import { useMinimapPref } from "@/store/minimap-pref";
import { getMinimapElement, MINIMAP_SIZES } from "./minimap-element";

const BUTTON =
  "flex cursor-pointer items-center justify-center bg-white hover:bg-[#f0f0f0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff]";

/** Holds the one element the map is drawn in. */
function MinimapView({ place }: { place: keyof typeof MINIMAP_SIZES }) {
  const setPlace = useMinimapPref((state) => state.setPlace);
  const attach = React.useCallback((slot: HTMLDivElement | null) => {
    slot?.appendChild(getMinimapElement());
  }, []);

  React.useEffect(() => {
    setPlace(place);
    return () => setPlace(null);
  }, [place, setPlace]);

  return <div ref={attach} className="flex justify-center bg-[#f5f5f5]" />;
}

/** Sizes the map for where it is, and stops it drawing while it is nowhere. */
function useMinimapSync() {
  const instance = useWeave((state) => state.instance);
  const place = useMinimapPref((state) => state.place);

  React.useEffect(() => {
    const plugin = instance?.getPlugin<WeaveStageMinimapPlugin>("stageMinimap");
    if (!plugin) return;
    if (!place) {
      plugin.disable();
      return;
    }
    const { width, height } = MINIMAP_SIZES[place];
    plugin.setSize(width, height);
    plugin.enable();
  }, [instance, place]);
}

/** The map at the end of the properties sidebar. */
export function MinimapSection() {
  const shown = useMinimapPref((state) => state.shown);
  const setShown = useMinimapPref((state) => state.setShown);
  const Chevron = shown ? ChevronDown : ChevronUp;

  return (
    <section
      aria-label="Map"
      className="shrink-0 border-t-[0.5px] border-[#c9c9c9]"
    >
      <button
        type="button"
        aria-expanded={shown}
        onClick={() => setShown(!shown)}
        className={`${BUTTON} h-8 w-full !justify-between px-3 font-inter text-xs`}
      >
        Map
        <Chevron className="size-4" strokeWidth={1.5} />
      </button>
      {shown && <MinimapView place="sidebar" />}
    </section>
  );
}

/** The map in the bottom right corner, while the interface is minimized. */
export function MinimapCorner() {
  useMinimapSync();
  const shown = useMinimapPref((state) => state.shown);
  const setShown = useMinimapPref((state) => state.setShown);
  const minimized = useCollaborationRoom(
    (state) => state.layoutMode === "floating" && state.minimalUi,
  );
  const uiHidden = useCollaborationRoom((state) => state.uiHidden);
  const cropping = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );
  // the connection test opens in the same corner
  const testing = useCollaborationRoom((state) => state.connection.tests.show);

  if (!minimized || uiHidden || cropping || testing) return null;

  const position = { right: ROOM_FLOAT_GAP, bottom: ROOM_FLOAT_GAP };
  const card =
    "absolute z-[3] border-[0.5px] border-[#c9c9c9] bg-white shadow-surface";

  if (!shown) {
    return (
      <button
        type="button"
        data-room-ui=""
        aria-label="Show map"
        title="Show map"
        onClick={() => setShown(true)}
        style={position}
        className={`${card} ${BUTTON} size-[44px]`}
      >
        <MapIcon className="size-5" strokeWidth={1} />
      </button>
    );
  }

  return (
    <div data-room-ui="" style={position} className={card}>
      <MinimapView place="corner" />
      <button
        type="button"
        aria-label="Hide map"
        title="Hide map"
        onClick={() => setShown(false)}
        className={`${BUTTON} absolute right-0 top-0 size-8 border-b-[0.5px] border-l-[0.5px] border-[#c9c9c9]`}
      >
        <X className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
