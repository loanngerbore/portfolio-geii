import { complementarySkillFamily, coreSkillFamilies, skillUrl } from "../data/competencyRoutes.js";
import { Arrow } from "./Icons.jsx";
import "./skills.css";

export default function Skills() {
  return (
    <section id="competences" className="home-projects" aria-labelledby="skills-title">
      <div className="site-wrap">
        <header className="project-index-heading">
          <div>
            <p className="section-kicker">Référentiel BUT GEII</p>
            <h2 id="skills-title">Mes compétences</h2>
          </div>
          <p>En fin de semestre 3 du BUT GEII, parcours Électricité et Maîtrise de l’Énergie, je travaille ces quatre compétences. Mes projets et mes TP illustrent ma progression.</p>
        </header>

        <div className="project-grid skills-core">
          {coreSkillFamilies.map((family) => <SkillCard key={family.id} family={family} />)}
        </div>

        <div className="skills-complement">
          <p className="section-kicker">En complément</p>
          <SkillCard family={complementarySkillFamily} complementary />
        </div>
      </div>
    </section>
  );
}

function SkillCard({ family, complementary = false }) {
  const { title, id, context, cover } = family;

  return (
    <article
      className={`project-card skill-card${complementary ? " skill-card--complement" : ""}`}
      aria-labelledby={`family-${id}`}
      data-family={id}
      style={{ "--cover-transition": "photo-" + id }}
    >
      <a className="project-card-link" href={skillUrl(family)} aria-label={`Découvrir la compétence ${title}`}>
        <span className="skill-initial" aria-hidden="true">{family.competencies[0].code.split(".")[0]}</span>
        <figure className="project-card-image project-card-image--photo">
          <img
            src={cover.src}
            alt={cover.alt}
            style={cover.position ? { objectPosition: cover.position } : undefined}
            loading="lazy"
            decoding="async"
          />
        </figure>

        <div className="project-card-content project-card-heading">
          {context === "Spécialité EME" && <span className="project-card-category">{context}</span>}
          <h3 id={`family-${id}`}>{title}</h3>
          <span className="project-card-arrow" aria-hidden="true"><Arrow direction="diagonal" size={24} /></span>
        </div>
      </a>
    </article>
  );
}
