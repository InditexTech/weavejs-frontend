// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { LoaderCircle } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveNodesSelectionPlugin } from "@inditextech/weave-sdk";
import { useProcessingImages } from "../hooks/use-processing-images";

const OPERATION = "remove-background";

/** Keeps the images being processed out of reach, here and for collaborators. */
const useBlockImages = (ids: string[]) => {
  const instance = useWeave((state) => state.instance);
  const selected = useWeave((state) => state.selection.nodes);

  React.useEffect(() => {
    if (!instance || !ids.length) return;

    let syncing = false;
    // one lock per user: anything that releases it must not unblock the images
    const lock = () => {
      if (
        syncing ||
        ids.every(
          (id) => instance.getNodeMutexLock(id)?.operation === OPERATION,
        )
      ) {
        return;
      }
      syncing = true;
      instance.releaseMutexLock();
      instance.setMutexLock({ nodeIds: ids, operation: OPERATION });
      syncing = false;
    };

    lock();
    instance.addEventListener("onMutexLockChange", lock);

    return () => {
      instance.removeEventListener("onMutexLockChange", lock);
      syncing = true;
      instance.releaseMutexLock();
    };
  }, [instance, ids]);

  React.useEffect(() => {
    if (!instance || !ids.length) return;

    const free = selected.filter(
      (node) => !ids.includes(node.instance?.getAttrs().id ?? ""),
    );
    if (free.length === selected.length) return;

    instance
      .getPlugin<WeaveNodesSelectionPlugin>("nodesSelection")
      ?.setSelectedNodes(free.map((node) => node.instance as Konva.Group));
  }, [instance, ids, selected]);
};

/** Follows the image on screen, through pan, zoom and rotation. */
const ProcessingVeil = ({ nodeId }: Readonly<{ nodeId: string }>) => {
  const instance = useWeave((state) => state.instance);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!instance) return;

    let frame = 0;
    const place = () => {
      frame = requestAnimationFrame(place);

      const veil = ref.current;
      const stage = instance.getStage();
      const node = stage.findOne(`#${nodeId}`);
      if (!veil?.parentElement) return;
      veil.style.display = node ? "" : "none";
      if (!node) return;

      // a re-render after a remote change turns listening on again
      if (node.listening()) node.listening(false);

      const canvas = stage.container().getBoundingClientRect();
      const origin = veil.parentElement.getBoundingClientRect();
      const { x, y, rotation, scaleX, scaleY } = node
        .getAbsoluteTransform()
        .decompose();
      veil.style.width = `${node.width() * Math.abs(scaleX)}px`;
      veil.style.height = `${node.height() * Math.abs(scaleY)}px`;
      veil.style.transform = `translate(${canvas.left - origin.left + x}px, ${canvas.top - origin.top + y}px) rotate(${rotation}deg)`;
    };
    place();

    return () => {
      cancelAnimationFrame(frame);
      const node = instance.getStage().findOne(`#${nodeId}`);
      node?.listening(!node.getAttrs().locked);
    };
  }, [instance, nodeId]);

  return (
    <div
      ref={ref}
      className="absolute left-0 top-0 flex origin-top-left items-center justify-center overflow-hidden bg-white/45 outline outline-1 outline-[#0d99ff]"
    >
      <div
        aria-hidden="true"
        className="image-processing-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent motion-reduce:hidden"
      />
      <div className="relative flex max-w-full items-center gap-2 border border-[#c9c9c9] bg-white px-2 py-1 font-inter text-xs text-[#1a1a1a]">
        <LoaderCircle
          aria-hidden="true"
          size={14}
          strokeWidth={1.5}
          className="shrink-0 animate-spin motion-reduce:animate-none"
        />
        <span className="truncate">Removing background…</span>
      </div>
    </div>
  );
};

export function ImageProcessingOverlay() {
  const ids = useProcessingImages((state) => state.ids);
  useBlockImages(ids);

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <style>{`
        @keyframes image-processing-sweep {
          from { transform: translateX(-100%); }
          to { transform: translateX(200%); }
        }
        .image-processing-sweep {
          animation: image-processing-sweep 1.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
      `}</style>
      {ids.map((id) => (
        <ProcessingVeil key={id} nodeId={id} />
      ))}
    </div>
  );
}
