"use client";

import type { ReactNode } from "react";
import styled from "styled-components";

const AppFrame = styled.div`
  position: relative;
  width: 100%;
  min-width: 340px;
  height: 100dvh;
  background: ${({ theme }) => theme.colors.bg};
  overflow: clip;
  isolation: isolate;
`;

const HomeIndicator = styled.div`
  position: absolute;
  bottom: 10px;
  left: 50%;
  z-index: 60;
  width: 142px;
  height: 5px;
  border-radius: 99px;
  background: #fff;
  transform: translateX(-50%);
  pointer-events: none;
`;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AppFrame>
      {children}
      <HomeIndicator aria-hidden="true" />
    </AppFrame>
  );
}
