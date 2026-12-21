/**
 * Réduit une photo côté navigateur (max 1600 px, JPEG) pour que l'envoi
 * reste léger, même depuis un téléphone.
 */
export async function compresserPhoto(fichier: File, max = 1600, qualite = 0.82): Promise<File> {
  if (!fichier.type.startsWith("image/") || fichier.type === "image/gif") return fichier;
  try {
    const bitmap = await createImageBitmap(fichier);
    const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * ratio);
    const h = Math.round(bitmap.height * ratio);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", qualite));
    if (!blob || blob.size >= fichier.size) return fichier;
    const nom = fichier.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], nom, { type: "image/jpeg" });
  } catch {
    return fichier;
  }
}
