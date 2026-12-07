import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppProviders } from "@/components/AppProviders";
import { AppShell } from "@/components/AppShell";
import { StyledComponentsRegistry } from "@/lib/StyledComponentsRegistry";

const okDanDan = localFont({
  src: "../../public/font/OkDanDan-Bold.ttf",
  variable: "--font-okdandan",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "졸업까지D- | 전국 학교 대항 졸업 추억 수집",
  description:
    "우리 학교의 졸업 추억을 모아 전국 랭킹을 올려보세요. 사진 한 장이 우리 학교의 기록이 됩니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0e0f13",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={okDanDan.variable}>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <StyledComponentsRegistry>
          <AppProviders>
            <AppShell>{children}</AppShell>
          </AppProviders>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
