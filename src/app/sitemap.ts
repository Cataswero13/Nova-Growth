import type { MetadataRoute } from "next";
import { site } from "@/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/aviso-de-privacidad`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/terminos`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
