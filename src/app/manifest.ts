import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: İstanbul Boya Badana`,
    short_name: site.name,
    description: site.description,
    lang: "tr",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F5F0",
    theme_color: "#1F3FD1",
    icons: [
      { src: "/brand/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
