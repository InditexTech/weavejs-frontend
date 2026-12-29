// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { LoaderCircle } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import {
  useProcessingImages,
  type ProcessingJob,
} from "../hooks/use-processing-images";
import { COPY_GAP } from "@/lib/image-adjustments/copy";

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

    return () => cancelAnimationFrame(frame);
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
