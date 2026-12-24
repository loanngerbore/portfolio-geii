import { useRef, useState } from "react";
import ImageLightbox from "./ImageLightbox.jsx";
import { competencyUrl } from "../data/competencyRoutes.js";
import { evidenceId, homeUrl, portfolioProjects, projectMeta } from "../data/projectRoutes.js";
import ProjectScene from "./ProjectScene.jsx";
import "./project-page.css";

export default function ProjectPage({ project }) {
  const [activeImage, setActiveImage] = useState(null);
  const imageTrigger = useRef(null);
  const meta = projectMeta[project.title] ?? {};
  const detail = project.detail;
  const coverPhotos = meta.coverPhotos ?? [];
  const archiveTitle = meta.previewVideo ? "Sur le banc d’essai" : "Photos d’atelier";
  const title = meta.label || project.title;
  const number = String(portfolioProjects.indexOf(project) + 1).padStart(2, "0");
  const realCover = detail?.heroVisual;
  const cover = meta.image && meta.image !== realCover?.src
    ? {
        src: meta.image,
        alt: meta.imageAlt || title,
        caption: meta.imageCaption || meta.imageAlt,
      }
    : realCover;

  const media = [
    cover, ...coverPhotos, ...(meta.gallery ?? []), realCover,
    ...(detail?.sections.map(section => section.image) ?? []),
    ...(detail?.visuals ?? []),
  ].filter(Boolean);
  const images = media.filter((image, index) => media.findIndex(item => item.src === image.src) === index);

  function openImage(image, event) {
    imageTrigger.current = event.currentTarget;
    setActiveImage(image);
  }

  function closeImage() {
    setActiveImage(null);
    imageTrigger.current?.focus({ preventScroll: true });
  }

  return (
    <article className="project-page" data-project={meta.slug} style={{ "--cover-transition": "photo-" + meta.slug }}>
      <header className="case-intro" aria-labelledby="project-title">
        <div className="site-wrap case-intro-inner">
          <a className="case-return" href={homeUrl("projets")}>
            <span aria-hidden="true">←</span> Tous les projets
          </a>
          <div className={`case-intro-grid${cover || coverPhotos.length ? " has-cover" : ""}`}>
            <div className="case-intro-copy">
              <p className="case-eyebrow"><span>Projet {number}</span> / {meta.category || project.category}</p>
              <h1 id="project-title">{title}</h1>
              {detail?.subtitle && <p className="case-subtitle">{detail.subtitle}</p>}
              <p className="case-intro-description">{project.description}</p>
              {project.metrics?.length > 0 && (
                <ul className="case-metrics" aria-label="Points clés">
                  {project.metrics.map((metric) => <li key={metric}>{metric}</li>)}
                </ul>
              )}
              <div className="case-intro-actions">
                <a className="case-action" href="#exploration">
                  Explorer le projet <span aria-hidden="true">↓</span>
                </a>
                <a className="case-action case-action-secondary" href="#dossier">
                  {detail ? "Aller au dossier" : archiveTitle} <span aria-hidden="true">↘</span>
                </a>
              </div>
            </div>
            {coverPhotos.length ? (
              <div className="case-cover-strip" role="group" aria-label="Écrans du jeu">
                {coverPhotos.map((image) => (
                  <MediaFrame key={image.src} image={image} onOpen={openImage} eager />
                ))}
              </div>
            ) : cover && (
              <MediaFrame
                image={cover}
                onOpen={openImage}
                kind={meta.imageKind || "cover"}
                eager
              />
            )}
          </div>
        </div>
      </header>

      <ProjectScene project={project} onOpen={openImage} />

      {detail ? (
        <CaseDossier
          detail={detail}
          extraVisual={cover?.src !== realCover?.src ? realCover : null}
          onOpen={openImage}
        />
      ) : (
        <section id="dossier" className="case-dossier site-wrap" aria-labelledby="dossier-title" tabIndex={-1}>
          {meta.previewVideo ? (
            <div className="case-overview">
              <div className="case-overview-body">
                <p className="case-eyebrow">Extrait du CyberCV</p>
                <h2 id="dossier-title" className="case-heading">{archiveTitle}</h2>
                <p>Sur le banc, les fils relient le robot à une carte placée à côté du châssis. Dans la maquette 3D, la carte est intégrée au robot pour illustrer l’assemblage.</p>
                <a className="case-return" href={homeUrl("cybercv")}>
                  Voir le CyberCV complet <span aria-hidden="true">↗</span>
                </a>
              </div>
              <figure className="case-media">
                <video src={meta.previewVideo} controls playsInline muted loop preload="none"
                  width="960" height="540" poster={meta.image} aria-label={meta.imageAlt} />
                <figcaption>{meta.imageCaption} · Boucle sans son</figcaption>
              </figure>
            </div>
          ) : (
            <h2 id="dossier-title" className="case-heading">{archiveTitle}</h2>
          )}
          {meta.gallery?.length > 0 && (
            <div className="case-media-grid case-workshop">
              {meta.gallery.map((image) => (
                <MediaFrame key={image.src} image={image} onOpen={openImage} kind="compact" />
              ))}
            </div>
          )}
        </section>
      )}

      <div className="site-wrap case-end">
        <a className="case-return" href={homeUrl("projets")}>
          <span aria-hidden="true">←</span> Tous les projets
        </a>
      </div>

      {activeImage && <ImageLightbox images={images} image={activeImage} onClose={closeImage} />}
    </article>
  );
}

