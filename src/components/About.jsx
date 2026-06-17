import { useState } from "react";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

const education = [
  {
    period: "2025 - 2028",
    title: "BUT Génie Électrique et Informatique Industrielle",
    place: "IUT de Bordeaux - Site de Gradignan",
    description:
      "Une formation concrète qui me permet de développer mes compétences en électronique, énergie, automatisme et informatique industrielle.",
  },
  {
    period: "2025",
    title: "Baccalauréat général",
    place: "Lycée Sud-Médoc La Boétie",
    description:
      "Spécialités mathématiques et physique-chimie, choisies pour approfondir mon intérêt pour les sciences et préparer la poursuite de mes études en GEII.",
  },
];

const interests = [
  {
    id: "football",
    title: "Football",
    summary: "Une passion suivie au quotidien",
    description:
      "Je suis régulièrement les grands championnats et les compétitions européennes. Je suis également supporter des Girondins de Bordeaux, un club auquel je reste attaché.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
        <path
          d="m12 3 4.2 3.1-1.6 5H9.4l-1.6-5L12 3Zm-2.6 8.1-3.9 2.8 1.6 4.9h5.1l1.6-4.9-4.4-2.8Zm5.2 0 3.9 2.8-1.6 4.9h-4.7"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    id: "voyages",
    title: "Voyages",
    summary: "Découvrir de nouveaux paysages et cultures",
    description:
      "J'ai eu l'occasion de voyager en Guadeloupe, en Islande, au Royaume-Uni, en Grèce, en Croatie, en Italie, en Corse et en Espagne. Ces expériences nourrissent ma curiosité et mon ouverture sur d'autres cultures.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
        <path
          d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.5"
        />
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  {
    id: "aeronautique",
    title: "Aéronautique",
    summary: "Un secteur au croisement de mes intérêts",
    description:
      "L'aéronautique m'intéresse autant pour ses innovations que pour son lien direct avec le GEII : électronique embarquée, capteurs, systèmes de commande, énergie électrique et fiabilité des équipements.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
        <path
          d="m3 15 7.2-3.2V5.5c0-1.4.8-2.5 1.8-2.5s1.8 1.1 1.8 2.5v6.3L21 15v1.7l-7.2-1.4v3.2l2.2 1.3V21l-4-1-4 1v-1.2l2.2-1.3v-3.2L3 16.7V15Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
];

export default function About() {
  const [openInterest, setOpenInterest] = useState(null);

  return (
    <section id="apropos" className="section-shell bg-radial-soft">
      <SectionHeader eyebrow="À propos" title="Qui suis-je ?">
        Mon parcours, ma formation et ce qui m'a conduit vers le génie
        électrique et l'informatique industrielle.
      </SectionHeader>

      <div className="mx-auto mt-14 grid max-w-7xl gap-5 px-5 sm:px-8 lg:grid-cols-[0.92fr_1.08fr]">
        <Reveal>
          <article className="h-full rounded-lg border border-white/10 bg-ink/[0.72] p-7 shadow-premium backdrop-blur-xl sm:p-9">
            <span className="inline-flex rounded-full border border-electric/30 bg-electric/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-electric">
              Étudiant en BUT GEII
            </span>

            <h3 className="mt-6 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Loann Gerbore
            </h3>

            <div className="mt-5 space-y-4 text-base leading-8 text-white/[0.68]">
              <p>
                Je suis actuellement étudiant en BUT Génie Électrique et
                Informatique Industrielle à l'IUT de Bordeaux, sur le site de
                Gradignan.
              </p>
              <p>
                Attiré par l'électronique, l'énergie et les systèmes
                industriels, j'aime comprendre le fonctionnement d'un système
                puis transformer les connaissances acquises en réalisations
                concrètes.
              </p>
              <p>
                Les projets menés durant ma formation me permettent de
                progresser aussi bien dans la conception et la programmation
                que dans le travail en équipe et la présentation de solutions
                techniques.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {["Électronique", "Énergie", "Systèmes embarqués"].map(
                (interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-sm text-white/[0.62]"
                  >
                    {interest}
                  </span>
                ),
              )}
            </div>
          </article>
        </Reveal>

        <Reveal delay={120}>
          <article className="flex h-full flex-col rounded-lg border border-white/10 bg-white/[0.05] p-7 sm:p-9">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-champagne">
              Mon parcours scolaire
            </p>

            <div className="mt-8 space-y-8">
              {education.map((step, index) => (
                <div key={step.title} className="relative pl-8">
                  {index < education.length - 1 && (
                    <span className="absolute left-[0.3rem] top-4 h-[calc(100%+2rem)] w-px bg-gradient-to-b from-electric/70 to-white/10" />
                  )}
                  <span className="absolute left-0 top-2 h-2.5 w-2.5 rounded-full bg-electric shadow-[0_0_18px_rgba(83,215,255,0.6)]" />

                  <p className="text-sm font-semibold text-electric/80">
                    {step.period}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-white/[0.52]">
                    {step.place}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-white/[0.62]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-10">
              <div className="flex flex-col gap-5 rounded-lg border border-electric/30 bg-electric/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-electric/80">
                    Mon CV
                  </p>
                  <p className="mt-2 text-sm leading-6 text-white/[0.58]">
                    Retrouvez ma formation, mes compétences et mes expériences
                    dans un document complet.
                  </p>
                </div>

                <a
                  href="/CV-Loann-Gerbore.pdf"
                  download="CV-Loann-Gerbore.pdf"
                  className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full border border-electric/50 bg-electric/10 px-5 py-3 text-sm font-semibold text-electric transition hover:-translate-y-1 hover:bg-electric/[0.15] hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-electric/70"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-5 w-5"
                  >
                    <path
                      d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.7"
                    />
                  </svg>
                  Télécharger
                </a>
              </div>
            </div>
          </article>
        </Reveal>
      </div>

      <Reveal
        delay={180}
        className="mx-auto mt-5 max-w-7xl px-5 sm:px-8"
      >
        <div className="rounded-lg border border-white/10 bg-white/[0.025] p-7 shadow-premium backdrop-blur-xl sm:p-9">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-champagne">
              En dehors de mes études
            </p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Mes centres d'intérêt
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/[0.58]">
              Trois domaines qui nourrissent ma curiosité, mon ouverture et mon
              intérêt pour les environnements techniques.
            </p>
          </div>

          <div className="mt-8 grid items-start gap-4 lg:grid-cols-3">
            {interests.map((interest) => {
              const isOpen = openInterest === interest.id;

              return (
                <article
                  key={interest.id}
                  className={`rounded-lg border transition duration-300 ${
                    isOpen
                      ? "border-electric/50 bg-electric/[0.06] shadow-glow"
                      : "border-white/10 bg-white/[0.05] hover:border-electric/30 hover:bg-white/[0.07]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenInterest((current) =>
                        current === interest.id ? null : interest.id,
                      )
                    }
                    className="flex min-h-[7.5rem] w-full items-center gap-4 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-electric/70"
                    aria-expanded={isOpen}
                    aria-controls={`interest-${interest.id}`}
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-electric/30 bg-electric/10 text-electric">
                      {interest.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-semibold text-white">
                        {interest.title}
                      </span>
                      <span className="mt-1 block text-sm leading-6 text-white/[0.5]">
                        {interest.summary}
                      </span>
                    </span>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-lg text-white transition duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </button>

                  <div
                    id={`interest-${interest.id}`}
                    className={`grid transition-all duration-500 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="mx-5 border-t border-white/10 pb-5 pt-4 text-sm leading-7 text-white/[0.65]">
                        {interest.description}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
