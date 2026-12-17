import { createClient } from "@/lib/supabase/client";
import { prepareLogo, type LogoFit } from "@/lib/image";

/** Sube el logo al bucket público `logos/<negocio>/` y devuelve su URL pública. */
export async function uploadLogo(businessId: string, file: File, fit: LogoFit): Promise<string> {
  const { blob, ext } = await prepareLogo(file, fit);
  const supabase = createClient();
  const path = `${businessId}/logo-${Date.now()}.${ext}`;
  const up = await supabase.storage.from("logos").upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (up.error) throw new Error("No se pudo subir la imagen. Revisa tu conexión e inténtalo de nuevo.");
  return supabase.storage.from("logos").getPublicUrl(path).data.publicUrl;
}

/** Borra del bucket un logo anterior (si es nuestro). Si falla no pasa nada: solo queda un archivo huérfano. */
export async function deleteLogoFile(url: string | null | undefined): Promise<void> {
  const marker = "/storage/v1/object/public/logos/";
  const i = url?.indexOf(marker) ?? -1;
  if (!url || i < 0) return;
  const path = decodeURIComponent(url.slice(i + marker.length).split("?")[0]);
  await createClient()
    .storage.from("logos")
    .remove([path])
    .catch(() => undefined);
}