function CaseDossier({ detail, extraVisual, onOpen }) {
  const visuals = extraVisual ? [extraVisual, ...detail.visuals] : detail.visuals;

  return (
    <section id="dossier" className="case-dossier site-wrap" aria-labelledby="dossier-title" tabIndex={-1}>
      <div className="case-overview">
        <h2 id="dossier-title" className="case-heading">Dossier technique</h2>
        <div className="case-overview-body">
          <p className="case-overview-summary">{detail.summary}</p>
          {detail.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>

      <nav className="case-index" aria-label="Sommaire du projet">
        {detail.sections.map(({ title }) => (
          <a key={title} href={`#${evidenceId(title)}`}>{title}</a>
        ))}
        <a href="#visuels">Visuels</a>
        <a href="#documentation">Documentation</a>
      </nav>

      {detail.sections.map((section) => <CaseSection key={section.title} section={section} onOpen={onOpen} />)}

      <section id="visuels" className="case-dossier-block" tabIndex={-1} aria-labelledby="visuels-title">
        <h3 id="visuels-title" className="case-section-heading">Visuels du projet</h3>
        <div className="case-media-grid">
          {visuals.map((image) => <MediaFrame key={image.src} image={image} onOpen={onOpen} kind="compact" />)}
        </div>
      </section>

      <section className="case-dossier-block" aria-labelledby="project-competencies-title">
        <h3 id="project-competencies-title" className="case-section-heading">Compétences du référentiel</h3>
        <ul className="case-competencies">
          {detail.competencies.map(({ code, family, label }) => (
            <li key={code}>
              <CompetencyCode code={code} />
              <div>
                <p className="case-eyebrow">{family}</p>
                <p>{label}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="documentation" className="case-dossier-block" tabIndex={-1} aria-labelledby="documentation-title">
        <h3 id="documentation-title" className="case-section-heading">Documentation</h3>
        <ul className="case-links">
          {detail.documents.map((document) => (
            <li key={document.href}>
              <a
                href={document.href}
                download={document.filename}
                aria-label={`Télécharger le document PDF · ${document.title}`}
              >
                <span className="case-eyebrow">{document.type} · PDF</span>
                <strong>{document.title}</strong>
                <span>{document.description}</span>
                <span className="case-link-icon" aria-hidden="true">↓</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

function CaseSection({ section, onOpen }) {
  const id = evidenceId(section.title);

  return (
    <section className="case-chapter" id={id} tabIndex={-1} aria-labelledby={`${id}-title`}>
      <div className="case-chapter-header">
        <h3 id={`${id}-title`} className="case-section-heading">{section.title}</h3>
        {section.competencies?.length > 0 && (
          <ul className="case-codes" aria-label="Compétences associées">
            {section.competencies.map((code) => <li key={code}><CompetencyCode code={code} /></li>)}
          </ul>
        )}
      </div>
      <div className={`case-chapter-grid${section.image ? " has-image" : ""}`}>
        <div>
          <p>{section.body}</p>
          {section.items?.length > 0 && (
            <ul className="case-section-items">
              {section.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
        </div>
        {section.image && <MediaFrame image={section.image} onOpen={onOpen} />}
      </div>
      {section.links?.length > 0 && (
        <ul className="case-links">
          {section.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noreferrer">
                <span className="case-eyebrow">{link.type}</span>
                <strong>{link.title}</strong>
                <span>{link.description}</span>
                <span className="case-link-icon" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CompetencyCode({ code }) {
  const href = competencyUrl(code);
  if (!href) return <span className="case-code">{code}</span>;

  return (
    <a className="case-code" href={href} aria-label={`Ouvrir la sous-compétence ${code}`}>
      {code}
    </a>
  );
}

function MediaFrame({ image, onOpen, kind = "detail", eager = false }) {
  return (
    <figure className={`case-media case-media-${kind}`}>
      <button
        type="button"
        onClick={(event) => onOpen(image, event)}
        aria-label={`Agrandir l’image · ${image.alt}`}
        aria-haspopup="dialog"
      >
        <img src={image.src} alt={image.alt} loading={eager ? "eager" : "lazy"} decoding="async" />
        <span className="case-media-icon" aria-hidden="true">+</span>
      </button>
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}
