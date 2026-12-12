import type { NextConfig } from "next";

const esDesarrollo = process.env.NODE_ENV === "development";

// Content Security Policy: le dice al navegador de dónde puede cargar cosas esta página.
// Si alguien lograra meter un <script> de otro sitio, el navegador no lo ejecuta (OWASP A03, XSS).
// Basada en la guía oficial de Next.js ("Without Nonces").
const politicaContenido = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data:;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  ${esDesarrollo ? "" : "upgrade-insecure-requests;"}
`
  .replace(/\s{2,}/g, " ")
  .trim();

const nextConfig: NextConfig = {
  // No anunciar "X-Powered-By: Next.js": no hay que darle pistas a un atacante.
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: politicaContenido },
          // Solo HTTPS durante 2 años, también en subdominios (lo aplica el navegador).
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          // Nadie puede meter el sitio dentro de un <iframe> (clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          // El navegador no adivina tipos de archivo.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Al salir a otro sitio, solo se manda el dominio, no la dirección completa.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // El sistema no usa cámara, micrófono ni ubicación.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;