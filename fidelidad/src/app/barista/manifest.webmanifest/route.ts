import { manifestResponse, sellitoManifest } from "@/lib/manifest";

export function GET() {
  return manifestResponse(
    sellitoManifest({ id: "/barista", name: "Sellito · Equipo", shortName: "Sellito Equipo", startUrl: "/barista" }),
  );
}
