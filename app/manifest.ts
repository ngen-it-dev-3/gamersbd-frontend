import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GamersBD - Your Ultimate Gaming Destination",
    short_name: "GBD",
    description:
      "Your ultimate destination for gaming products, accessories, and collectibles in Bangladesh",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#191919",
    icons: [
      {
        src: "/favicon.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
