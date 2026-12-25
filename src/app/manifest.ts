import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "iPad panel",
    short_name: "Panel",
    start_url: "/",
    display: "fullscreen",
    orientation: "landscape",
    background_color: "#f1f0ea",
    theme_color: "#f1f0ea",
  };
}
