import Image from "next/image";

/**
 * Affiche une photo si elle est renseignée dans le contenu,
 * sinon un emplacement élégant en attendant la vraie photo.
 */
export function Photo({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (src) {
    return (
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
    );
  }
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_30%_20%,#fbf1ee_0%,#f3e9df_45%,#ece2d6_100%)] ${className}`}
      role="img"
      aria-label={`${alt} (photo à venir)`}
    >
      <Image src="/logo.jpg" alt="" width={96} height={96} className="size-16 rounded-full opacity-80 mix-blend-multiply sm:size-20" />
      <span className="px-4 text-center font-serif text-lg italic text-taupe/70">{alt}</span>
    </div>
  );
}
