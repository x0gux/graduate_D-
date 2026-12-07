"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider } from "styled-components";
import { initAnalytics } from "@/lib/firebase";
import { DataProvider } from "@/lib/data";
import { SessionProvider } from "@/lib/session";
import { GlobalStyle } from "@/styles/GlobalStyle";
import { theme } from "@/styles/theme";
import { ToastProvider } from "./ToastProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    void initAnalytics();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <ToastProvider>
        <SessionProvider>
          <DataProvider>{children}</DataProvider>
        </SessionProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
