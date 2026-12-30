// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_EXPORT_RETURN_FORMAT } from "@inditextech/weave-types";
import type { WeaveElementInstance } from "@inditextech/weave-types";

/** What of the page can be exported besides its area: the selection or every item. */
const useExportItems = () => {
  const instance = useWeave((state) => state.instance);
  const selection = useWeave((state) => state.selection.nodes);
  const [revision, setRevision] = React.useState(0);

  React.useEffect(() => {
    if (!instance) return;

    const onStateChange = () => setRevision((value) => value + 1);
    instance.addEventListener("onStateChange", onStateChange);
    return () => instance.removeEventListener("onStateChange", onStateChange);
  }, [instance]);

  const selected = (selection ?? []).map(
    (node) => node.instance as WeaveElementInstance,
  );
  // the properties can show before the canvas is there, or after it is gone
  const layer = instance?.getStage() ? instance.getMainLayer() : undefined;
  const all = (layer?.getChildren() ?? []).filter(
    (node) => node.getAttrs().nodeType && node.visible(),
  ) as WeaveElementInstance[];

  return { selected, all, revision };
};

/** An image of the items alone, cropped to their edges, as the export will be. */
const useItemsPreview = ({
  items,
  padding,
  backgroundColor,
  revision,
}: {
  items: WeaveElementInstance[] | null;
  padding: number;
  backgroundColor: string;
  revision: number;
}) => {
  const instance = useWeave((state) => state.instance);
  const [url, setUrl] = React.useState<string | null>(null);

  const itemsRef = React.useRef(items);
  React.useEffect(() => {
    itemsRef.current = items;
  });
  const key = items?.map((node) => node.getAttrs().id).join(",") ?? "";

  React.useEffect(() => {
    const nodes = itemsRef.current;
    if (!instance || !key || !nodes) return;

    let cancelled = false;
    // wait for edits and typing in the padding to settle
    const timeout = setTimeout(async () => {
      try {
        const blob = (await instance.exportNodes(
          nodes,
          (bounding) => bounding,
          { format: "image/png", padding, backgroundColor, pixelRatio: 1 },
          WEAVE_EXPORT_RETURN_FORMAT.BLOB,
        )) as Blob;
        if (!cancelled) setUrl(URL.createObjectURL(blob));
      } catch (error) {
        console.error(error);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [instance, key, padding, backgroundColor, revision]);

  React.useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  return key ? url : null;
};

/** What is exported as an image: the page area, the selection or all items. */
export const useExportContent = ({
  canChoose,
  previewing,
  padding,
  backgroundColor,
}: {
  canChoose: boolean;
  previewing: boolean;
  padding: number;
  backgroundColor: string;
}) => {
  const [content, setContent] = React.useState("page");
  const { selected, all, revision } = useExportItems();

  // with the selection gone, it is back to the page area
  const gone = content === "selection" && selected.length === 0;
  const scope = canChoose && !gone ? content : "page";

  let items: WeaveElementInstance[] | null = null;
  let subject = "page";
  if (scope === "selection") {
    items = selected;
    subject = "selection";
  }
  if (scope === "all") {
    items = all;
    subject = "all items";
  }

  const itemsPreview = useItemsPreview({
    items: previewing ? items : null,
    padding,
    backgroundColor,
    revision,
  });

  const options = [
    { value: "page", name: "Page area" },
    {
      value: "selection",
      name: selected.length ? `Selection (${selected.length})` : "Selection",
      disabled: selected.length === 0,
    },
    { value: "all", name: `All items (${all.length})` },
  ];

  return {
    canChoose,
    scope,
    setContent,
    options,
    items,
    subject,
    itemsPreview,
    emptyStatus: items?.length === 0 ? "no items on this page yet" : undefined,
  };
};
