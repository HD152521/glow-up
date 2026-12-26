export const dynamic = "force-static";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "다시, 나 · 이별 후 글로우업 다이어리",
    short_name: "다시, 나",
    description: "매일 작은 미션으로 천천히 글로우업하는 이별 회복 다이어리.",
    lang: "ko",
    start_url: "/",
    display: "standalone",
    background_color: "#faf6f5",
    theme_color: "#faf6f5",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
