import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Mood Era",
    short_name: "The Mood Era",
    description: "Clothes for every version of you.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#941F35",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
