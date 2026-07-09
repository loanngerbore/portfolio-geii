import { experiences } from "../data/portfolio";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export default function Experience() {
  return (
    <section id="experiences" className="section-shell">
      <SectionHeader eyebrow="Parcours" title="Expériences professionnelles">
        Des expériences variées qui m&apos;ont permis de développer mon sens du
        collectif, ma rigueur et ma capacité d&apos;adaptation.
      </SectionHeader>

      <div className="mx-auto mt-14 max-w-4xl px-5 sm:px-8">
        <div className="relative border-l border-white/10 pl-6 sm:pl-10">
          {experiences.map((experience, index) => (
            <Reveal
              key={`${experience.company}-${experience.period}`}
              delay={index * 110}
            >
              <article className="relative mb-8 rounded-lg border border-white/10 bg-white/[0.045] p-6 transition hover:border-electric/30 hover:bg-white/[0.065]">
                <span className="absolute -left-[35px] top-7 h-3 w-3 rounded-full border border-electric bg-ink shadow-[0_0_20px_rgba(83,215,255,0.7)] sm:-left-[47px]" />
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-electric/75">
                      {experience.period}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <h3 className="text-2xl font-semibold text-white">
                        {experience.title}
                      </h3>
                      {experience.status && (
                        <span className="rounded-full border border-electric/35 bg-electric/[0.08] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-electric/80">
                          {experience.status}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-champagne">
                      {experience.company} · {experience.location}
                    </p>
                  </div>

                  <a
                    href={experience.website}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Ouvrir le site officiel de ${experience.company}`}
                    className="flex h-20 w-32 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#f8fafc] px-4 py-3 shadow-[0_12px_30px_rgba(0,0,0,0.16)] transition hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-[0_16px_34px_rgba(83,215,255,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  >
                    <img
                      src={experience.logo}
                      alt={experience.logoAlt}
                      className="max-h-14 max-w-full object-contain"
                      loading="lazy"
                    />
                  </a>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {experience.missions.map((mission) => (
                    <li
                      key={mission}
                      className="flex gap-3 text-sm leading-7 text-white/60"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-electric/70"
                      />
                      <span>{mission}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
