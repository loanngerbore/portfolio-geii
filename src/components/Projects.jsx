import { useEffect, useRef } from "react";
import { portfolioProjects, projectMeta, projectUrl } from "../data/projectRoutes.js";
import { Arrow } from "./Icons.jsx";

const hoverPreviewQuery = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function resetPreview(video) {
  if (!video) return;
  video.removeAttribute("data-playing");
  video.pause();
  video.currentTime = 0;
}

function ProjectCard({ project, featured, index }) {
  const { previewOnly, slug, label, cardCategory, bench, summary, image, imageAlt, imageKind, imageCaption, previewVideo, coverPhotos } = projectMeta[project.title];
  const award = slug === "robot-mini-sumo" ? "Vainqueur du tournoi" : null;
  const Card = previewOnly ? "div" : "a";
  const previewRef = useRef(null);

  useEffect(() => {
    if (!previewVideo) return;
    const hoverPreference = window.matchMedia(hoverPreviewQuery);
    const stopIfUnsupported = () => {
      if (!hoverPreference.matches) resetPreview(previewRef.current);
    };

    hoverPreference.addEventListener("change", stopIfUnsupported);
    return () => hoverPreference.removeEventListener("change", stopIfUnsupported);
  }, [previewVideo]);

  function startPreview(event) {
    if (event.pointerType === "touch" || !window.matchMedia(hoverPreviewQuery).matches) return;

    const video = previewRef.current;
    video.muted = true;
    if (!video.hasAttribute("src")) video.src = previewVideo;

    video.play().catch(() => {
      // The cover remains visible if playback is blocked or interrupted.
    });
  }

  return (
    <article
      className={`project-card${featured ? " project-card--featured" : ""}`}
      data-project={slug}
      style={{ "--cover-transition": "photo-" + slug }}
      aria-label={label}
    >
      <Card
        className={previewOnly ? "project-card-preview-only" : "project-card-link"}
        href={previewOnly ? undefined : projectUrl(project)}
        aria-label={previewOnly ? undefined : `Explorer le projet ${label}${award ? ` · ${award}` : ""}`}
        onPointerEnter={previewVideo ? startPreview : undefined}
        onPointerLeave={previewVideo ? () => resetPreview(previewRef.current) : undefined}
        onFocus={previewVideo ? startPreview : undefined}
        onBlur={previewVideo ? () => resetPreview(previewRef.current) : undefined}
      >
        <figure className={`project-card-image${imageKind ? ` project-card-image--${imageKind}` : ""}`}>
          {coverPhotos?.length ? (
            <div className="project-card-strip">
              {coverPhotos.map(({ src, alt }) => (
                <span key={src}>
                  <img src={src} alt={alt} loading="lazy" decoding="async" />
                </span>
              ))}
            </div>
          ) : (
            <img src={image} alt={imageAlt} loading="lazy" decoding="async" />
          )}
          {previewVideo && (
            <video
              className="project-card-preview"
              ref={previewRef}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={({ currentTarget }) => {
                if (!currentTarget.paused) currentTarget.setAttribute("data-playing", "");
              }}
              onPause={({ currentTarget }) => {
                if (currentTarget.paused) currentTarget.removeAttribute("data-playing");
              }}
              onError={({ currentTarget }) => currentTarget.removeAttribute("data-playing")}
            />
          )}
          {award && (
            <span className="project-award">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v4m-4 3h8m-6 0 2-3 2 3" />
              </svg>
              {award}
            </span>
          )}
          {previewOnly ? <figcaption className="project-status">
            <strong>En cours</strong>
            <span>Fiche à venir</span>
          </figcaption> : imageCaption && <figcaption>{imageCaption}</figcaption>}
        </figure>

        <div className="project-card-content">
          <div className="project-card-heading">
            <span className="project-card-category"><span className="project-index-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{cardCategory}</span>
            <h3>{label}</h3>
          </div>
          <p>{project.description}</p>
          {!previewOnly && (featured || bench || summary) && (
            <span className="project-card-more">{bench?.summary ?? summary ?? "Rotation 360° · Vue éclatée"}</span>
          )}
          {!previewOnly && <span className="project-card-arrow" aria-hidden="true"><Arrow direction="diagonal" size={24} /></span>}
        </div>
      </Card>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projets" className="home-projects ink-sheet" aria-labelledby="home-projects-title">
      <div className="site-wrap">
        <header className="project-index-heading">
          <div>
            <p className="section-kicker">Projets</p>
            <h2 id="home-projects-title">Réalisations techniques</h2>
          </div>
        </header>
        <div className="project-grid">
          {portfolioProjects.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index} featured={index === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
