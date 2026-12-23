// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";

export type ProcessingJob = {
  /** The image; for a copy still to be made, the image it comes from. */
  nodeId: string;
  label: string;
  /** Drawn beside the image; `src` is the result so far. */
  copy?: { src?: string };
};

/** Images being worked on for this user, to draw their progress. */
export const useProcessingImages = create<{
  jobs: Record<string, ProcessingJob>;
  start: (key: string, job: ProcessingJob) => boolean;
  update: (key: string, change: Partial<ProcessingJob>) => void;
  finish: (key: string) => void;
}>((set, get) => ({
  jobs: {},
  start: (key, job) => {
    if (get().jobs[key]) return false;
    set({ jobs: { ...get().jobs, [key]: job } });
    return true;
  },
  update: (key, change) => {
    const job = get().jobs[key];
    if (job) set({ jobs: { ...get().jobs, [key]: { ...job, ...change } } });
  },
  finish: (key) => {
    const jobs = { ...get().jobs };
    delete jobs[key];
    set({ jobs });
  },
}));
