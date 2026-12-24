import ProjectContents from "../components/ProjectContents.jsx";
import { useRef, useState } from "react";
import { projectMeta } from "../data/projectRoutes.js";
import ImageLightbox from "../components/ImageLightbox.jsx";
import { Arrow } from "../components/Icons.jsx";
import Simulation from "./Simulation.jsx";
import Film from "./Film.jsx";
import Shield from "./Shield.jsx";
import Dossier from "./Dossier.jsx";
import "../components/project-page.css";
import "./rms.css";

function Intro({ meta, onZoom }) {
  return (
    <header className="case-intro" aria-labelledby="project-title">
      <div className="site-wrap case-intro-inner">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
        <div className="case-intro-grid has-cover">
          <div className="case-intro-copy">
            <p className="rms-label">Projet 01 / Robotique autonome</p>
            <h1 id="project-title">Robot <br/>Mini-Sumo<span>.</span></h1>
            <p className="case-intro-description">Dès le signal infrarouge, notre robot agit seul. Il doit repérer son adversaire et le pousser hors du dohyo, la piste circulaire, sans en sortir lui-même.</p>
            <div className="case-intro-actions">
              <a className="case-action" href="#banc">Simuler un combat <Arrow direction="down" size={17}/></a>
              <a className="case-action case-action-secondary" href="#exploration">Le robot en 3D <Arrow direction="diagonal" size={16}/></a>
            </div>
          </div>
          <figure className="case-media case-media-photo">
            <button type="button" onClick={onZoom} aria-haspopup="dialog" aria-label="Agrandir le prototype sur le banc">
              <img src={meta.image} alt={meta.imageAlt} width="1280" height="720" fetchPriority="high"/>
              <span className="case-media-icon" aria-hidden="true">+</span>
            </button>
            <figcaption><span>Fig. 01 / Maquette sur banc</span><span>EQ32</span></figcaption>
          </figure>
        </div>
      </div>
    </header>
  );
}

function Strategy() {
  return (
    <section className="site-wrap rms-strategy" id="strategie" aria-labelledby="strategy-title" tabIndex={-1}>
      <div>
        <p className="rms-label">02 / Stratégie · Arduino UNO</p>
        <h2 id="strategy-title">Pousser ou reculer<span> ?</span></h2>
        <p className="rms-lead">Sur la maquette, si le robot repère son adversaire et la ligne blanche en même temps, il évite d’abord la sortie.</p>
        <p className="rms-copy">La simulation permet d’essayer une variante plus offensive. Dès qu’un capteur repère l’adversaire, le robot peut interrompre son recul pour le poursuivre.</p>
      </div>
      <div>
        <p className="rms-label">Priorités du programme de la maquette</p>
        <details className="rms-details">
          <summary><span>01</span> Batterie faible · Arrêter les moteurs</summary>
          <p>Un signal bas persistant pendant 800 ms entraîne une consigne nulle. Pour repartir, le comparateur doit repasser au niveau haut et l’UNO doit recevoir une nouvelle trame infrarouge.</p>
        </details>
        <details className="rms-details">
          <summary><span>02</span> Bord blanc · Rester sur la piste</summary>
          <p>Un seul capteur avant sur le blanc déclenche un recul à −80 % et −30 %, permutés selon le côté. La boucle attend le capteur arrière sans limite de temps, sauf alerte batterie. C’est un point de vigilance si la détection arrière échoue.</p>
          <p>Si les deux capteurs avant voient le blanc, le recul est limité à 250 ms, suivi d’un pivot de 350 ms si l’arrière reste sur le noir.</p>
        </details>
        <details className="rms-details">
          <summary><span>03</span> Adversaire · Chercher puis pousser</summary>
          <p>Deux lectures successives à 40 cm ou moins sur l’avant déclenchent l’attaque. Pour la quitter, les deux voies doivent indiquer au moins 45 cm pendant trois lectures. Cet écart évite les hésitations à la limite du seuil.</p>
          <p>Sur la maquette, le capteur latéral est à droite et ses seuils sont de 20 et 25 cm. Sur le shield V2.2, il est à gauche. Le pivot à +90 % et −90 % reste mémorisé jusqu’à la détection frontale, une esquive ou un arrêt batterie. Sinon, le robot patrouille à +85 % et +60 %.</p>
        </details>
      </div>
    </section>
  );
}

export default function MiniSumoPage({ project }) {
  const meta = projectMeta[project.title];
  const [active, setActive] = useState(null);
  const trigger = useRef(null);
  const images = [
    { src: meta.image, alt: meta.imageAlt, caption: meta.imageCaption },
    { src: "/rms/schema.png", alt: "Schéma électrique du shield V2.2 et de ses quatre blocs fonctionnels", caption: "Schéma d’ensemble · KiCad V2.2" },
  ];
  function open(index, event) {
    trigger.current = event.currentTarget;
    setActive(index);
  }
  return (
    <article className="project-page rms" data-project={meta.slug} style={{ "--cover-transition": "photo-" + meta.slug }}>
      <Intro meta={meta} onZoom={e => open(0,e)}/>
      <ProjectContents sections={project.detail.sections} />
      <Simulation/>
      <Strategy/>
      <Shield project={project} onZoom={e => open(1,e)}/>
      <Dossier meta={meta}/>
      <Film/>
      <div className="site-wrap case-end">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
      </div>
      {active !== null && <ImageLightbox images={images} image={images[active]} onClose={() => {
        setActive(null);
        trigger.current?.focus({ preventScroll: true });
      }}/>}
    </article>
  );
}
