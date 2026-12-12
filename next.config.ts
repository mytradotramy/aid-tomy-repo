import type { NextConfig } from "next";

// `npm run export` → thư mục `demo/` mở offline bằng bấm đúp index.html.
// Static export không hỗ trợ cacheComponents/partialPrefetching nên chỉ bật chúng khi chạy bình thường.
const isExport = process.env.EXPORT === "1";

const nextConfig: NextConfig = isExport
  ? { output: "export", distDir: "demo", assetPrefix: "." }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      // Không tự sinh AGENTS.md
      agentRules: false,
      experimental: { agentUpgrade: false },
    };

export default nextConfig;
