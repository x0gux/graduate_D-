import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  compiler: {
    styledComponents: true,
  },
  turbopack: {
    rules: {
      // 욕설 검사용 금칙어 데이터(src/lib/slang.csv)를 문자열로 그대로 임포트한다
      "**/slang.csv": {
        type: "raw",
      },
    },
  },
};

export default nextConfig;
