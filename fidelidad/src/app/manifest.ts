import type { MetadataRoute } from "next";
import { sellitoManifest } from "@/lib/manifest";

/** Manifest general (panel del dueño). La tarjeta y el modo barista tienen el suyo. */
export default function manifest(): MetadataRoute.Manifest {
  return sellitoManifest({ id: "/panel", name: "Sellito", shortName: "Sellito", startUrl: "/panel" });
}
