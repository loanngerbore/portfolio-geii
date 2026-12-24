import { experiences } from "../data/portfolio";
import { Arrow } from "./Icons.jsx";
import "./experience.css";

export default function Experience() {
  const [current, ...previous] = experiences;

  return (
    <section id="experiences" className="home-projects experience-section" aria-labelledby="experience-title">
      <div className="site-wrap">
        <header className="project-index-heading">
          <div>
            <p className="section-kicker">Parcours professionnel</p>
            <h2 id="experience-title">Mes expériences</h2>
          </div>
        </header>

        <ol className="experience-list" role="list">
          <li className="experience-featured">
            <div className="experience-featured-copy">
              <p className="experience-contract">
                <span>{current.contract}</span>
                <time dateTime={current.currentPeriod.dateTime}>{current.currentPeriod.label}</time>
              </p>
              <h3>{current.title}</h3>
              <Employer experience={current} />
              <p className="experience-summary">{current.summary}</p>
              <Missions items={current.missions} />
              <p className="experience-previous-period">Première période · {current.period}</p>
            </div>
            <CompanyLink experience={current} />
          </li>

          {previous.map((experience) => (
            <li key={`${experience.company}-${experience.period}`} className="experience-history">
              <p className="experience-date">{experience.period}</p>
              <div>
                <h3>{experience.title}</h3>
                <Employer experience={experience} />
                <Missions items={experience.missions} />
              </div>
              <CompanyLink experience={experience} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Employer({ experience }) {
  return (
    <p className="experience-employer">
      <strong>{experience.company}</strong> <span>· {experience.location}</span>
    </p>
  );
}

function Missions({ items }) {
  return (
    <ul className="experience-missions">
      {items.map((mission) => <li key={mission}>{mission}</li>)}
    </ul>
  );
}

function CompanyLink({ experience }) {
  return (
    <a
      className="experience-company"
      href={experience.website}
      target="_blank"
      rel="noreferrer"
      aria-label={`Ouvrir le site officiel de ${experience.company} (nouvel onglet)`}
    >
      <img src={experience.logo} alt={experience.logoAlt} loading="lazy" decoding="async" />
      <span className="experience-company-arrow"><Arrow direction="diagonal" size={16} /></span>
    </a>
  );
}
