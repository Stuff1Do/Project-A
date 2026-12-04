import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
images:{
  remotePatterns:[{
      hostname:"lh3.googleusercontent.com",
      protocol: "https",
  },{
    hostname:"avatars.githubusercontent.com",
      protocol: "https",
  }]
},

  experimental: {
    agentFeedback: true,
  },
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
