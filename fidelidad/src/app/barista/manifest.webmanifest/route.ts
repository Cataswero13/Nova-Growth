import { manifestResponse, sellitoManifest } from "@/lib/manifest";

export function GET() {
  return manifestResponse(
    sellitoManifest({ id: "/barista", name: "Sellito · Barista", shortName: "Barista", startUrl: "/barista" }),
  );
}
