"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { PhotoGalerie } from "@/lib/contenu";

export function Galerie({ categories, photos }: { categories: string[]; photos: PhotoGalerie[] }) {
  const [filtre, setFiltre] = useState<string | null>(null);
  const [ouverte, setOuverte] = useState<number | null>(null);
  const visibles = filtre ? photos.filter((p) => p.categorie === filtre) : photos;

  const fermer = useCallback(() => setOuverte(null), []);
  useEffect(() => {
    if (ouverte === null) return;
    const clavier = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
      if (e.key === "ArrowRight") setOuverte((i) => (i === null ? i : (i + 1) % visibles.length));
      if (e.key === "ArrowLeft") setOuverte((i) => (i === null ? i : (i - 1 + visibles.length) % visibles.length));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", clavier);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", clavier);
    };
  }, [ouverte, visibles.length, fermer]);

  return (
    <>
      <div role="group" aria-label="Filtrer les réalisations" className="-mx-4 mt-10 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {[null, ...categories].map((c) => {
          const actif = filtre === c;
          return (
            <button
              key={c ?? "toutes"}
              type="button"
              aria-pressed={actif}
              onClick={() => setFiltre(c)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm transition-colors ${
                actif ? "border-taupe bg-taupe text-ivoire" : "border-sable bg-white text-taupe hover:border-or"
              }`}
            >
              {c ?? "Toutes"}
            </button>
          );
        })}
      </div>

      {visibles.length ? (
        <div className="mt-8 columns-2 gap-3 sm:gap-4 md:columns-3">
          {visibles.map((p, i) => (
            <button
              key={p.image}
              type="button"
              onClick={() => setOuverte(i)}
              className="group mb-3 block w-full overflow-hidden rounded-2xl sm:mb-4"
              aria-label={`Agrandir : ${p.legende || p.categorie}`}
            >
              <Image
                src={p.image}
                alt={p.legende || p.categorie}
                width={1080}
                height={1920}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="mx-auto mt-10 max-w-lg rounded-[2rem] bg-creme px-6 py-12 text-center">
          <p className="font-serif text-2xl text-encre">Les photos arrivent bientôt.</p>
          <p className="mt-2 text-doux">En attendant, retrouvez nos dernières créations sur Instagram.</p>
        </div>
      )}

      {ouverte !== null && visibles[ouverte] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={visibles[ouverte].legende || visibles[ouverte].categorie}
          className="apparition fixed inset-0 z-50 flex items-center justify-center bg-encre/90 p-4"
          onClick={fermer}
        >
          <button type="button" autoFocus onClick={fermer} className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-ivoire/10 text-ivoire" aria-label="Fermer">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <figure className="relative h-[80vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <Image src={visibles[ouverte].image} alt={visibles[ouverte].legende || visibles[ouverte].categorie} fill sizes="100vw" className="object-contain" />
            {visibles[ouverte].legende && (
              <figcaption className="absolute inset-x-0 -bottom-8 text-center font-serif text-lg italic text-ivoire">{visibles[ouverte].legende}</figcaption>
            )}
          </figure>
        </div>
      )}
    </>
  );
}
