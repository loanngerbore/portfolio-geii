import { useEffect, useState } from "react";
import { competencyFamilies, projects } from "../data/portfolio";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

const availableCompetencyCodes = new Set(
  competencyFamilies.flatMap((family) =>
    family.competencies.map((competency) => competency.code),
  ),
);

export default function Projects() {
  const [activeProject, setActiveProject] = useState(null);
  const [targetSection, setTargetSection] = useState(null);

  useEffect(() => {
    const handleEvidenceOpen = (event) => {
      const project = projects.find(
        (item) => item.title === event.detail?.projectTitle,
      );

      if (!project?.detail) return;

      setTargetSection(event.detail.sectionTitle);
      setActiveProject(project);
    };

    window.addEventListener(
      "portfolio:open-project-evidence",
      handleEvidenceOpen,
    );

    return () =>
      window.removeEventListener(
        "portfolio:open-project-evidence",
        handleEvidenceOpen,
      );
  }, []);

  useEffect(() => {
    if (!activeProject) return undefined;

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        !document.querySelector("[data-image-lightbox='true']")
      ) {
        setActiveProject(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeProject]);

  return (
    <section id="projets" className="section-shell bg-white/[0.025]">
      <SectionHeader eyebrow="Projets" title="Réalisations techniques">
        Des travaux qui illustrent une approche concrète : comprendre le besoin,
        concevoir, tester et présenter clairement les résultats.
      </SectionHeader>

      <div className="mx-auto mt-14 grid max-w-7xl gap-5 px-5 sm:px-8 lg:grid-cols-3">
        {projects.map((project, index) => (
          <Reveal key={project.title} delay={index * 100}>
            <ProjectCard
              project={project}
              onOpen={() => {
                setTargetSection(null);
                if (project.detail) setActiveProject(project);
              }}
            />
          </Reveal>
        ))}
      </div>

      {activeProject?.detail && (
        <ProjectDetailModal
          project={activeProject}
          targetSection={targetSection}
          onClose={() => {
            setActiveProject(null);
            setTargetSection(null);
          }}
        />
      )}
    </section>
  );
}

function ProjectCard({ project, onOpen }) {
  const cardContent = (
    <>
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-champagne/70 to-transparent opacity-0 transition group-hover:opacity-100" />
      <p className="text-sm font-medium text-champagne">{project.category}</p>
      <h3 className="mt-5 text-2xl font-semibold tracking-tight text-white">
        {project.title}
      </h3>
      <p className="mt-5 text-sm leading-7 text-white/60">
        {project.description}
      </p>
      <div className="mt-8 space-y-3">
        {project.metrics.map((metric) => (
          <div
            key={metric}
            className="flex items-center justify-between gap-4 border-t border-white/10 pt-3 text-sm"
          >
            <span className="text-white/[0.48]">Points clés</span>
            <span className="text-right text-white/[0.82]">{metric}</span>
          </div>
        ))}
      </div>
    </>
  );

  if (!project.detail) {
    return (
      <article className="group relative h-full overflow-hidden rounded-lg border border-white/10 bg-graphite/80 p-6 transition duration-300 hover:-translate-y-2 hover:border-champagne/40">
        {cardContent}
      </article>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative h-full w-full overflow-hidden rounded-lg border border-white/10 bg-graphite/80 p-6 text-left transition duration-300 hover:-translate-y-2 hover:border-champagne/40 focus:outline-none focus:ring-2 focus:ring-electric/60"
      aria-label={`Ouvrir le détail du ${project.title}`}
    >
      {cardContent}
    </button>
  );
}

function ProjectDetailModal({ project, targetSection, onClose }) {
  const { detail } = project;
  const [activeImage, setActiveImage] = useState(null);

  const openCompetency = (code) => {
    if (!availableCompetencyCodes.has(code)) return;

    onClose();
    window.dispatchEvent(
      new CustomEvent("portfolio:open-competency", {
        detail: { code },
      }),
    );
  };

  useEffect(() => {
    if (!targetSection) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const section = [...document.querySelectorAll("[data-project-section]")].find(
        (item) => item.dataset.projectSection === targetSection,
      );
      section?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [targetSection]);

  useEffect(() => {
    if (!activeImage) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveImage(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImage]);

  return (
    <>
      <div
        className="fixed inset-0 z-50 overflow-y-auto bg-ink/88 px-4 py-6 backdrop-blur-xl sm:px-8 sm:py-10"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-detail-title"
      >
        <button
          type="button"
          className="fixed inset-0 h-full w-full cursor-default"
          onClick={onClose}
          aria-label="Fermer le détail du projet"
        />

        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-lg border border-white/10 bg-graphite/80 shadow-premium">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/80 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-white/70 transition hover:border-electric/50 hover:text-white focus:outline-none focus:ring-2 focus:ring-electric/60"
          >
            Fermer
          </button>

          <div className="px-5 pb-6 pt-16 sm:px-8 lg:px-10">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-electric/80">
              {project.category}
            </p>
            <div className="mt-5 max-w-4xl">
              <h2
                id="project-detail-title"
                className="text-3xl font-semibold tracking-tight text-white sm:text-5xl"
              >
                {project.title}
              </h2>
              <p className="mt-3 text-lg font-medium text-champagne">
                {detail.subtitle}
              </p>
              <p className="mt-6 text-base leading-8 text-white/64">
                {detail.summary}
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {detail.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-lg border border-white/10 bg-white/[0.045] p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/[0.42]">
                    {fact.label}
                  </p>
                  <p className="mt-2 text-sm font-medium leading-6 text-white/82">
                    {fact.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8 border-t border-white/10 px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
            <ImageFrame
              image={detail.heroVisual}
              priority
              onOpen={setActiveImage}
            />

            <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5 sm:p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-champagne">
                Présentation
              </p>
              <div className="mt-5 space-y-5 text-sm leading-7 text-white/66">
                {detail.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-champagne">
                    Visuels du projet
                  </p>
                  <p className="mt-2 text-sm text-white/50">
                    Extraits du dossier de conception utilisés pour rendre le
                    projet plus concret.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {detail.visuals.map((image) => (
                  <ImageFrame
                    key={image.src}
                    image={image}
                    compact
                    onOpen={setActiveImage}
                  />
                ))}
              </div>
            </section>

            <div className="space-y-5">
              {detail.sections.map((section, index) => (
                <ProjectDetailSection
                  key={section.title}
                  section={section}
                  index={index}
                  highlighted={section.title === targetSection}
                  onImageOpen={setActiveImage}
                  onCompetencyOpen={openCompetency}
                />
              ))}
            </div>

            <section className="rounded-lg border border-electric/20 bg-electric/[0.06] p-5 sm:p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-electric/80">
                Compétences du référentiel
              </p>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-white/64">
                Les compétences ci-dessous sont celles qui ressortent directement
                de la fiche projet : lecture du besoin, choix de solutions,
                conception, vérification et gestion documentaire.
              </p>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {detail.competencies.map((competency) => (
                  <CompetencyLink
                    key={competency.code}
                    competency={competency}
                    onOpen={openCompetency}
                  />
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-white/10 bg-white/[0.04] p-5 sm:p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-champagne">
                Documentation
              </p>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-white/64">
                Les documents principaux du projet sont disponibles en PDF pour
                consulter le cahier des charges et le dossier de conception.
              </p>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {detail.documents.map((document) => (
                  <a
                    key={document.href}
                    href={document.href}
                    download={document.filename}
                    className="group rounded-lg border border-white/10 bg-ink/45 p-5 transition hover:border-champagne/45 hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-electric/60"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric/75">
                          {document.type}
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-white">
                          {document.title}
                        </h3>
                      </div>
                      <span className="shrink-0 rounded border border-champagne/30 px-3 py-2 text-sm font-medium text-champagne transition group-hover:border-champagne/60">
                        PDF
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-white/64">
                      {document.description}
                    </p>
                    <p className="mt-5 text-sm font-medium text-electric">
                      Télécharger le document
                    </p>
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {activeImage && (
        <ImageLightbox image={activeImage} onClose={() => setActiveImage(null)} />
      )}
    </>
  );
}

function ProjectDetailSection({
  section,
  index,
  highlighted,
  onImageOpen,
  onCompetencyOpen,
}) {
  return (
    <section
      data-project-section={section.title}
      className={`rounded-lg border bg-white/[0.04] p-5 transition sm:p-7 ${
        highlighted
          ? "border-electric/50 shadow-glow"
          : "border-white/10"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-electric/75">
            Partie {index + 1}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            {section.title}
          </h3>
        </div>
        <CompetencyPills
          codes={section.competencies}
          onOpen={onCompetencyOpen}
        />
      </div>

      <p className="mt-5 max-w-4xl text-sm leading-7 text-white/64">
        {section.body}
      </p>

      {section.image && (
        <ImageFrame
          image={section.image}
          className="mt-6"
          onOpen={onImageOpen}
        />
      )}

      {section.links?.length > 0 && (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {section.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="group rounded-lg border border-electric/20 bg-electric/[0.06] p-5 transition hover:border-electric/45 hover:bg-electric/[0.09] focus:outline-none focus:ring-2 focus:ring-electric/60"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric/75">
                {link.type}
              </p>
              <div className="mt-2 flex items-center justify-between gap-4">
                <h4 className="text-lg font-semibold text-white">
                  {link.title}
                </h4>
                <span className="shrink-0 text-xl leading-none text-electric transition group-hover:translate-x-1">
                  -&gt;
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/64">
                {link.description}
              </p>
            </a>
          ))}
        </div>
      )}

      <ul className="mt-6 grid gap-3 md:grid-cols-3">
        {section.items.map((item) => (
          <li
            key={item}
            className="rounded-lg border border-white/10 bg-ink/35 p-4 text-sm leading-6 text-white/76"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ImageFrame({
  image,
  compact = false,
  priority = false,
  className = "",
  onOpen,
}) {
  const imageContent = (
      <div
        className={`flex items-center justify-center bg-white p-3 ${
          compact ? "h-48" : priority ? "h-64 sm:h-80" : "h-64"
        }`}
      >
        <img
          src={image.src}
          alt={image.alt}
          className="max-h-full max-w-full object-contain"
          loading={priority ? "eager" : "lazy"}
        />
      </div>
  );

  if (!onOpen) {
    return (
      <figure
        className={`overflow-hidden rounded-lg border border-white/10 bg-ink/45 ${className}`}
      >
        {imageContent}
        <figcaption className="border-t border-white/10 px-4 py-3 text-sm leading-6 text-white/64">
          {image.caption}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure
      className={`overflow-hidden rounded-lg border border-white/10 bg-ink/45 ${className}`}
    >
      <button
        type="button"
        onClick={() => onOpen(image)}
        className="block w-full cursor-zoom-in text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-electric/70"
        aria-label={`Voir en grand : ${image.caption}`}
      >
        {imageContent}
      </button>
      <figcaption className="border-t border-white/10 px-4 py-3 text-sm leading-6 text-white/64">
        {image.caption}
      </figcaption>
    </figure>
  );
}

function ImageLightbox({ image, onClose }) {
  return (
    <div
      data-image-lightbox="true"
      className="image-lightbox fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={image.caption}
    >
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-zoom-out"
        onClick={onClose}
        aria-label="Fermer la visionneuse"
      />
      <div className="relative flex max-h-full w-full max-w-7xl flex-col overflow-hidden rounded-lg border border-white/10 bg-graphite shadow-premium">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
          <p className="text-sm font-medium text-white/72">{image.caption}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'image agrandie"
            className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:border-electric/50 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-electric/60"
          >
            Fermer
          </button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-white p-4">
          <img
            src={image.src}
            alt={image.alt}
            className="max-h-[82vh] max-w-none object-contain"
          />
        </div>
      </div>
    </div>
  );
}

function CompetencyLink({ competency, onOpen }) {
  const isAvailable = availableCompetencyCodes.has(competency.code);
  const content = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded border border-electric/40 px-2 py-1 text-xs font-semibold text-electric">
          {competency.code}
        </span>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">
          {competency.family}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-white/72">
        {competency.label}
      </p>
    </>
  );

  if (!isAvailable) {
    return (
      <div className="rounded-lg border border-white/10 bg-ink/45 p-4">
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(competency.code)}
      className="group w-full rounded-lg border border-white/10 bg-ink/45 p-4 text-left transition hover:-translate-y-1 hover:border-electric/45 hover:bg-electric/[0.08] focus:outline-none focus:ring-2 focus:ring-electric/60"
      aria-label={`Ouvrir la sous-compétence ${competency.code}`}
    >
      {content}
    </button>
  );
}

function CompetencyPills({ codes = [], onOpen }) {
  if (!codes.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {codes.map((code) =>
        availableCompetencyCodes.has(code) ? (
          <button
            key={code}
            type="button"
            onClick={() => onOpen(code)}
            className="rounded border border-electric/35 bg-electric/10 px-2.5 py-1 text-xs font-semibold text-electric transition hover:border-electric/70 hover:bg-electric/[0.18] focus:outline-none focus:ring-2 focus:ring-electric/60"
            aria-label={`Ouvrir la sous-compétence ${code}`}
          >
            {code}
          </button>
        ) : (
          <span
            key={code}
            className="rounded border border-electric/35 bg-electric/10 px-2.5 py-1 text-xs font-semibold text-electric"
          >
            {code}
          </span>
        ),
      )}
    </div>
  );
}
