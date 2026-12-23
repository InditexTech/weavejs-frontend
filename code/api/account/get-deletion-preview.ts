// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type OwnedRoom = { roomId: string; name: string };

/** What deleting the account would delete: the rooms the user owns. */
export type DeletionPreview = { count: number; rooms: OwnedRoom[] };

/** Next to the legal endpoints: it must work while a re-acceptance is pending. */
export const deletionPreviewUrl = () =>
  `${import.meta.env.VITE_APP_HOST}/weavebff/api/legal/account-deletion/preview`;

/** The backend refused the request. */
export class DeletionPreviewError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`The account deletion preview failed (${status})`);
    this.name = "DeletionPreviewError";
    this.status = status;
  }
}

/** Keeps only what is a room, so nothing else gets into the state. */
export const toPreview = (body: unknown): DeletionPreview => {
  const value = (body ?? {}) as { rooms?: unknown };
  const rooms = Array.isArray(value.rooms)
    ? value.rooms.flatMap((entry) => {
        const { roomId, name } = (entry ?? {}) as Record<string, unknown>;
        return typeof roomId === "string" && typeof name === "string"
          ? [{ roomId, name }]
          : [];
      })
    : [];
  return { count: rooms.length, rooms };
};

export const getDeletionPreview = async (): Promise<DeletionPreview> => {
  const response = await fetch(deletionPreviewUrl(), {
    credentials: "include",
  });
  if (!response.ok) throw new DeletionPreviewError(response.status);
  return toPreview(await response.json());
};
