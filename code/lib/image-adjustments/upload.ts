// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { postImage } from "@/api/v2/post-image";
import type { UploadAdjustedImage } from "./adjustments";

export const uploadTo =
  (room: string): UploadAdjustedImage =>
  async (imageId, file, parentImageId) => {
    // an image brought from another room, or whose original was deleted, has no
    // parent here: it is then uploaded as an image of its own
    const data = await postImage(room, imageId, file, parentImageId).catch(
      (error) => {
        if (!parentImageId || error.cause !== 400) throw error;
        return postImage(room, imageId, file);
      },
    );
    const uploadedId = data.image.imageId;

    return {
      imageId: uploadedId,
      imageURL: `${import.meta.env.VITE_API_V2_ENDPOINT}/weavejs/rooms/${data.image.roomId}/images/${uploadedId}`,
    };
  };
