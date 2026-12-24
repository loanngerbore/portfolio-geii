import { Arrow } from "./Icons.jsx";
import "./personal-home.css";
import "./cover.css";

export default function Hero() {
  return (
    <section id="accueil" className="personal-hero" aria-labelledby="home-title">
      <div className="site-wrap personal-hero-grid">
        <div className="personal-hero-copy">
          <p className="personal-hero-kicker">Portfolio personnel <span>/</span> Bordeaux</p>
          <h1 id="home-title">Loann<br /> Gerbore<span aria-hidden="true" /></h1>
          <p className="personal-hero-field">Électricité &amp; maîtrise de l’énergie</p>
          <p className="personal-hero-intro">
            Étudiant en deuxième année de BUT GEII à l’IUT de Bordeaux.
            Je m’intéresse à l’électronique, à l’énergie et aux systèmes industriels.
          </p>
          <div className="personal-hero-actions">
            <a className="button-primary" href="#projets">Voir mes projets <Arrow direction="down" size={18} /></a>
            <a className="personal-hero-video-link" href="#cybercv">
              <span className="clip-still" aria-hidden="true">
                <img src="/v2/cybercv/portrait.jpg" alt="" width="1392" height="1080" />
                <svg viewBox="0 0 24 24" width="21" height="21">
                  <circle cx="12" cy="12" r="11" fill="white" />
                  <path d="M10 7.5 17 12l-7 4.5Z" fill="#17181a" />
                </svg>
              </span>
              <span className="hero-video-copy">
                <span className="hero-video-badge">Nouveau</span>
                <strong>Mon CyberCV</strong>
              </span>
            </a>
          </div>
        </div>
        <img
          className="cover-portrait"
          src="/vol/loann-gerbore.jpg"
          alt="Portrait de Loann Gerbore"
          width="886"
          height="886"
          fetchPriority="high"
        />
        <footer className="cover-footer">
          <p className="personal-stage">
            <span>Recherche de stage</span>
            <span>10 à 12 semaines à partir d’avril 2027</span>
          </p>
        </footer>
      </div>
    </section>
  );
}
