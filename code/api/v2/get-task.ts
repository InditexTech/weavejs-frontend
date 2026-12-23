// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const getTask = async (roomId: string, jobId: string) => {
  const apiEndpoint = import.meta.env.VITE_API_V2_ENDPOINT;
  const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;

  const endpoint = `${apiEndpoint}/${hubName}/rooms/${roomId}/tasks/${jobId}`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`Task request failed with status ${response.status}`);
  }

  const data = await response.json();
  return data.task as {
    status: "created" | "active" | "completed" | "failed";
    metadata: { newImageId?: string };
  };
};
