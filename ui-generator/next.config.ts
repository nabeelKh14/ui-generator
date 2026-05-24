import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  // DO NOT TRANSPILE THREE.JS! This is what's causing the memory crash.
  // Leave three in node_modules as pre-built binary.
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "react-native$": "react-native-web",
    };

    // Disable minification entirely in dev for instant startup
    if (config.optimization) {
      config.optimization.minimize = false;
    }

    return config;
  },
};

export default nextConfig;
