import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Las fotos de productos pesan hasta 1 MB; el formulario completo necesita un poco más.
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;