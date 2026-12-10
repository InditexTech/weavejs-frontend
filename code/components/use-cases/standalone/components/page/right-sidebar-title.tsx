// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useStandaloneUseCase } from "../../store/store";

const TITLES = {
  comments: "Comments",
  measures: "Measures",
};

/** The name of the panel that is open; the tabs of the strip are what changes it. */
export const RightSidebarTitle = () => {
  const activeSidebar = useStandaloneUseCase((state) => state.sidebar.active);

  return (
    <div className="font-inter text-[13px] font-normal text-[#1a1a1a]">
      {TITLES[activeSidebar === "measures" ? "measures" : "comments"]}
    </div>
  );
};
