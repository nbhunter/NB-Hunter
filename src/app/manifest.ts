import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NB Hunter — Academics, Work & Studio",
    short_name: "NB Hunter",
    description: "Academic record, projects, writing and a company in the making. Cox's Bazar, Bangladesh.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f1ece1",
    theme_color: "#14130f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
