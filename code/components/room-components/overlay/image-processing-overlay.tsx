// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { LoaderCircle } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveNodesSelectionPlugin } from "@inditextech/weave-sdk";
import {
  useProcessingImages,
  type ProcessingJob,
} from "../hooks/use-processing-images";
import { COPY_GAP } from "@/lib/image-adjustments/copy";

/** Keeps the images being processed out of reach, here and for collaborators. */
const useBlockImages = (jobs: ProcessingJob[]) => {
  const instance = useWeave((state) => state.instance);
  const selected = useWeave((state) => state.selection.nodes);
  const blocked = jobs.filter((job) => !job.copy);
  const key = blocked.map((job) => job.nodeId).join();
  const operation = blocked[0]?.operation;

  React.useEffect(() => {
    if (!instance || !key || !operation) return;
    const ids = key.split(",");

    let syncing = false;
    // one lock per user: anything that releases it must not unblock the images
    const lock = () => {
      if (
        syncing ||
        ids.every(
          (id) => instance.getNodeMutexLock(id)?.operation === operation,
        )
      ) {
        return;
      }
      syncing = true;
      instance.releaseMutexLock();
      instance.setMutexLock({ nodeIds: ids, operation });
      syncing = false;
    };

    lock();
    instance.addEventListener("onMutexLockChange", lock);

    return () => {
      instance.removeEventListener("onMutexLockChange", lock);
      syncing = true;
      instance.releaseMutexLock();
    };
  }, [instance, key, operation]);

  // while a new look is being saved the image stays selected, so its panel and
  // preview stay, but it has no handles; other work deselects it
  const held = new Set(
    blocked.filter((job) => job.preview).map((job) => job.nodeId),
  );
  const dropped = blocked
    .filter((job) => !job.preview)
    .map((job) => job.nodeId)
    .join();

  React.useEffect(() => {
    if (!instance || !dropped) return;
    const ids = new Set(dropped.split(","));

    const free = selected.filter(
      (node) => !ids.has(node.instance?.getAttrs().id ?? ""),
    );
    if (free.length === selected.length) return;

    instance
      .getPlugin<WeaveNodesSelectionPlugin>("nodesSelection")
      ?.setSelectedNodes(free.map((node) => node.instance as Konva.Group));
  }, [instance, dropped, selected]);

  const hideHandles = selected.some((node) =>
    held.has(node.instance?.getAttrs().id ?? ""),
  );

  React.useEffect(() => {
    if (!instance || !hideHandles) return;

    const transformer = instance
      .getPlugin<WeaveNodesSelectionPlugin>("nodesSelection")
      ?.getTransformer();
    transformer?.hide();

    return () => {
      transformer?.show();
    };
  }, [instance, hideHandles]);
};

/** Follows the image on screen, through pan, zoom and rotation. */
const ProcessingVeil = ({ job }: Readonly<{ job: ProcessingJob }>) => {
  const { nodeId, label } = job;
  const isCopy = !!job.copy;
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
      if (!isCopy && node.listening()) node.listening(false);

      const canvas = stage.container().getBoundingClientRect();
      const origin = veil.parentElement.getBoundingClientRect();
      const transform = node.getAbsoluteTransform().copy();
      if (isCopy) transform.translate(node.width() + COPY_GAP, 0);
      const { x, y, rotation, scaleX, scaleY } = transform.decompose();
      veil.style.width = `${node.width() * Math.abs(scaleX)}px`;
      veil.style.height = `${node.height() * Math.abs(scaleY)}px`;
      veil.style.transform = `translate(${canvas.left - origin.left + x}px, ${canvas.top - origin.top + y}px) rotate(${rotation}deg)`;
    };
    place();

    return () => {
      cancelAnimationFrame(frame);
      const node = instance.getStage().findOne(`#${nodeId}`);
      if (!isCopy) node?.listening(!node.getAttrs().locked);
    };
  }, [instance, nodeId, isCopy]);

  return (
    <div
      ref={ref}
      className="absolute left-0 top-0 flex origin-top-left items-center justify-center overflow-hidden bg-white/45 outline outline-1 outline-[#0d99ff]"
    >
      {job.copy?.src && (
        <img
          src={job.copy.src}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover"
        />
      )}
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
        <span className="truncate">{label}</span>
      </div>
    </div>
  );
};

export function ImageProcessingOverlay() {
  const jobs = useProcessingImages((state) => state.jobs);
  useBlockImages(Object.values(jobs));

  return (
    <output className="pointer-events-none absolute inset-0 overflow-hidden">
      <style>{`
        @keyframes image-processing-sweep {
          from { transform: translateX(-100%); }
          to { transform: translateX(200%); }
        }
        .image-processing-sweep {
          animation: image-processing-sweep 1.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
      `}</style>
      {Object.entries(jobs).map(([key, job]) => (
        <ProcessingVeil key={key} job={job} />
      ))}
    </output>
  );
}
