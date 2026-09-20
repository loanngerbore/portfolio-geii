import { useEffect, useState } from "react";
import { competencyFamilies } from "../data/portfolio";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export default function Skills() {
  const [activeCompetency, setActiveCompetency] = useState(null);

  useEffect(() => {
    const handleCompetencyOpen = (event) => {
      const code = event.detail?.code;
      const family = competencyFamilies.find((item) =>
        item.competencies.some((competency) => competency.code === code),
      );
      const competency = family?.competencies.find(
        (item) => item.code === code,
      );

      if (!competency) return;

      document
        .getElementById("competences")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCompetency({ ...competency, family: family.title });
    };

    window.addEventListener(
      "portfolio:open-competency",
      handleCompetencyOpen,
    );

    return () =>
      window.removeEventListener(
        "portfolio:open-competency",
        handleCompetencyOpen,
      );
  }, []);

  useEffect(() => {
    if (!activeCompetency) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setActiveCompetency(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeCompetency]);

  return (
    <section id="competences" className="section-shell">
      <SectionHeader eyebrow="Référentiel BUT GEII" title="Mes compétences">
        En deuxième année de BUT GEII, parcours Électricité et Maîtrise de
        l&apos;Énergie, je poursuis le développement des compétences Concevoir,
        Vérifier et Manager, tout en abordant désormais Maintenir et Installer.
      </SectionHeader>

      <div className="mx-auto mt-14 max-w-7xl space-y-5 px-5 sm:px-8">
        {competencyFamilies.map((family, index) => (
          <Reveal key={family.id} delay={index * 100}>
            <article className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] shadow-premium backdrop-blur-xl lg:grid lg:grid-cols-[0.72fr_2fr]">
              <div className="border-b border-white/10 p-6 lg:border-b-0 lg:border-r lg:p-7">
                <div className="flex items-center justify-between gap-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-electric/75">
                      Compétence
                    </p>
                    <h3 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                      {family.title}
                    </h3>
                  </div>
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-electric/30 bg-electric/10 text-xl font-semibold text-electric">
                    {family.code}
                  </span>
                </div>
                <p className="mt-5 text-sm leading-7 text-white/[0.58]">
                  {family.description}
                </p>
              </div>

              <div
                className={`grid gap-3 p-4 sm:p-5 md:grid-cols-2 ${
                  family.competencies.length === 3 ? "xl:grid-cols-3" : ""
                }`}
              >
                {family.competencies.map((competency) => (
                  <button
                    key={competency.code}
                    type="button"
                    onClick={() =>
                      setActiveCompetency({ ...competency, family: family.title })
                    }
                    className="group flex w-full items-center gap-4 rounded-lg border border-white/10 bg-ink/35 p-4 text-left transition duration-300 hover:-translate-y-1 hover:border-electric/40 hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-electric/60"
                    aria-label={`Découvrir la sous-compétence ${competency.code}`}
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded border border-electric/30 bg-electric/10 text-sm font-semibold text-electric">
                      {competency.code}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-5 text-white">
                        {competency.title}
                      </span>
                      <span className="mt-1 block text-xs text-white/[0.42]">
                        Voir la preuve dans un projet
                      </span>
                    </span>
                    <span className="text-lg text-electric transition group-hover:translate-x-1">
                      -&gt;
                    </span>
                  </button>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal delay={260}>
        <div className="mx-auto mt-6 max-w-7xl px-5 sm:px-8">
          <p className="rounded-lg border border-white/10 bg-white/[0.035] px-5 py-4 text-sm leading-6 text-white/50">
            Périmètre actuel : les preuves présentées portent encore
            principalement sur les compétences développées en BUT1. En BUT2,
            mon parcours EME me permet désormais de travailler les compétences
            Maintenir et Installer. Leurs sous-compétences seront ajoutées
            progressivement, à mesure que de nouveaux projets permettront de les
            illustrer concrètement.
          </p>
        </div>
      </Reveal>

      {activeCompetency && (
        <CompetencyModal
          competency={activeCompetency}
          onClose={() => setActiveCompetency(null)}
        />
      )}
    </section>
  );
}

function CompetencyModal({ competency, onClose }) {
  const { evidence } = competency;

  const openProjectEvidence = () => {
    onClose();
    window.dispatchEvent(
      new CustomEvent("portfolio:open-project-evidence", {
        detail: {
          projectTitle: evidence.projectTitle,
          sectionTitle: evidence.sectionTitle,
        },
      }),
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-ink/88 px-4 py-6 backdrop-blur-xl sm:px-8 sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-labelledby="competency-detail-title"
    >
      <button
        type="button"
        className="fixed inset-0 h-full w-full cursor-default"
        onClick={onClose}
        aria-label="Fermer le détail de la compétence"
      />

      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-lg border border-white/10 bg-graphite/80 shadow-premium">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/80 to-transparent" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-white/70 transition hover:border-electric/50 hover:text-white focus:outline-none focus:ring-2 focus:ring-electric/60"
        >
          Fermer
        </button>

        <div className="px-5 pb-7 pt-16 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded border border-electric/40 bg-electric/10 px-3 py-1.5 text-sm font-semibold text-electric">
              {competency.code}
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">
              {competency.family}
            </span>
          </div>
          <h2
            id="competency-detail-title"
            className="mt-5 max-w-4xl text-3xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            {competency.title}
          </h2>
          <p className="mt-4 max-w-4xl text-lg leading-8 text-white/68">
            {competency.label}
          </p>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric/75">
                Ce que cela signifie
              </p>
              <p className="mt-4 text-sm leading-7 text-white/64">
                {competency.description}
              </p>
            </section>
            <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric/75">
                Mon niveau actuel
              </p>
              <p className="mt-4 text-lg font-medium text-white/82">
                {competency.level}
              </p>
            </section>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-7 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">
                Preuve principale
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-white">
                {evidence.projectTitle}
              </h3>
              <p className="mt-1 text-sm text-electric/75">
                {evidence.projectCategory} - Partie « {evidence.sectionTitle} »
              </p>
            </div>
          </div>

          <figure className="mt-6 overflow-hidden rounded-lg border border-white/10 bg-ink/45">
            <div className="flex h-64 items-center justify-center bg-white p-4 sm:h-80">
              <img
                src={evidence.image.src}
                alt={evidence.image.alt}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <figcaption className="border-t border-white/10 px-4 py-3 text-sm leading-6 text-white/64">
              {evidence.image.caption}
            </figcaption>
          </figure>

          <p className="mt-6 text-sm leading-7 text-white/68">
            {evidence.explanation}
          </p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {evidence.points.map((point) => (
              <li
                key={point}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-white/72"
              >
                {point}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={openProjectEvidence}
            className="mt-7 inline-flex items-center gap-3 rounded-lg border border-electric/40 bg-electric/10 px-5 py-3 text-sm font-semibold text-electric transition hover:border-electric/70 hover:bg-electric/[0.15] hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-electric/60"
          >
            Voir cette preuve dans le projet
            <span aria-hidden="true">-&gt;</span>
          </button>
        </div>
      </div>
    </div>
  );
}
