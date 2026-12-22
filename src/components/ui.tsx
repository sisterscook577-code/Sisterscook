import type { ReactNode } from "react";

export const boutonPlein =
  "inline-flex items-center justify-center gap-2 rounded-full bg-taupe px-7 py-3.5 text-sm font-normal uppercase tracking-[0.16em] text-ivoire transition-colors hover:bg-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-or disabled:cursor-not-allowed disabled:opacity-50";

export const boutonContour =
  "inline-flex items-center justify-center gap-2 rounded-full border border-taupe/40 px-7 py-3.5 text-sm font-normal uppercase tracking-[0.16em] text-taupe transition-colors hover:border-taupe hover:bg-creme focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-or";

/** Petit titre en capitales encadré de filets, comme sur les menus Sisterscook. */
export function Etiquette({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`}>
      <span className="h-px w-10 bg-or/60 sm:w-16" aria-hidden="true" />
      <span className="text-xs font-normal uppercase tracking-[0.3em] text-or-fonce sm:text-[13px]">{children}</span>
      <span className="h-px w-10 bg-or/60 sm:w-16" aria-hidden="true" />
    </div>
  );
}

export function TitreSection({
  etiquette,
  titre,
  intro,
}: {
  etiquette?: string;
  titre: ReactNode;
  intro?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {etiquette && <Etiquette>{etiquette}</Etiquette>}
      <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-encre sm:text-5xl">{titre}</h2>
      {intro && <p className="mt-4 text-doux">{intro}</p>}
    </div>
  );
}

/** Mot-symbole « Sisters cook » inspiré des visuels de la marque. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-block leading-none ${className}`}>
      <span className="font-serif font-medium tracking-tight text-taupe">Sisters</span>
      <span className="absolute -bottom-[0.32em] right-[-0.55em] font-script text-[0.72em] text-or-fonce">cook</span>
    </span>
  );
}
