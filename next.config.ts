import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",

  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'mehra.liara.run' },
      { protocol: 'http', hostname: 'mehra.liara.run' },
      { protocol: 'https', hostname: 'sooremehr.ir' }
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  
};

export default nextConfig;
