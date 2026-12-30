// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  mergeExceptArrays,
  type WeaveStageGridSpacingMode,
  type WeaveStageGridType,
} from "@inditextech/weave-sdk";
import { BACKGROUND_COLOR, BackgroundColor, LayoutMode } from "@/store/store";

type WeaveSessionConfig = {
  layoutMode: LayoutMode;
  minimalUi?: boolean;
  ai: {
    prompt: {
      /** The prompt of the AI chat starts hidden, until it is asked for. */
      hidden: boolean;
    };
  };
  ui: {
    usersPointers: {
      visible: boolean;
    };
    comments: {
      visible: boolean;
    };
    referenceArea: {
      visible: boolean;
    };
    diagnostics: {
      visible: boolean;
    };
    rulers: {
      visible: boolean;
    };
    staticGuides: {
      always: boolean;
    };
    guides: {
      visible: boolean;
      locked: boolean;
    };
  };
  grid: {
    enabled: boolean;
    type: WeaveStageGridType;
    dotsKind: "square" | "circle";
    spacingMode: WeaveStageGridSpacingMode;
    size: number;
  };
  backgroundColor: BackgroundColor;
};

const defaultSessionConfig: WeaveSessionConfig = {
  layoutMode: "docked",
  minimalUi: false,
  ai: {
    prompt: {
      hidden: true,
    },
  },
  ui: {
    usersPointers: {
      visible: true,
    },
    comments: {
      visible: true,
    },
    referenceArea: {
      visible: true,
    },
    diagnostics: {
      visible: false,
    },
    rulers: {
      visible: true,
    },
    staticGuides: {
      always: true,
    },
    guides: {
      visible: true,
      locked: false,
    },
  },
  grid: {
    enabled: false,
    type: "lines",
    dotsKind: "circle",
    spacingMode: "adaptive",
    size: 20,
  },
  backgroundColor: BACKGROUND_COLOR.GRAY,
};

export const getSessionConfig = (room: string): WeaveSessionConfig => {
  const configJson = localStorage.getItem(`weave.js_${room}_config`);

  if (!configJson) {
    // A copy: what a room changes must not be what the next one starts from.
    return mergeExceptArrays(defaultSessionConfig, {});
  }

  const finalConfigJson = mergeExceptArrays(
    defaultSessionConfig,
    configJson ? JSON.parse(configJson) : {},
  );

  return finalConfigJson;
};

export const setSessionConfig = (room: string, config: WeaveSessionConfig) => {
  localStorage.setItem(`weave.js_${room}_config`, JSON.stringify(config));
};
