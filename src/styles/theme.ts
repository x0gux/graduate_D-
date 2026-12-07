export const theme = {
  colors: {
    bg: "#0e0f13",
    surface: "#16171b",
    surface2: "#16171c",
    surface3: "#202020",
    border: "#2d2e32",
    border2: "#2e2f34",
    line: "rgba(255, 255, 255, 0.12)",
    glass: "rgba(22, 23, 28, 0.94)",
    accent: "#fa8e3b",
    accentStrong: "#ff7700",
    accentSoft: "#ffb277",
    pink: "#ff5e7a",
    text: "#ffffff",
    text70: "rgba(255, 255, 255, 0.7)",
    text55: "rgba(255, 255, 255, 0.55)",
    muted: "#b8b8b8",
    muted2: "#969696",
    muted3: "#6b7280",
    empty: "#616161",
    sub: "#676767",
    subtitle: "#a4a4a4",
  },
  fonts: {
    body: '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    display:
      'var(--font-okdandan), "Pretendard Variable", "Pretendard", sans-serif',
  },
} as const;

export type AppTheme = typeof theme;
