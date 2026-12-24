import { useEffect, useRef, useState } from "react";
import ImageLightbox from "./ImageLightbox.jsx";
import { homeUrl, portfolioProjects, projectMeta, projectUrl } from "../data/projectRoutes.js";
import { coreSkillFamilies, complementarySkillFamily, skillUrl } from "../data/competencyRoutes.js";
import { Arrow } from "./Icons.jsx";
import "./skill-page.css";

const families = [...coreSkillFamilies, complementarySkillFamily];

export default function SkillPage({ family }) {
  const { id, title, description, level, objective, cover, competencies } = family;
  const next = families[families.indexOf(family) + 1];
  const skillsUrl = homeUrl("competences");

  return (
    <article className="skill-page" data-family={id} style={{ "--cover-transition": "photo-" + id }} aria-labelledby="skill-page-title">
      <header className="skill-page-intro">
        <div className="site-wrap">
          <a className="skill-page-return" href={skillsUrl}>
            <span aria-hidden="true">←</span> Toutes les compétences
          </a>
          <div className="skill-page-hero">
            <div className="skill-page-heading">
              <p className="section-kicker">
                {level ? `BUT GEII · EME · Niveau ${level} en cours d’acquisition` : "Compétence transversale · En complément"}
              </p>
              <h1 id="skill-page-title">{title}</h1>
              {objective && <p className="skill-page-description skill-page-objective">{objective}</p>}
              <p className="skill-page-description">{description}</p>
              <a className="skill-page-intro-link" href="#sous-competences">
                Voir les {competencies.length} savoir-faire <Arrow direction="down" size={17} />
              </a>
            </div>
            <figure className="skill-page-cover">
              <div
                className="skill-page-image-surface"
                style={cover.position ? { "--skill-cover-position": cover.position } : undefined}
              >
                <img src={cover.src} alt={cover.alt} fetchPriority="high" decoding="async" />
              </div>
              {cover.caption && <figcaption>{cover.caption}</figcaption>}
            </figure>
          </div>
        </div>
      </header>

      <section id="sous-competences" className="site-wrap skill-page-body" aria-labelledby="skill-page-index-title">
        <SkillIndex competencies={competencies} />
        <ol className="skill-page-entries" role="list">
          {competencies.map(item => <li key={item.code}><SkillEntry competency={item} /></li>)}
        </ol>
      </section>
      <nav className="site-wrap skill-page-end" aria-label="Parcourir les compétences">
        <a className="skill-page-return" href={skillsUrl}><span aria-hidden="true">←</span> Toutes les compétences</a>
        {next && <a className="skill-page-next" href={skillUrl(next)}>{next.title} <Arrow /></a>}
      </nav>
    </article>
  );
}

function SkillIndex({ competencies }) {
  const [active, setActive] = useState(competencies[0].code);

  useEffect(() => {
    const sections = competencies.map(({ code }) => document.getElementById("competence-" + code));
    let frame;
    function update() {
      frame = 0;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const line = Math.max(130, window.innerHeight * 0.3);
      const index = atEnd ? sections.length - 1 : sections.findLastIndex(el => el.getBoundingClientRect().top <= line);
      setActive(competencies[Math.max(index, 0)].code);
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [competencies]);

  return (
    <nav className="skill-page-index" aria-labelledby="skill-page-index-title">
      <div>
        <h2 id="skill-page-index-title">Savoir-faire</h2>
        <p className="skill-page-legend">Repères propres au portfolio</p>
      </div>
      <ol className="skill-page-index-list" role="list">
        {competencies.map(({ code, title }) => (
          <li key={code}>
            <a href={"#competence-" + code} aria-current={active === code ? "location" : undefined}>
              <span className="skill-page-code">{code}</span>
              <span>{title}</span>
              <Arrow direction="down" size={16} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function ProofImage({ image }) {
  const [zoomed, setZoomed] = useState(false);
  const trigger = useRef(null);
  return (
    <figure className="skill-page-evidence-figure">
      <button ref={trigger} type="button" className="skill-page-evidence-image" data-photo={image.photo}
        aria-haspopup="dialog" aria-label={"Agrandir l’image · " + image.alt} onClick={() => setZoomed(true)}>
        <img src={image.src} alt={image.alt} loading="lazy" decoding="async" style={{ objectPosition: image.position }} />
        <span aria-hidden="true">+</span>
      </button>
      {zoomed && <ImageLightbox image={image} images={[image]} onClose={() => {
        setZoomed(false);
        trigger.current?.focus({ preventScroll: true });
      }}/>}
      <figcaption>{image.caption}</figcaption>
    </figure>
  );
}

function Readings({ table }) {
  return (
    <table className="skill-readings">
      <caption>{table.caption}</caption>
      <thead><tr>{table.columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
      <tbody>
        {table.rows.map(([label, ...cells]) =>
          <tr key={label}>
            <th scope="row">{label}</th>
            {cells.map((value, i) => <td key={table.columns[i + 1]}>{value}</td>)}
          </tr>)}
      </tbody>
    </table>
  );
}

function ProjectLink({ link }) {
  if (projectMeta[link.projectTitle].previewOnly) return null;
  const project = portfolioProjects.find(item => item.title === link.projectTitle);
  const href = link.anchor ? projectUrl(project) + "#" + link.anchor : projectUrl(project, link.sectionTitle);
  return (
    <a className="skill-page-project-link" href={href}>
      {link.action} <Arrow direction="diagonal" size={17} />
    </a>
  );
}

function SkillEntry({ competency }) {
  const { code, title, label, evidence, lab, related } = competency;
  const { explanation, image, table, steps } = evidence ?? lab;
  const source = evidence ? projectMeta[evidence.projectTitle].label : lab.title;

  return (
    <section id={"competence-" + code} className="skill-page-entry" aria-labelledby={"skill-entry-title-" + code} tabIndex={-1}>
      <header className="skill-page-entry-heading">
        <div className="skill-entry-meta">
          <span className="skill-page-code">{code}</span>
          <span>{lab ? lab.context : source}</span>
        </div>
        <h3 id={"skill-entry-title-" + code}>{title}</h3>
        <p className="skill-page-entry-label">{label}</p>
      </header>
      <div className="skill-page-evidence">
        <div className="skill-page-evidence-copy">
          {lab && <h4>{source}</h4>}
          <p>{explanation}</p>
        </div>
        <div className="skill-page-proof">
          {image && <ProofImage image={image} />}
          {table && <Readings table={table} />}
          {steps && <ol className="skill-steps">{steps.map(step => <li key={step}>{step}</li>)}</ol>}
        </div>
        {(evidence || related) && (
          <div className="skill-page-actions">
            {evidence && <ProjectLink link={evidence} />}
            {related && <ProjectLink link={related} />}
          </div>
        )}
      </div>
      <a className="skill-entry-up" href="#sous-competences">Sommaire <span aria-hidden="true">↑</span></a>
    </section>
  );
}
