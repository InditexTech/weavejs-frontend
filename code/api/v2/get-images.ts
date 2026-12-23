// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const getImages = async (
  roomId: string,
  offset: number = 0,
  limit: number = 20,
  includeVersions: boolean = false,
) => {
  const apiEndpoint = import.meta.env.VITE_API_V2_ENDPOINT;
  const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;

  const endpoint = `${apiEndpoint}/${hubName}/rooms/${roomId}/images?offset=${offset}&limit=${limit}${includeVersions ? "&includeVersions=true" : ""}`;

  const response = await fetch(endpoint);
  const data = await response.json();
  return data;
};
