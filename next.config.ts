import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
   // Fotos de productos (1 MB) y capturas de SINPE (2 MB), mas el resto del formulario.
      bodySizeLimit: "3mb",
    },
  },
};

export default nextConfig;