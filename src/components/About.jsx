import { Arrow } from "./Icons.jsx";
import CyberCV from "./CyberCV.jsx";
import Passions from "./Passions.jsx";
import "./profile-sections.css";

export default function About() {
  return (
    <section id="apropos" className="personal-about" aria-labelledby="about-title">
      <div className="site-wrap">
        <div className="personal-about-grid">
          <div className="personal-about-copy">
            <p className="section-kicker">À propos <span> / Faire connaissance</span></p>
            <h2 id="about-title">Ce qui m’anime</h2>
            <p>
              J’aime comprendre comment fonctionne un système, puis mettre ce que
              j’apprends en pratique. En GEII, je retrouve ce plaisir dans
              l’électronique, la programmation et la conception en équipe.
            </p>
            <p>
              En parallèle de mes études, mon travail chez Burger King
              m’apprend à m’adapter au rythme du service et à travailler
              en équipe.
            </p>
            <div className="personal-about-links">
              <a className="personal-inline-link" href="#formation">Ma formation <Arrow size={16} /></a>
              <a className="personal-inline-link" href="#experiences">Mes expériences <Arrow size={16} /></a>
            </div>
          </div>

          <CyberCV />
        </div>

        <section id="cv" className="personal-cv" aria-labelledby="cv-title">
          <div>
            <h3 id="cv-title">Mon CV</h3>
            <p>Formation, compétences et expériences</p>
          </div>
          <div className="profile-cv">
            <a className="profile-action" href="/CV-Loann-Gerbore.pdf" target="_blank" rel="noreferrer">
              Consulter le PDF <Arrow direction="diagonal" size={16} />
            </a>
            <a className="profile-text-link" href="/CV-Loann-Gerbore.pdf" download="CV-Loann-Gerbore.pdf">
              Télécharger <Arrow direction="down" size={16} />
            </a>
          </div>
        </section>

        <Education />
        <Passions />
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="formation" className="education" aria-labelledby="education-title">
      <div>
        <p className="section-kicker">Formation</p>
        <h2 id="education-title">Mon parcours scolaire</h2>
      </div>

      <ol className="education-steps">
        <li>
          <p className="education-date">2025 – 2028</p>
          <div>
            <h3>BUT GEII</h3>
            <p className="education-place">
              <a href="https://www.iut.u-bordeaux.fr/formations/geii/" target="_blank" rel="noreferrer">
                IUT de Bordeaux · Gradignan <Arrow direction="diagonal" size={14} />
              </a>
              <a href="https://www.u-bordeaux.fr/" target="_blank" rel="noreferrer">
                Université de Bordeaux <Arrow direction="diagonal" size={14} />
              </a>
            </p>
            <p className="education-detail">
              En génie électrique et informatique industrielle, mes projets mêlent électronique,
              énergie, automatisme et programmation.
            </p>
          </div>
        </li>
        <li>
          <p className="education-date">2025</p>
          <div>
            <h3>Baccalauréat général</h3>
            <p className="education-place">Lycée Sud-Médoc La Boétie</p>
            <p className="education-detail">
              J’ai choisi les spécialités mathématiques et physique-chimie. Elles me servent
              aujourd’hui pour dimensionner un circuit ou interpréter une mesure.
            </p>
          </div>
        </li>
      </ol>
    </section>
  );
}
