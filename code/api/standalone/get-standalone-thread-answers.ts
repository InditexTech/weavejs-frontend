// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const getStandaloneThreadAnswers = async (
  instanceId: string,
  imageId: string,
  threadId: string,
  paginated: boolean,
  offset: number = 0,
  limit: number = 20,
) => {
  const apiEndpoint = import.meta.env.VITE_API_ENDPOINT;
  const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;

  const endpoint = `${apiEndpoint}/${hubName}/standalone/${instanceId}/images/${imageId}/threads/${threadId}/answers?offset=${offset}&limit=${limit}&paginated=${paginated}`;

  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`Error getting the thread answers: ${response.statusText}`);
  }
  const data = await response.json();
  return data;
};
