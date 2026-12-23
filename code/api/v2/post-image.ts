// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const postImage = async (
  roomId: string,
  imageId: string,
  file: File,
  parentImageId?: string,
) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("imageId", imageId);
  if (parentImageId) {
    formData.append("parentImageId", parentImageId);
  }

  const apiEndpoint = import.meta.env.VITE_API_V2_ENDPOINT;
  const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;

  const endpoint = `${apiEndpoint}/${hubName}/rooms/${roomId}/images`;
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Image upload failed with status ${response.status}`, {
      cause: response.status,
    });
  }

  const data = await response.json();

  return data;
};
