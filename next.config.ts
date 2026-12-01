import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Em `npm run dev`, o Next 16 bloqueia o JS de desenvolvimento para quem não abre por localhost.
  // Libera a rede local para testar no celular (http://192.168.x.x:3000). Não afeta o build.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "127.0.0.1"],
};

export default nextConfig;
