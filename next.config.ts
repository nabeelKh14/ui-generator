import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@google/genai"],
  turbopack: {
    resolveAlias: {
      "react-native": "react-native-web",
    },
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "@": path.resolve(__dirname, "./src"),
      "@/schemas": path.resolve(__dirname, "./src/schemas"),
      "@/components": path.resolve(__dirname, "./src/components"),
      "@/presets": path.resolve(__dirname, "./src/presets"),
      "@/registry": path.resolve(__dirname, "./src/registry"),
      "@/planner": path.resolve(__dirname, "./src/planner"),
      "@/data": path.resolve(__dirname, "./src/data"),
      "@/renderer": path.resolve(__dirname, "./src/renderer"),
      "@/styles": path.resolve(__dirname, "./src/styles"),
      "@/types": path.resolve(__dirname, "./src/types"),
      "react-native$": "react-native-web",
    };

    if (config.optimization) {
      config.optimization.minimize = false;
    }

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }

    return config;
  },
};

export default nextConfig;