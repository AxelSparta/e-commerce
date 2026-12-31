import type { NextConfig } from "next";

const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME;
const appUrl = process.env.NEXT_PUBLIC_APP_URL;

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  cacheComponents: true,
  // Que `next dev` no agregue sus bloques a AGENTS.md: ese archivo es nuestro.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // `next dev` bloquea otros dominios y la página queda sin interactividad:
  // hay que habilitar el del túnel (ngrok). No afecta a producción.
  allowedDevOrigins: appUrl ? [new URL(appUrl).hostname] : [],
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      // Sólo las imágenes de nuestra cuenta, no las de cualquier otra.
      ...(cloudinaryCloudName
        ? [
            {
              protocol: "https" as const,
              hostname: "res.cloudinary.com",
              pathname: `/${cloudinaryCloudName}/**`,
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
