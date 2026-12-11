import { manifestResponse, appManifest } from "@/lib/manifest";

export function GET() {
  return manifestResponse(
    appManifest({ id: "/barista", name: "WinkCard · Equipo", shortName: "WinkCard Equipo", startUrl: "/barista" }),
  );
}
