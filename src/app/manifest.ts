import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NB Hunter — Tools, Notes & Community",
    short_name: "NB Hunter",
    description: "Free student tools, academic notes, videos, documents and a community chat. Cox's Bazar, Bangladesh.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#eef0fb",
    theme_color: "#5b46f5",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
