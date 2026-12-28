import type { ReactNode } from "react";

/** Ett avsnitt på en sida: används både av innehållsrutan och bannern. */
export interface SectionInfo {
  id: string;
  title: string;
  text: string;
  image: string;
}

export const goTo = (id: string) => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
};

export const goToTop = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
};

/* ---------- Introduktion med snabblänkar ---------- */

export function PageIntro({
  title,
  text,
  sections,
}: {
  title: string;
  text: string;
  sections: readonly SectionInfo[];
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 sm:p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white/90">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">{text}</p>

      <nav
        aria-label="Hoppa till avsnitt"
        className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(s.id)}
            className="rounded-sm border-l-2 border-gray-200 py-1 pl-3 text-left transition-colors hover:border-green-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 dark:border-gray-700 dark:hover:border-green-400"
          >
            <span className="block text-sm font-semibold text-gray-900 dark:text-white/90">
              {s.title}
            </span>
            <span className="mt-0.5 block text-xs text-gray-600 dark:text-gray-400">
              {s.text}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ---------- Avsnitt med bildbanner ---------- */

export function SectionBlock({
  id,
  title,
  text,
  image,
  children,
}: SectionInfo & { children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4" aria-labelledby={`${id}-title`}>
      <header
        className="relative overflow-hidden rounded-2xl bg-cover bg-center px-6 py-8 sm:px-8 sm:py-12"
        style={{ backgroundImage: `url(${image})` }}
      >
        {/* Mörk toning så vit text alltid går att läsa */}
        <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/10" />

        <div className="relative max-w-xl">
          <h2
            id={`${id}-title`}
            className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-1.5 text-sm text-white/90 sm:text-base">{text}</p>
        </div>
      </header>

      <div className="space-y-6">{children}</div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={goToTop}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5 text-sm text-gray-700 backdrop-blur-sm transition-colors hover:bg-white hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 dark:bg-gray-900/70 dark:text-gray-300 dark:hover:bg-gray-900 dark:hover:text-green-400"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M5 12l5-5 5 5" />
          </svg>
          Till toppen
        </button>
      </div>
    </section>
  );
}
