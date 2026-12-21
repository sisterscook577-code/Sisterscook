"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LIENS = [
  { href: "/admin", label: "Commandes", icone: "M4 6h16M4 12h16M4 18h10" },
  { href: "/admin/calendrier", label: "Calendrier", icone: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4" },
  { href: "/admin/prix", label: "Prix", icone: "M12 3v18M16 7H10a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5H7" },
  { href: "/admin/reglages", label: "Réglages", icone: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2L10 21h4l.6-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" },
];

export function NavAdmin() {
  const chemin = usePathname();
  if (chemin.startsWith("/admin/connexion")) return null;
  const actif = (h: string) => (h === "/admin" ? chemin === "/admin" || chemin.startsWith("/admin/commande") : chemin.startsWith(h));
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-sable bg-ivoire/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <Image src="/logo.jpg" alt="" width={36} height={36} className="size-9 rounded-full" />
            <span className="font-serif text-lg uppercase tracking-[0.2em] text-taupe">Admin</span>
          </Link>
          <nav aria-label="Espace admin" className="hidden gap-6 sm:flex">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={actif(l.href) ? "page" : undefined} className={`text-sm uppercase tracking-[0.14em] ${actif(l.href) ? "text-encre" : "text-doux hover:text-encre"}`}>
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="text-xs text-doux hover:text-encre">Voir le site</Link>
        </div>
      </header>
      {/* Barre du bas sur téléphone, comme une appli */}
      <nav aria-label="Espace admin" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-sable bg-ivoire pb-[env(safe-area-inset-bottom)] sm:hidden">
        {LIENS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={actif(l.href) ? "page" : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${actif(l.href) ? "text-encre" : "text-doux"}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={l.icone} />
            </svg>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
