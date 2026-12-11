import type { MetadataRoute } from "next";
import { appManifest } from "@/lib/manifest";

/** Manifest general (panel del dueño). La tarjeta y el modo barista tienen el suyo. */
export default function manifest(): MetadataRoute.Manifest {
  return appManifest({ id: "/panel", name: "WinkCard", shortName: "WinkCard", startUrl: "/panel" });
}
